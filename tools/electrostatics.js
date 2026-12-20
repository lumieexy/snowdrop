// Static electricity (Physics, Sec 4): rubbing, field lines, induction and the precipitator.
// Pictures: the approved drawings in kit-drawings.js. Only electrons move; protons never move.
(TT => {
  const G = () => TT.geoFx;
  const FIELD = { pos: 'fieldpos', neg: 'fieldneg', pair: 'fieldpair' };
  const FIELD_CAP = 'A field line shows the force on a small positive charge.';
  const PLAN = {
    // The cloth slides side to side and ends where it began; the electrons are on the cloth from the start and move to the rod.
    rub: { pic: 'rub', N: 3, fx: () => [
      { stage: 0, fn: (svg, p) => svg.querySelector('[data-part="cloth"]').setAttribute('transform', `translate(${(10 * Math.sin(2 * Math.PI * p)).toFixed(1)} 0)`) },
      { stage: 1, fn: G().move('electrons', 0, -50) }, { stage: 2, fn: G().fade('result') }],
      caps: ['Rub the polythene rod with the cloth.', 'Electrons move from the cloth to the rod.', 'The rod is negative and the cloth is equally positive.'] },
    // No plate shake: the ash is on the plates from step 3 and stays there to the end.
    precip: { pic: 'precipitator', N: 4, fx: () => [
      { stage: 0, fn: G().drift('smokein', 0, 40) }, { stage: 1, fn: G().fade('grid') },
      { stage: 2, fn: G().fade('plates') }, { stage: 2, fn: G().fade('stuck') }, { stage: 3, fn: G().fade('clean') }],
      caps: ['Smoke with ash rises into the chamber.', 'The grid gives the ash a negative charge.', 'The ash is attracted to the earthed plates and sticks.', 'Cleaner gas leaves. The plates are knocked now and then, so the ash falls and is collected.'] },
  };
  const FIELD_PLAN = { N: 2, fx: () => [{ stage: 0, fn: G().fade('charge') }, { stage: 1, fn: G().draws('lines') }] };
  const INDUCT = ['induct1', 'induct2', 'induct3', 'induct4'];
  const INDUCT_CAP = ['Electrons are repelled to the far side.', 'Earth the sphere: electrons flow away.', 'Remove the earth wire first.', 'Then remove the rod: the sphere stays positive.'];
  TT.tools.electrostatics = {
    name: 'Static electricity', subject: 'Physics', level: 'Sec 4', blurb: 'How rubbing charges things, how field lines show force, how induction works and how a precipitator cleans smoke.',
    mount(el) {
      let mode = 'rub', fieldMode = 'pos', player = null, scene = null;
      el.innerHTML = `<div class="split"><div>
        <div class="seg" role="group" aria-label="Topic"><button data-m="rub" aria-pressed="true">Rubbing</button><button data-m="field" aria-pressed="false">Field lines</button><button data-m="induct" aria-pressed="false">Induction</button><button data-m="precip" aria-pressed="false">Precipitator</button></div>
        <div id="es-field" class="row" hidden><div class="seg" role="group" aria-label="Charge"><button data-f="pos" aria-pressed="true">+ charge</button><button data-f="neg" aria-pressed="false">− charge</button><button data-f="pair" aria-pressed="false">+ and − pair</button></div></div>
        <div id="es-induct" class="row" hidden><button id="es-what">What if the rod goes first?</button></div>
        <div id="es-box" style="margin-top:8px"></div>
        <div id="es-ctl">${TT.geoControls('es')}</div>
        <p id="es-cap" aria-live="polite"></p><p id="es-extra" aria-live="polite"></p>
      </div>
      <div class="panel"><div class="card"><b>Challenge</b><p id="es-q">Press New question.</p><div class="row" id="es-o"></div><div class="row"><button class="pri" id="es-new">New question</button>${TT.levelSel('es')}</div><p id="es-r" aria-live="polite"></p></div></div></div>`;
      const $ = id => el.querySelector('#' + id);
      const box = $('es-box');
      // Build the scene for the current mode, then the player that drives it.
      const build = () => {
        if (mode === 'induct') { scene = null; return; }
        const p = mode === 'field' ? { pic: FIELD[fieldMode], N: FIELD_PLAN.N, fx: FIELD_PLAN.fx(), caps: [ 'Start with the charge.', FIELD_CAP ] } : PLAN[mode];
        scene = TT.geoScene(box, TT.kitDrawings[p.pic], p.N, typeof p.fx === 'function' ? p.fx() : p.fx, { label: 'Electrostatics picture' });
        scene.caps = p.caps; scene.N = p.N;
      };
      // Each step is its own picture. In steps 1 and 2 the electrons slide: step 1 from the left of the sphere to the right,
      // step 2 from the sphere along the wire to earth (a straight slide, not a path along the wire).
      let curK = -1;
      const INDUCT_SLIDE = [[-100, 0], [-90, -25]];
      const drawInduct = t => {
        const N = 4, k = t === 0 ? 0 : Math.min(N - 1, Math.max(0, Math.ceil(t * N - 1e-9) - 1)), f = t === 0 ? 0 : Math.min(1, Math.max(0, t * N - k));
        if (k !== curK) { curK = k; box.innerHTML = TT.kitDrawings[INDUCT[k]].replace('<svg ', `<svg role="img" aria-label="Induction, step ${k + 1} of 4" style="width:100%;height:auto;display:block;border:2px solid var(--line);border-radius:16px;background:#fbfaf6" `); }
        const e = box.querySelector('[data-part="electrons"], [id="electrons"]');
        if (e && k < INDUCT_SLIDE.length) { const [dx, dy] = INDUCT_SLIDE[k]; e.setAttribute('transform', `translate(${(dx * (1 - f)).toFixed(1)} ${(dy * (1 - f)).toFixed(1)})`); }
        $('es-cap').textContent = t === 0 ? 'Press Play or Step to start.' : INDUCT_CAP[k];
      };
      const steps = () => mode === 'induct' ? 4 : (mode === 'field' ? FIELD_PLAN.N : PLAN[mode].N);
      const draw = t => {
        if (mode === 'induct') return drawInduct(t);
        if (!box.querySelector('svg')) return;
        scene(t);
        const N = steps(), caps = mode === 'field' ? ['Start with the charge.', FIELD_CAP] : PLAN[mode].caps;
        $('es-cap').textContent = t === 0 ? 'Press Play or Step to start.' : caps[Math.min(N - 1, Math.ceil(t * N - 1e-9) - 1)];
      };
      const setMode = m => {
        mode = m;
        el.querySelectorAll('[data-m]').forEach(y => y.setAttribute('aria-pressed', String(y.dataset.m === m)));
        $('es-field').hidden = m !== 'field'; $('es-induct').hidden = m !== 'induct';
        $('es-extra').textContent = '';
        curK = -1;
        if (player) player.stop();
        build();
        player = TT.geoPlayer(el, 'es', steps, draw, 6000);
      };
      el.querySelectorAll('[data-m]').forEach(x => x.onclick = () => setMode(x.dataset.m));
      el.querySelectorAll('[data-f]').forEach(x => x.onclick = () => {
        fieldMode = x.dataset.f; el.querySelectorAll('[data-f]').forEach(y => y.setAttribute('aria-pressed', String(y === x)));
        build(); player.reset();
      });
      $('es-what').onclick = () => { $('es-extra').textContent = 'Electrons flow back from earth and the sphere ends up neutral.'; };
      setMode('rub');
      TT.geoQuiz(el, 'es', 'electrostatics', TT.kitBank);
    },
  };
})(globalThis.TT = globalThis.TT || {});
