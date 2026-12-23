(TT => {
  const G = 10;
  // ---- Pure logic ----
  // Uniform acceleration from speed u. A braking object stops at v = 0 (friction does not push it backwards).
  TT.kin = (u, a, t) => {
    const tStop = a < 0 ? u / -a : Infinity, tt = Math.min(t, tStop);
    return { v: u + a * tt, s: u * tt + 0.5 * a * tt * tt, a: t < tStop ? a : 0, tStop };
  };
  TT.suvat = { v: (u, a, t) => u + a * t, s: (u, a, t) => u * t + 0.5 * a * t * t, v2: (u, a, s) => Math.sqrt(u * u + 2 * a * s) };
  // Driving force needed: F − friction = ma.
  TT.drivingForce = (m, a, friction) => m * a + friction;
  // Air resistance k·v². Terminal velocity when k v² = m g.
  TT.terminalV = (m, k, g = G) => Math.sqrt(m * g / k);
  TT.fallStep = (v, m, k, dt, g = G) => v + (g - k * v * v / m) * dt;
  TT.moment = (F, d) => F * d;
  TT.balanceDistance = (m1, d1, m2) => m1 * d1 / m2;
  // See-saw challenge at level 1 Easy, 2 Medium, 3 Hard: {q, a (number), tol, label, work}. g = 10 N/kg.
  const r2 = x => +(+x).toFixed(2);
  TT.motionQ = lv => {
    if (lv === 1) {
      const m2 = TT.pick([15, 20, 25, 30]), k = TT.pick([1, 2]), m1 = m2 * k, d1 = TT.pick([0.5, 1, 1.5]), a = TT.balanceDistance(m1, d1, m2);
      return { q: `A ${m1} kg child sits ${d1} m left of the pivot. Where must a ${m2} kg child sit on the right to balance? Hint: ${k === 1 ? 'the children have the same mass' : 'the right child is half as heavy, so sits twice as far'}.`, a, tol: 0.01, label: 'Distance (m)', work: `${m1} × ${d1} = ${m2} × d, so d = ${r2(a)} m.` };
    }
    if (lv === 3) {
      const kind = TT.rint(0, 2);
      if (kind === 0) { // two children on one side
        const m1 = TT.pick([20, 25, 35]), d1 = TT.pick([1, 1.5, 2]), m2 = TT.pick([15, 30, 45]), d2 = TT.pick([0.5, 0.8, 1.2]), m3 = TT.pick([50, 55, 60, 70]), a = (m1 * d1 + m2 * d2) / m3;
        return { q: `On the left of a see-saw, a ${m1} kg child sits ${d1} m from the pivot and a ${m2} kg child sits ${d2} m from the pivot. How far right of the pivot must a ${m3} kg adult sit to balance them? Give your answer to 2 d.p.`, a, tol: 0.011, label: 'Distance (m)',
          work: `Anticlockwise = ${m1 * 10} × ${d1} + ${m2 * 10} × ${d2} = ${r2((m1 * d1 + m2 * d2) * 10)} N m. Clockwise = ${m3 * 10} × d. d = ${r2((m1 * d1 + m2 * d2) * 10)} ÷ ${m3 * 10} = ${r2(a)} m.` };
      }
      if (kind === 1) { // find the missing mass
        const m1 = TT.pick([30, 36, 42, 48]), d1 = TT.pick([1.2, 1.5, 1.8]), d2 = TT.pick([1.6, 2, 2.4]), a = m1 * d1 / d2;
        return { q: `A ${m1} kg child sits ${d1} m left of the pivot. Another child sits ${d2} m right of the pivot and the see-saw balances. What is the second child's mass? Give your answer to 1 d.p.`, a, tol: 0.051, label: 'Mass (kg)',
          work: `${m1 * 10} N × ${d1} m = W × ${d2} m, so W = ${r2(m1 * 10 * d1 / d2)} N and m = W ÷ 10 = ${+a.toFixed(1)} kg.` };
      }
      // one child moves: where does the other go?
      const m1 = TT.pick([40, 50, 60]), d1 = TT.pick([1.5, 2, 2.5]), m2 = TT.pick([30, 45, 55].filter(m => m1 * d1 / m <= 3.5)), mv = TT.pick([0.25, 0.5]), a = m1 * (d1 - mv) / m2;
      return { q: `A ${m1} kg child sits ${d1} m left of the pivot and a ${m2} kg child sits on the right so that the see-saw balances. The ${m1} kg child then moves ${mv} m closer to the pivot. How far from the pivot must the ${m2} kg child now sit? Give your answer to 2 d.p.`, a, tol: 0.011, label: 'Distance (m)',
        work: `New anticlockwise moment = ${m1 * 10} × ${d1 - mv} = ${r2(m1 * 10 * (d1 - mv))} N m. d = ${r2(m1 * 10 * (d1 - mv))} ÷ ${m2 * 10} = ${r2(a)} m (it was ${r2(m1 * d1 / m2)} m).` };
    }
    const m1 = TT.pick([20, 30, 40, 50, 60]), d1 = TT.pick([1, 1.5, 2, 2.5]), m2 = TT.pick([20, 25, 30, 40, 50].filter(m => m1 * d1 / m <= 3)), a = TT.balanceDistance(m1, d1, m2);
    return { q: `A ${m1} kg child sits ${d1} m left of the pivot. Where must a ${m2} kg child sit on the right to balance? (Then set the sliders to check.)`, a, tol: 0.01, label: 'Distance (m)', work: `${r2(a)} m.` };
  };
  TT.motionQ.check = (q, s) => Math.abs(parseFloat(s) - q.a) < q.tol;

  // Force and acceleration. g = 10 N/kg. Flat road: resultant = driving force − friction; if the driving force is not above friction the car stays still
  // and friction matches the driving force. Lift: resultant = cable pull − weight; the lift opens at rest. Figures rounded; sums use the rounded figures.
  const moR2 = x => Math.round(x * 100) / 100, moR1 = x => Math.round(x * 10) / 10;
  TT.roadNums = (m, F, r) => {
    const still = F <= r, fr = still ? F : r, res = F - fr, a = moR2(res / m), v10 = moR1(a * 10), dist = moR1(5 * v10);
    return { still, fr, res, a, v10, dist };
  };
  TT.liftNums = (m, pull) => {
    const W = m * 10, res = pull - W, a = moR2(res / m), v10 = moR1(Math.abs(a) * 10);
    return { W, res, a, v10, dir: res > 0 ? 'up' : res < 0 ? 'down' : 'none' };
  };
  const MO_HTML = `
    <div class="seg" role="group" aria-label="Situation" id="mo-fa-sit"><button data-sit="road" aria-pressed="true">Flat road</button><button data-sit="lift" aria-pressed="false">Lift</button></div>
    ${TT.slide('mo-fa-m', 'Mass of the car or lift, m (kg)', 100, 2000, 50, 800)}
    <div id="mo-fa-road"><div class="split"><div>
      ${TT.slide('mo-fa-f', 'Driving force, F (N)', 0, 5000, 100, 2000)}
      ${TT.slide('mo-fa-r', 'Friction (N)', 0, 3000, 100, 1000)}
    </div><div>
      <svg id="mo-fa-rsvg" viewBox="0 0 320 150" role="img" aria-label="Car on a flat road" style="width:100%;max-width:340px"></svg>
      <svg id="mo-fa-graph" viewBox="0 0 320 200" role="img" aria-label="Speed against time for 10 seconds" style="width:100%;max-width:340px;margin-top:8px"></svg>
      <ul class="facts" id="mo-fa-rfacts"></ul>
    </div></div></div>
    <div id="mo-fa-lift" hidden><div class="split"><div>
      ${TT.slide('mo-fa-t', 'Cable pull (N)', 0, 30000, 500, 12000)}
    </div><div>
      <svg id="mo-fa-lsvg" viewBox="0 0 320 170" role="img" aria-label="Lift with cable pull and weight" style="width:100%;max-width:340px"></svg>
      <ul class="facts" id="mo-fa-lfacts"></ul>
    </div></div></div>`;
  const moMount = sec => {
    const $ = id => sec.querySelector('#' + id), v = id => +$(id).value, out = (id, s) => TT.setOut(sec, id, s);
    let sit = 'road';
    const draw = () => {
      const m = v('mo-fa-m'); out('mo-fa-m', m + ' kg');
      if (sit === 'road') {
        const F = v('mo-fa-f'), r = v('mo-fa-r'); out('mo-fa-f', F + ' N'); out('mo-fa-r', r + ' N');
        const R = TT.roadNums(m, F, r), sc = 150 / Math.max(F, 1);
        $('mo-fa-rsvg').innerHTML = `<rect x="20" y="70" width="170" height="40" rx="8" fill="#3653d4"/><circle cx="60" cy="112" r="12" fill="#14161f"/><circle cx="150" cy="112" r="12" fill="#14161f"/>
          <line x1="10" y1="122" x2="310" y2="122" stroke="#14161f" stroke-width="3"/>
          ${TT.arrow(195, 90, 195 + F * sc * 0.5 / 1, 90, '#0b7a4b')}
          ${TT.arrow(190, 60, 190 - R.fr * sc * 0.5, 60, '#d6336c')}
          <text x="200" y="82" font-size="13" font-weight="700" fill="#0b7a4b">F ${F} N</text>
          <text x="194" y="52" font-size="13" font-weight="700" fill="#d6336c">friction ${R.fr} N</text>`;
        const vmax = Math.max(R.v10, 10), pt = t => [30 + t / 10 * 270, 170 - (R.v10 * t / 10) / vmax * 150];
        $('mo-fa-graph').innerHTML = `<line x1="30" y1="170" x2="300" y2="170" stroke="#14161f"/><line x1="30" y1="20" x2="30" y2="170" stroke="#14161f"/>
          <polyline points="${pt(0)} ${pt(10)}" fill="none" stroke="#3653d4" stroke-width="3"/>
          <text x="165" y="195" text-anchor="middle" font-size="12" font-weight="700">time (s)</text><text x="8" y="22" font-size="12" font-weight="700">m/s</text>
          <text x="${pt(10)[0] - 6}" y="${pt(10)[1] - 8}" text-anchor="end" font-size="12" font-weight="700">${R.v10} m/s</text>
          <text x="40" y="44" font-size="12" font-weight="700">area under the graph = distance ${R.dist} m</text>`;
        $('mo-fa-rfacts').innerHTML = [
          R.still ? `The driving force is not above friction, so the car <b>stays still</b> and friction matches the driving force (${F} N).`
            : `Resultant = F − friction = <span data-num>${F} − ${R.fr} = <b>${R.res} N</b></span>`,
          `Acceleration a = resultant ÷ m = <span data-num>${R.res} N ÷ ${m} kg = <b>${R.a} m/s²</b></span>`,
          `Speed after 10 s = a × 10 = <span data-num>${R.v10} m/s</span>`,
          `Distance in 10 s = area under the graph = ½ × 10 s × ${R.v10} m/s = <span data-num><b>${R.dist} m</b></span>`
        ].map(x => `<li>${x}</li>`).join('');
      } else {
        const P = v('mo-fa-t'); out('mo-fa-t', P + ' N');
        const L = TT.liftNums(m, P), mid = 85, sc = 110 / Math.max(P, L.W, 1);
        $('mo-fa-lsvg').innerHTML = `<rect x="110" y="40" width="100" height="60" rx="6" fill="#3653d4"/><line x1="160" y1="0" x2="160" y2="40" stroke="#14161f" stroke-width="3"/>
          ${TT.arrow(230, 70, 230, 70 - P * sc, '#0b7a4b')}${TT.arrow(90, 70, 90, 70 + L.W * sc, '#d6336c')}
          <text x="240" y="50" font-size="13" font-weight="700" fill="#0b7a4b">pull ${P} N</text><text x="100" y="152" font-size="13" font-weight="700" fill="#d6336c">weight ${L.W} N</text>`;
        $('mo-fa-lfacts').innerHTML = [
          `Weight = m × g = <span data-num>${m} kg × 10 N/kg = <b>${L.W} N</b></span>`,
          `Resultant (up is positive) = pull − weight = <span data-num>${P} − ${L.W} = <b>${L.res} N</b></span>`,
          `Acceleration a = resultant ÷ m = <span data-num>${L.res} N ÷ ${m} kg = <b>${L.a} m/s²</b></span>`,
          L.dir === 'up' ? '<b>Speeds up upwards</b>' : L.dir === 'down' ? '<b>Speeds up downwards</b>' : '<b>Steady speed or still</b> (the lift opens at rest, so it stays still)'
        ].map(x => `<li>${x}</li>`).join('');
      }
    };
    sec.querySelectorAll('[data-sit]').forEach(b => b.onclick = () => {
      sit = b.dataset.sit; sec.querySelectorAll('[data-sit]').forEach(q => q.setAttribute('aria-pressed', String(q === b)));
      $('mo-fa-road').hidden = sit !== 'road'; $('mo-fa-lift').hidden = sit !== 'lift'; draw();
    });
    sec.addEventListener('input', draw); sec.addEventListener('change', draw);
    draw();
  };

  TT.tools.motion = {
    name: 'Motion & forces', subject: 'Physics', level: 'Sec 1–4',
    blurb: 'Drive a car and watch its distance-time, speed-time and acceleration-time graphs grow; F = ma, terminal velocity and moments on a see-saw.',
    mount(el) {
      const still = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      el.innerHTML = `<style>
        .mo-svg{width:100%;display:block;border:2px solid var(--line);border-radius:16px;background:var(--soft);color:var(--ink);touch-action:none}
        .mo-svg .ax{stroke:currentColor;stroke-width:1.5;fill:none}.mo-svg .gd{stroke:currentColor;opacity:.12}.mo-svg .bl{stroke:var(--blue);stroke-width:3;fill:none}
        .mo-svg .rd{stroke:var(--red);stroke-width:3;fill:none}.mo-svg .gr{stroke:var(--ok);stroke-width:3;fill:none}.mo-svg .sh{fill:var(--sun);opacity:.6}
        .mo-svg .ar{stroke-width:5;fill:none;stroke-linecap:round}.mo-svg .t{font:700 12px Nunito,sans-serif;fill:currentColor}
      </style>
      <div class="seg" role="group" aria-label="Topic">${[['car', 'Speed & graphs'], ['fall', 'Terminal velocity'], ['mom', 'Moments']].map(([k, t]) => `<button data-k="${k}">${t}</button>`).join('')}</div><div id="mo-body"></div>`;
      const $ = id => el.querySelector('#' + id), body = $('mo-body'), f1 = x => +(+x).toFixed(1), f2 = x => +(+x).toFixed(2);
      let run = 0;
      const sl = (s, k, l, mn, mx, st, u) => `<label for="mo-${k}">${l} = <b id="mo-${k}v">${s[k]}</b> ${u}</label><input type="range" id="mo-${k}" min="${mn}" max="${mx}" step="${st}" value="${s[k]}">`;
      const bind = (s, keys, after) => keys.forEach(k => $('mo-' + k).oninput = e => { s[k] = +e.target.value; $('mo-' + k + 'v').textContent = s[k]; after(); });
      const arrow = (x1, y1, x2, y2, c, lab) => { const a = Math.atan2(y2 - y1, x2 - x1), h = 10; return Math.hypot(x2 - x1, y2 - y1) < 2 ? '' : `<path d="M${x1} ${y1}L${x2} ${y2}M${x2 - h * Math.cos(a - .5)} ${y2 - h * Math.sin(a - .5)}L${x2} ${y2}L${x2 - h * Math.cos(a + .5)} ${y2 - h * Math.sin(a + .5)}" class="ar" style="stroke:${c}"/>` + (lab ? `<text x="${(x1 + x2) / 2}" y="${(y1 + y2) / 2 - 10}" class="lbl" style="fill:${c}">${lab}</text>` : ''); };
      // Small graph: fn(t) over [0, T], y-range auto, marker at tNow.
      const plot = (x, y, w, h, T, fn, name, unit, cls, tNow, shade) => {
        const N = 120, pts = []; for (let i = 0; i <= N; i++) { const t = T * i / N; pts.push([t, fn(t)]); }
        let lo = Math.min(0, ...pts.map(p => p[1])), hi = Math.max(0.1, ...pts.map(p => p[1])); hi += (hi - lo) * 0.08;
        const X = t => x + t / T * w, Y = v => y + h - (v - lo) / (hi - lo) * h;
        // Labels for 0, the most negative value and the largest value; a label is dropped if it would sit on top of 0.
        const mx = Math.max(...pts.map(p => p[1])), ticks = [[0, '0']];
        if (lo < 0) ticks.push([lo, String(f1(lo)).replace('-', '−')]);
        if (mx > 0) ticks.push([mx, f1(mx)]);
        const shown = ticks.filter(([v], i) => i === 0 || Math.abs(Y(v) - Y(0)) >= 12);
        let g = `<line x1="${x}" y1="${Y(0)}" x2="${x + w}" y2="${Y(0)}" class="ax"/><line x1="${x}" y1="${y}" x2="${x}" y2="${y + h}" class="ax"/><text x="${x + 4}" y="${y - 4}" class="t">${name} (${unit})</text><text x="${x + w}" y="${Y(0) + 14}" class="t" style="text-anchor:end">t (s)</text>${shown.map(([v, s]) => `<text x="${x - 4}" y="${Y(v) + 4}" class="t" style="text-anchor:end">${s}</text>`).join('')}`;
        const upto = pts.filter(p => p[0] <= tNow + 1e-9);
        if (shade && upto.length > 1) g += `<path d="M${X(0)} ${Y(0)}${upto.map(p => `L${X(p[0])} ${Y(p[1])}`).join('')}L${X(upto.at(-1)[0])} ${Y(0)}Z" class="sh"/>`;
        g += `<path d="${pts.map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join('')}" class="${cls}" style="opacity:.25"/>`;
        if (upto.length) g += `<path d="${upto.map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join('')}" class="${cls}"/><circle cx="${X(Math.min(tNow, T))}" cy="${Y(fn(Math.min(tNow, T)))}" r="5" style="fill:currentColor"/>`;
        return g;
      };
      const loop = (tok, step) => { let last = performance.now(); const go = now => { if (!el.isConnected || tok !== run) return; const dt = Math.min(0.05, (now - last) / 1000); last = now; if (step(dt) !== false) requestAnimationFrame(go); }; requestAnimationFrame(go); };

      const car = tok => {
        const s = { u: 4, a: 1.5, m: 1000, fr: 500 }, T = 10; let t = still ? 5 : 0, play = !still;
        body.innerHTML = `<div class="split"><div><svg id="mo-tr" class="mo-svg" viewBox="0 0 520 120" role="img" aria-label="Car on a track with force arrows"></svg><svg id="mo-g" class="mo-svg" viewBox="0 0 520 432" style="margin-top:8px" role="img" aria-label="Distance-time, speed-time and acceleration-time graphs"></svg></div>
          <div class="panel">${sl(s, 'u', 'Initial speed u', 0, 20, 1, 'm/s')}${sl(s, 'a', 'Acceleration a', -4, 4, 0.5, 'm/s²')}${sl(s, 'm', 'Mass m', 200, 2000, 100, 'kg')}${sl(s, 'fr', 'Friction', 0, 2000, 100, 'N')}
          <div class="row"><button id="mo-p" class="pri"></button><button id="mo-r">Restart</button></div>
          <div class="big" id="mo-big"></div><ul class="facts" id="mo-w" aria-live="polite"></ul></div></div>`;
        const draw = () => {
          const k = TT.kin(s.u, s.a, t), end = TT.kin(s.u, s.a, T), F = TT.drivingForce(s.m, k.a, s.fr), stopped = t >= k.tStop;
          const L = Math.max(end.s, 10), cx = 30 + k.s / L * 440;
          // While stopped the engine is off and friction is zero, so nothing acts sideways.
          const fd = stopped ? 0 : F, fr = stopped ? 0 : s.fr, sc = 60 / Math.max(2000, Math.abs(F), s.fr);
          $('mo-tr').innerHTML = `<line x1="20" y1="90" x2="500" y2="90" class="ax"/>${[0, .25, .5, .75, 1].map(p => `<text x="${30 + p * 440}" y="110" class="t" style="text-anchor:middle">${f1(p * L)} m</text>`).join('')}
            <g transform="translate(${cx},0)"><rect x="-26" y="58" width="52" height="22" rx="6" style="fill:var(--blue)"/><rect x="-14" y="46" width="28" height="14" rx="4" style="fill:var(--blue);opacity:.7"/><circle cx="-14" cy="82" r="7" style="fill:currentColor"/><circle cx="14" cy="82" r="7" style="fill:currentColor"/>
            ${fd > 0 ? arrow(26, 66, 26 + fd * sc, 66, 'var(--ok)') : fd < 0 ? arrow(-26, 60, -26 + fd * sc, 60, 'var(--red)') : ''}${arrow(-26, 72, -26 - fr * sc, 72, 'var(--red)')}</g>`;
          $('mo-g').innerHTML = plot(50, 18, 450, 110, T, x => TT.kin(s.u, s.a, x).s, 'distance', 'm', 'bl', t) + plot(50, 158, 450, 110, T, x => TT.kin(s.u, s.a, x).v, 'speed', 'm/s', 'rd', t, true) + plot(50, 298, 450, 110, T, x => TT.kin(s.u, s.a, x).a, 'acceleration', 'm/s²', 'gr', t);
          $('mo-big').textContent = `t = ${f1(t)} s   v = ${f1(k.v)} m/s`;
          $('mo-p').textContent = play ? '❚❚ Pause' : '▶ Play';
          $('mo-w').innerHTML = [
            `Distance so far s = ut + ½at² = ${f2(k.s)} m. On the speed-time graph this is the <b>yellow area</b> under the line.`,
            `v = u + at = ${s.u} + (${s.a})(${f1(Math.min(t, k.tStop))}) = ${f2(k.v)} m/s`,
            stopped ? `The car has stopped (after ${f2(k.tStop)} s). Its distance-time graph is now flat.` : s.a > 0 ? 'Speeding up: the distance-time graph curves upwards (getting steeper).' : s.a < 0 ? 'Slowing down: the distance-time graph gets less steep.' : 'Constant speed: a straight distance-time graph and a flat speed-time graph.',
            stopped ? 'Stopped: no driving force and no friction, so the resultant force is 0.' : `Resultant force = ma = ${s.m} × ${s.a} = <b>${f1(s.m * s.a)} N</b>. Friction is ${s.fr} N backwards, so the ${F >= 0 ? `engine pushes <b style="color:var(--ok)">${f1(F)} N</b> forwards` : `brakes add <b style="color:var(--red)">${f1(-F)} N</b> backwards`} (F − friction = ma).`,
            !stopped && s.a === 0 && s.fr > 0 ? 'Balanced forces: driving force = friction, so the speed stays the same (Newton\'s first law).' : ''
          ].filter(Boolean).map(x => `<li>${x}</li>`).join('');
        };
        bind(s, ['u', 'a', 'm', 'fr'], () => { t = 0; draw(); });
        $('mo-p').onclick = () => { if (t >= T) t = 0; play = !play; draw(); };
        $('mo-r').onclick = () => { t = 0; play = true; draw(); };
        loop(tok, dt => { if (play) { t = Math.min(T, t + dt); if (t >= T) play = false; draw(); } });
        draw();
      };

      const fall = tok => {
        const s = { m: 80 }, K = { closed: 0.25, open: 30 };
        let t = 0, v = 0, h = 2000, chute = false, play = !still, hist = [[0, 0]], rec = [{ t: 0, v: 0, h: 2000, chute: false }];
        body.innerHTML = `<div class="split"><svg id="mo-f" class="mo-svg" viewBox="0 0 520 300" role="img" aria-label="Skydiver with weight and air resistance arrows, and a speed-time graph"></svg>
          <div class="panel">${sl(s, 'm', 'Mass of skydiver', 50, 120, 5, 'kg')}
          <div class="row"><button id="mo-p" class="pri"></button><button id="mo-c">Open parachute</button><button id="mo-r">Restart</button>${TT.speedRow()}</div>
          <label for="mo-scrub">Drag to any moment (time <span id="mo-tv">0</span> s)</label><input type="range" id="mo-scrub" min="0" max="0.01" step="0.01" value="0" style="width:100%;min-height:32px">
          <div class="big" id="mo-big"></div><ul class="facts" id="mo-w" aria-live="polite"></ul></div></div>`;
        const draw = () => {
          const k = chute ? K.open : K.closed, W = s.m * G, D = k * v * v, vt = TT.terminalV(s.m, k), sc = 70 / (s.m * G);
          const T = Math.max(30, t), vmax = Math.max(60, ...hist.map(p => p[1])), X = q => 210 + q / T * 290, Y = q => 270 - q / vmax * 240;
          $('mo-f').innerHTML = `<g transform="translate(90,140)">${chute ? '<path d="M-50 -70 Q0 -130 50 -70 Z" style="fill:var(--red)"/><path d="M-50 -70 L0 -10 M50 -70 L0 -10" class="ax" style="stroke-width:1"/>' : ''}
            <circle cy="-22" r="10" style="fill:currentColor"/><rect x="-8" y="-12" width="16" height="30" rx="5" style="fill:currentColor"/>
            ${arrow(0, 20, 0, 20 + W * sc, 'var(--red)')}<text x="12" y="${30 + W * sc / 2}" class="t" style="fill:var(--red)">W = ${W} N</text>
            ${arrow(0, -34, 0, -34 - Math.min(D, 1.5 * W) * sc, 'var(--blue)')}<text x="54" y="${-40 - Math.min(D, 1.5 * W) * sc / 2}" class="t" style="fill:var(--blue);text-anchor:start">air ${Math.round(D)} N</text></g>
            <line x1="210" y1="270" x2="500" y2="270" class="ax"/><line x1="210" y1="20" x2="210" y2="270" class="ax"/><text x="214" y="32" class="t">speed (m/s)</text><text x="500" y="288" class="t" style="text-anchor:end">time (s) → ${Math.round(T)}</text><text x="206" y="${Y(vmax) + 4}" class="t" style="text-anchor:end">${Math.round(vmax)}</text>
            <line x1="210" x2="500" y1="${Y(vt)}" y2="${Y(vt)}" class="gd" style="opacity:.6;stroke-dasharray:6 4"/><text x="496" y="${Y(vt) - 4}" class="t" style="text-anchor:end">terminal ${f1(vt)} m/s</text>
            <path d="${hist.map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join('')}" class="rd"/>`;
          $('mo-big').textContent = h > 0 ? `v = ${f1(v)} m/s  height ${Math.round(h)} m` : `Landed at ${f1(v)} m/s`;
          $('mo-p').textContent = play ? '❚❚ Pause' : '▶ Play'; $('mo-c').disabled = chute;
          $('mo-scrub').max = Math.max(0.01, t); $('mo-scrub').value = t; $('mo-tv').textContent = t.toFixed(1);
          const a = G - D / s.m;
          $('mo-w').innerHTML = [`Weight W = mg = ${s.m} × 10 = ${W} N, always downwards.`, `Air resistance grows with speed (here ${chute ? K.open : K.closed} × v²).`,
            `Resultant force = ${W} − ${Math.round(D)} = ${Math.round(W - D)} N, so a = F/m = ${f1(a)} m/s².`,
            Math.abs(a) < 0.1 ? `<b>Terminal velocity:</b> air resistance = weight, the forces are balanced, so the speed stays at ${f1(vt)} m/s.` : a > 0 ? 'Weight > air resistance: still speeding up, but less and less.' : 'Parachute open: air resistance > weight, so the skydiver slows down until the forces balance again.',
            `Terminal velocity = √(mg ÷ k) = ${f1(vt)} m/s. A heavier skydiver falls faster before balance is reached.`].map(x => `<li>${x}</li>`).join('');
        };
        const reset = () => { t = 0; v = 0; h = 2000; chute = false; hist = [[0, 0]]; rec = [{ t: 0, v: 0, h: 2000, chute: false }]; };
        bind(s, ['m'], () => { reset(); draw(); });
        $('mo-p').onclick = () => { if (h <= 0) reset(); play = !play; draw(); };
        $('mo-c').onclick = () => { chute = true; draw(); };
        $('mo-r').onclick = () => { reset(); play = true; draw(); };
        // Dragging the bar pauses and goes back to the recorded moment; Play then carries on from there.
        $('mo-scrub').oninput = e => { play = false; const target = +e.target.value; let i = rec.length - 1; while (i > 0 && rec[i].t > target) i--; ({ t, v, h, chute } = rec[i]); rec.length = i + 1; hist = hist.filter(p => p[0] <= t + 1e-9); if (!hist.length) hist = [[0, 0]]; draw(); };
        let acc = 0;
        loop(tok, dt => {
          if (!play || h <= 0) return;
          // 1 real second = 2 s of fall (10 s under the parachute), stepped finely so the drag force stays stable.
          const sp = (chute ? 3 : 2) * (TT.speed || 1); for (let i = 0; i < 50; i++) { const d = dt * sp / 50; v = Math.max(0, TT.fallStep(v, s.m, chute ? K.open : K.closed, d)); h -= v * d; t += d; }
          rec.push({ t, v, h, chute });
          if ((acc += dt) > 0.1) { hist.push([t, v]); acc = 0; }
          if (h <= 0) { h = 0; play = false; }
          draw();
        });
        draw();
      };

      const mom = () => {
        const s = { m1: 40, d1: 1.5, m2: 30, d2: 2 };
        body.innerHTML = `<div class="split"><svg id="mo-s" class="mo-svg" viewBox="0 0 520 260" role="img" aria-label="See-saw with two children"></svg>
          <div class="panel">${sl(s, 'm1', 'Left child mass', 10, 60, 5, 'kg')}${sl(s, 'd1', 'Left distance from pivot', 0.5, 3, 0.25, 'm')}${sl(s, 'm2', 'Right child mass', 10, 60, 5, 'kg')}${sl(s, 'd2', 'Right distance from pivot', 0.5, 3, 0.25, 'm')}
          <ul class="facts" id="mo-w" aria-live="polite"></ul>
          <div class="card"><b>Challenge</b><p id="mo-q">Press New challenge.</p><label for="mo-a" id="mo-al">Distance (m)</label><input id="mo-a" inputmode="decimal" autocomplete="off">
          <div class="row"><button class="pri" id="mo-new">New challenge</button>${TT.levelSel('mo')}<button id="mo-chk">Check</button></div><p id="mo-r" aria-live="polite"></p></div></div></div>`;
        let ch = null;
        const draw = () => {
          const W1 = s.m1 * G, W2 = s.m2 * G, A = TT.moment(W1, s.d1), C = TT.moment(W2, s.d2), tilt = A === C ? 0 : A > C ? -10 : 10, k = 70;
          const kid = (d, m, side) => { const r = 8 + m / 6; return `<g transform="translate(${side * d * k},0)"><circle cy="${-r * 2 - 12}" r="${r * .6}" style="fill:currentColor"/><rect x="${-r * .7}" y="${-r * 2 - 4}" width="${r * 1.4}" height="${r * 2}" rx="4" style="fill:${side < 0 ? 'var(--blue)' : 'var(--red)'}"/></g>`; };
          $('mo-s').innerHTML = `<path d="M240 230 L260 190 L280 230 Z" style="fill:var(--sun);stroke:#14161f;stroke-width:2"/>
            <g transform="translate(260,190) rotate(${tilt})"><rect x="-230" y="-6" width="460" height="10" rx="4" style="fill:currentColor"/>${[-3, -2, -1, 1, 2, 3].map(i => `<text x="${i * k}" y="22" class="t" style="text-anchor:middle">${Math.abs(i)} m</text>`).join('')}${kid(s.d1, s.m1, -1)}${kid(s.d2, s.m2, 1)}</g>
            ${arrow(260 - s.d1 * k, 200, 260 - s.d1 * k, 250, 'var(--blue)')}${arrow(260 + s.d2 * k, 200, 260 + s.d2 * k, 250, 'var(--red)')}`;
          $('mo-w').innerHTML = [`Moment = force × perpendicular distance from the pivot. Weight = mass × 10 N/kg.`,
            `Anticlockwise moment (left) = ${W1} N × ${s.d1} m = <b style="color:var(--blue)">${f2(A)} N m</b>`, `Clockwise moment (right) = ${W2} N × ${s.d2} m = <b style="color:var(--red)">${f2(C)} N m</b>`,
            A === C ? '<b class="ok">Balanced!</b> Sum of clockwise moments = sum of anticlockwise moments (principle of moments).' : `Not balanced: the ${A > C ? 'left' : 'right'} side goes down. To balance, the right child should sit at ${f2(TT.balanceDistance(s.m1, s.d1, s.m2))} m.`].map(x => `<li>${x}</li>`).join('');
        };
        bind(s, ['m1', 'd1', 'm2', 'd2'], draw);
        $('mo-new').onclick = () => { ch = TT.motionQ(TT.level('mo')); $('mo-q').textContent = ch.q; $('mo-al').textContent = ch.label; $('mo-r').textContent = ''; $('mo-a').value = ''; };
        $('mo-chk').onclick = () => { if (ch == null) return; const ok = TT.motionQ.check(ch, $('mo-a').value); $('mo-r').className = ok ? 'ok' : 'bad'; $('mo-r').textContent = ok ? `Correct: ${ch.work}` : 'Not yet. Set clockwise moment = anticlockwise moment (add up every moment on each side), then solve for the unknown.'; };
        draw();
      };

      const M = { car, fall, mom }, tabs = el.querySelectorAll('.seg[aria-label=Topic] button');
      const show = k => { run++; tabs.forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); M[k](run); };
      tabs.forEach(b => b.onclick = () => show(b.dataset.k));
      show('car');
      TT.parts(el, [{ key: 'old', label: 'Motion & forces' }, { key: 'fa', label: 'Force and acceleration', html: MO_HTML, mount: moMount }]);
    }
  };

  // Printable worksheet question (worksheet.js): number and unit from the label, then the working. Slider tips make no sense on paper.
  const wsNum = (q, x) => { const m = q.match(/to (\d) (d\.p|s\.f)\./), v = m ? (m[2] === 'd.p' ? (+x).toFixed(m[1]) : String(+(+x).toPrecision(m[1]))) : String(+(+x).toPrecision(4)); return v.replace(/^-/, '−'); }; // keep the rounding the question asks for
  TT.qmakers.motion = { make: lv => { const c = TT.motionQ(lv), u = (c.label.match(/\((.+)\)$/) || [])[1] || ''; return { q: c.q.replace(/\s*\(Then set the sliders to check\.\)/, ''), a: `${wsNum(c.q, c.a)} ${u}`.trim() + ' — ' + c.work }; } };
})(globalThis.TT = globalThis.TT || {});
