// Nerves, hormones and kidneys (Biology, Sec 3 to 4): the reflex arc, blood glucose, the nephron, and dialysis.
// Pictures: the approved reflex, glucose, nephron and dialysis drawings in kit-drawings.js.
(TT => {
  const G = () => TT.geoFx;
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const REFLEX_CAPS = ['The receptor detects the stimulus.', 'The sensory neurone carries the impulse to the spinal cord.',
    'The relay neurone passes it on.', 'The motor neurone carries it to the effector.', 'The muscle contracts and pulls the hand away. This happens before you feel pain.'];
  const LOOPS = {
    meal: { parts: ['high', 'insulin', 'store'], caps: ['Blood glucose rises after a meal.', 'The pancreas releases insulin.', 'The liver turns glucose into glycogen, so blood glucose falls.'] },
    run: { parts: ['low', 'glucagon', 'release'], caps: ['Blood glucose falls during exercise.', 'The pancreas releases glucagon.', 'The liver turns glycogen into glucose, so blood glucose rises.'] },
  };
  const END = 'Blood glucose is back to normal, so the correction stops. This is negative feedback.';
  const NEPH_CAPS = ['Small molecules are filtered out. Blood cells and proteins are too large.', 'All glucose and amino acids, most water and some salts go back.', 'Urine leaves.'];
  const DIAL_CAPS = ['Urea diffuses out of the blood through the tubing.', 'Glucose stays, because the fluid has the same glucose concentration.'];
  const N_OF = { reflex: REFLEX_CAPS.length, glucose: 4, nephron: NEPH_CAPS.length, dialysis: DIAL_CAPS.length };
  // A function, because TT.geoFx is only there once geo-shared.js has loaded.
  const FX = () => ({
    nephron: [{ stage: 0, fn: G().fade('filtered') }, { stage: 1, fn: G().fade('back') }, { stage: 2, fn: G().drift('urine', 0, 20) }],
    // The approved urea group stays still; the moving dots are copies added in setMode.
    dialysis: [],
  });
  // The longest path inside a named part, with its direction set so that it starts at the end nearer to `from`.
  const lane = (svg, name, from) => {
    const paths = [...svg.querySelector(`[data-part="${name}"]`).querySelectorAll('path')];
    const p = paths.reduce((a, b) => (b.getTotalLength() > a.getTotalLength() ? b : a));
    const L = p.getTotalLength(), a = p.getPointAtLength(0), b = p.getPointAtLength(L);
    const rev = Math.hypot(a.x - from[0], a.y - from[1]) > Math.hypot(b.x - from[0], b.y - from[1]);
    const endA = rev ? a : b;
    return { p, L, rev, end: [endA.x, endA.y] };
  };
  // Reaction time and stopping distance. Simple model: thinking distance = speed × reaction time; braking distance = v² ÷ 16 dry, v² ÷ 8 wet.
  // Figures are rounded to 1 d.p., and the sums use the rounded figures so they add up as printed.
  const bcR1 = x => Math.round(x * 10) / 10;
  TT.brake = (v, t, road) => {
    const td = bcR1(v * t), db = bcR1(v * v / (road === 'wet' ? 8 : 16)), sd = bcR1(td + db);
    return { td, db, sd, tb: bcR1(2 * db / v * 100) / 100 };
  };
  const RT_HTML = `
    <div class="seg" role="group" aria-label="Road" id="bc-rt-road"><button data-road="dry" aria-pressed="true">Dry road</button><button data-road="wet" aria-pressed="false">Wet road</button></div>
    <div class="split"><div>
      ${TT.slide('bc-rt-v', 'Speed, v (m/s)', 5, 30, 1, 15)}
      ${TT.slide('bc-rt-t', 'Reaction time, t (s)', 0.2, 1.5, 0.05, 0.7)}
      ${TT.slide('bc-rt-gap', 'Ball in the road, distance ahead (m)', 10, 100, 5, 60)}
    </div><div>
      <svg id="bc-rt-road-svg" viewBox="0 0 320 110" role="img" aria-label="Car and ball in the road" style="width:100%;max-width:340px"></svg>
      <svg id="bc-rt-graph" viewBox="0 0 320 200" role="img" aria-label="Speed against time" style="width:100%;max-width:340px;margin-top:8px"></svg>
      <ul class="facts" id="bc-rt-facts"></ul>
      <p class="note">Simple model: the braking rule above, not a measured one.</p>
    </div></div>`;
  const rtMount = sec => {
    const $ = id => sec.querySelector('#' + id), v = id => +$(id).value;
    let road = 'dry';
    const draw = () => {
      const V = v('bc-rt-v'), t = v('bc-rt-t'), gap = v('bc-rt-gap'), B = TT.brake(V, t, road);
      TT.setOut(sec, 'bc-rt-v', V + ' m/s'); TT.setOut(sec, 'bc-rt-t', t.toFixed(2) + ' s'); TT.setOut(sec, 'bc-rt-gap', gap + ' m');
      const ok = B.sd <= gap, s = 280 / Math.max(gap, B.sd, 1), x0 = 20;
      $('bc-rt-road-svg').innerHTML = `<line x1="10" y1="80" x2="310" y2="80" stroke="#14161f" stroke-width="3"/>
        <rect x="${x0}" y="52" width="40" height="20" rx="4" fill="#3653d4"/><circle cx="${x0 + 10}" cy="76" r="5" fill="#14161f"/><circle cx="${x0 + 30}" cy="76" r="5" fill="#14161f"/>
        <line x1="${(x0 + B.td * s).toFixed(1)}" y1="30" x2="${(x0 + B.td * s).toFixed(1)}" y2="80" stroke="#8a93a6" stroke-dasharray="4 4"/>
        <line x1="${(x0 + B.sd * s).toFixed(1)}" y1="30" x2="${(x0 + B.sd * s).toFixed(1)}" y2="80" stroke="#d6336c" stroke-width="3"/>
        <circle cx="${(x0 + gap * s).toFixed(1)}" cy="66" r="12" fill="${ok ? '#0b7a4b' : '#d6336c'}"/>
        <text x="${Math.min(250, Math.max(44, x0 + gap * s)).toFixed(1)}" y="28" text-anchor="middle" font-size="12" font-weight="700">ball ${gap} m</text>
        <text x="${Math.min(250, Math.max(44, x0 + B.sd * s)).toFixed(1)}" y="100" text-anchor="middle" font-size="12" font-weight="700" fill="#d6336c">stops ${B.sd} m</text>`;
      // Speed-time graph: thinking part at constant speed, braking part a straight line down to 0.
      const tmax = t + B.tb, X = x => 30 + x / (tmax * 1.05) * 270, Y = y => 170 - y / 30 * 150;
      $('bc-rt-graph').innerHTML = `<rect x="${X(0).toFixed(1)}" y="${Y(V).toFixed(1)}" width="${(X(t) - X(0)).toFixed(1)}" height="${(Y(0) - Y(V)).toFixed(1)}" fill="#8a93a6" opacity=".45"/>
        <polygon points="${X(t).toFixed(1)},${Y(V).toFixed(1)} ${X(tmax).toFixed(1)},${Y(0)} ${X(t).toFixed(1)},${Y(0)}" fill="#d6336c" opacity=".35"/>
        <polyline points="${X(0)},${Y(V)} ${X(t).toFixed(1)},${Y(V).toFixed(1)} ${X(tmax).toFixed(1)},${Y(0)}" fill="none" stroke="#14161f" stroke-width="3"/>
        <line x1="30" y1="170" x2="300" y2="170" stroke="#14161f"/><line x1="30" y1="20" x2="30" y2="170" stroke="#14161f"/>
        <text x="165" y="195" text-anchor="middle" font-size="12" font-weight="700">time (s)</text><text x="8" y="22" font-size="12" font-weight="700">m/s</text>
        <text x="${Math.max(84, (X(0) + X(t)) / 2).toFixed(1)}" y="${(Y(V) < 40 ? Y(V) + 18 : Y(V) - 6).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="700">thinking ${B.td} m</text>
        <text x="${Math.min(236, (X(t) + X(tmax)) / 2 + 4).toFixed(1)}" y="${(Y(0) - 8).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="700" fill="#d6336c">braking ${B.db} m</text>`;
      $('bc-rt-facts').innerHTML = [
        `Thinking distance = v × t = <span data-num>${V} m/s × ${t.toFixed(2)} s = <b>${B.td} m</b></span>`,
        `Braking distance (${road}) = v² ÷ ${road === 'wet' ? 8 : 16} = <span data-num>${V}² ÷ ${road === 'wet' ? 8 : 16} = <b>${B.db} m</b></span>`,
        `Stopping distance = thinking + braking = <span data-num>${B.td} + ${B.db} = <b>${B.sd} m</b></span>`,
        ok ? `The ball is ${gap} m ahead: the car <b>stops in time</b>, with ${(gap - B.sd).toFixed(1)} m to spare.`
          : `The ball is ${gap} m ahead, less than the ${B.sd} m needed: the car <b>does not stop in time</b>.`
      ].map(x => `<li>${x}</li>`).join('');
    };
    sec.querySelectorAll('[data-road]').forEach(b => b.onclick = () => {
      road = b.dataset.road; sec.querySelectorAll('[data-road]').forEach(q => q.setAttribute('aria-pressed', String(q === b))); draw();
    });
    sec.addEventListener('input', draw); sec.addEventListener('change', draw);
    draw();
  };

  TT.tools.bodycontrol = {
    name: 'Nerves, hormones and kidneys', subject: 'Biology', level: 'Sec 3–4', blurb: 'How a reflex works, how blood glucose is controlled, how the kidney filters blood, and how dialysis copies it.',
    mount(el) {
      let mode = 'reflex', loop = 'meal', player = null, scene = null, svg = null, pk = null, lanes = null, DRAW = {}, copies = [];
      el.innerHTML = `<div class="split"><div>
        <div class="seg" role="group" aria-label="Topic"><button data-m="reflex" aria-pressed="true">Reflex</button><button data-m="glucose" aria-pressed="false">Blood glucose</button><button data-m="nephron" aria-pressed="false">Kidney</button><button data-m="dialysis" aria-pressed="false">Dialysis</button></div>
        <div class="row" id="bc-loop" hidden><button data-l="meal" aria-pressed="true">Eat a meal</button><button data-l="run" aria-pressed="false">Go for a run</button></div>
        <div id="bc-box"></div>${TT.geoControls('bc')}<p id="bc-cap" aria-live="polite"></p>
      </div>
      <div class="panel"><div class="card"><b>Challenge</b><p id="bc-q">Press New question.</p><div class="row" id="bc-o"></div><div class="row"><button class="pri" id="bc-new">New question</button>${TT.levelSel('bc')}</div><p id="bc-r" aria-live="polite"></p></div></div></div>`;
      const $ = id => el.querySelector('#' + id);
      const box = $('bc-box');
      const setPart = (p, o) => { const g = svg && svg.querySelector(`[data-part="${p}"]`); if (g) g.setAttribute('opacity', String(o)); };
      const centre = p => { const g = svg.querySelector(`[data-part="${p}"]`), b = g.getBBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
      // Reflex: the dot sits on the receptor, runs along the sensory, relay and motor neurones, then stays on the effector.
      const reflexDraw = t => {
        const N = REFLEX_CAPS.length, k = t === 0 ? 0 : Math.min(N, Math.max(1, Math.ceil(t * N - 1e-9)));
        if (k === 0) { pk.setAttribute('display', 'none'); $('bc-cap').textContent = 'Press Play or Step to start.'; return; }
        const f = Math.min(1, Math.max(0, t * N - (k - 1)));
        let x, y;
        if (k === 1) [x, y] = centre('receptor');
        else if (k === N) [x, y] = lanes[2].end; // stays where the motor neurone meets the effector, so there is no jump
        else { const ln = lanes[k - 2], d = ln.rev ? ln.L * (1 - f) : ln.L * f, q = ln.p.getPointAtLength(d); x = q.x; y = q.y; }
        pk.removeAttribute('display'); pk.setAttribute('cx', x.toFixed(1)); pk.setAttribute('cy', y.toFixed(1));
        $('bc-cap').textContent = REFLEX_CAPS[k - 1];
      };
      // Glucose: one loop at a time. Its three parts appear in turn, then the normal box ends the correction.
      const glucoseDraw = t => {
        const L = LOOPS[loop], N = N_OF.glucose, k = t === 0 ? 0 : Math.min(N, Math.ceil(t * N - 1e-9));
        ['high', 'insulin', 'store', 'low', 'glucagon', 'release'].forEach(p => setPart(p, 0));
        L.parts.forEach((p, i) => setPart(p, i < k ? 1 : 0));
        setPart('normal', 1);
        $('bc-cap').textContent = k === 0 ? 'Press Play or Step to start.' : k >= N ? END : L.caps[k - 1];
      };
      const capsDraw = caps => t => {
        scene(t);
        const N = caps.length, k = t === 0 ? 0 : Math.min(N, Math.ceil(t * N - 1e-9));
        $('bc-cap').textContent = k === 0 ? 'Press Play or Step to start.' : caps[k - 1];
      };
      const setMode = m => {
        mode = m;
        el.querySelectorAll('[data-m]').forEach(y => y.setAttribute('aria-pressed', String(y.dataset.m === m)));
        $('bc-loop').hidden = m !== 'glucose';
        if (player) player.stop();
        const pic = { reflex: 'reflex', glucose: 'glucose', nephron: 'nephron', dialysis: 'dialysis' }[m];
        scene = TT.geoScene(box, TT.kitDrawings[pic], N_OF[m], m === 'nephron' || m === 'dialysis' ? FX()[m] : [], { label: m + ' picture' });
        svg = box.querySelector('svg');
        // Dialysis: three copies of the urea dots that move from the blood down through the membrane during step 1.
        copies = [];
        if (m === 'dialysis') {
          const u = svg.querySelector('[data-part="urea"] circle');
          const fill = (u && u.getAttribute('fill')) || '#c92a2a';
          copies = [170, 250, 330].map(x => { const c = document.createElementNS(SVG_NS, 'circle'); c.setAttribute('cx', x); c.setAttribute('cy', 134); c.setAttribute('r', 8); c.setAttribute('fill', fill); c.setAttribute('display', 'none'); svg.appendChild(c); return c; });
        }
        if (m === 'reflex') {
          pk = document.createElementNS(SVG_NS, 'circle'); pk.setAttribute('r', '9'); pk.setAttribute('fill', '#c92a2a'); pk.setAttribute('stroke', '#14161f'); pk.setAttribute('stroke-width', '2');
          svg.appendChild(pk);
          // The sensory, relay and motor neurones, each starting where the one before ended.
          const r = centre('receptor');
          const sensory = lane(svg, 'sensory', r), relay = lane(svg, 'relay', sensory.end), motor = lane(svg, 'motor', relay.end);
          lanes = [sensory, relay, motor];
        }
        // Copies show from the start of step 1 until t is 1, when the approved picture is left alone.
        const moveCopies = t => copies.forEach(c => { if (t > 0 && t < 1) { c.removeAttribute('display'); c.setAttribute('cy', (134 + 50 * Math.min(1, t * 2)).toFixed(1)); } else c.setAttribute('display', 'none'); });
        DRAW = { reflex: reflexDraw, glucose: glucoseDraw, nephron: capsDraw(NEPH_CAPS), dialysis: t => { capsDraw(DIAL_CAPS)(t); moveCopies(t); } };
        player = TT.geoPlayer(el, 'bc', () => N_OF[mode], t => DRAW[mode](t), 6000);
        // With motion on, the picture opens on its step 0 state (the normal box is already shown).
        if (!TT.geoStill()) DRAW[mode](0);
      };
      el.querySelectorAll('[data-m]').forEach(x => x.onclick = () => setMode(x.dataset.m));
      el.querySelectorAll('[data-l]').forEach(x => x.onclick = () => {
        loop = x.dataset.l; el.querySelectorAll('[data-l]').forEach(y => y.setAttribute('aria-pressed', String(y === x)));
        player.reset();
      });
      setMode('reflex');
      TT.geoQuiz(el, 'bc', 'bodycontrol', TT.kitBank);
      TT.parts(el, [{ key: 'old', label: 'Nerves, hormones and kidneys' }, { key: 'rt', label: 'Reaction time', html: RT_HTML, mount: rtMount }]);
    },
  };
})(globalThis.TT = globalThis.TT || {});
