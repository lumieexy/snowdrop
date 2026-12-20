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
    },
  };
})(globalThis.TT = globalThis.TT || {});
