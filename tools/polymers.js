// Polymers (Chemistry, Sec 4 to JC): addition polymers, condensation polymers, and finding the repeat unit.
// Pictures: the approved addition, nylon and terylene drawings in kit-drawings.js.
(TT => {
  const G = () => TT.geoFx;
  const ADD_CAPS = ['Monomers move in.', 'Each C=C opens to C–C, and the units join.', 'Brackets show the repeat unit. Nothing else is made.'];
  const COND = {
    nylon: { pic: 'nylon', name: 'Nylon' },
    terylene: { pic: 'terylene', name: 'Terylene' },
  };
  const COND_CAPS = ['Monomers meet.', 'One water molecule leaves at each link.', 'The link is boxed in the chain.'];
  TT.tools.polymers = {
    name: 'Polymers', subject: 'Chemistry', level: 'Sec 4–JC2', blurb: 'How addition and condensation polymers are made, and how to find the repeat unit of a polymer.',
    mount(el) {
      let mode = 'addition', cond = 'nylon', player = null, scene = null, mono = 0, dir = 'mono';
      const MONO = TT.kitBank.MONO;
      el.innerHTML = `<div class="split"><div>
        <div class="seg" role="group" aria-label="Topic"><button data-m="addition" aria-pressed="true">Addition</button><button data-m="condense" aria-pressed="false">Condensation</button><button data-m="repeat" aria-pressed="false">Repeat unit</button></div>
        <div id="pl-pic"><div class="row" id="pl-cond" hidden><div class="seg" role="group" aria-label="Polymer"><button data-c="nylon" aria-pressed="true">Nylon</button><button data-c="terylene" aria-pressed="false">Terylene</button></div></div>
          <div id="pl-box"></div>${TT.geoControls('pl')}<p id="pl-cap" aria-live="polite"></p></div>
        <div id="pl-repeat" hidden>
          <div class="row"><div class="seg" role="group" aria-label="Direction"><button data-d="mono" aria-pressed="true">Monomer to repeat unit</button><button data-d="unit" aria-pressed="false">Repeat unit to monomer</button></div></div>
          <p id="pl-pick"></p><div class="row" id="pl-monos"></div>
          <p id="pl-ask"></p><div class="row" id="pl-opts"></div>
          <div class="row"><button id="pl-show" class="pri">Show</button></div><p id="pl-show-r" aria-live="polite"></p>
        </div>
      </div>
      <div class="panel"><div class="card"><b>Challenge</b><p id="pl-q">Press New question.</p><div class="row" id="pl-o"></div><div class="row"><button class="pri" id="pl-new">New question</button>${TT.levelSel('pl')}</div><p id="pl-r" aria-live="polite"></p></div></div></div>`;
      const $ = id => el.querySelector('#' + id);
      const box = $('pl-box');
      const FX = {
        addition: [{ stage: 0, fn: G().drift('monomers', -40, 0) }, { stage: 1, fn: G().fade('chain') }, { stage: 2, fn: G().fade('bracket') }],
        nylon: [{ stage: 0, fn: G().drift('a', 40, 0) }, { stage: 0, fn: G().drift('b', -40, 0) }, { stage: 1, fn: G().fade('joined') }, { stage: 1, fn: G().fade('water') }, { stage: 2, fn: G().fade('link') }],
      };
      FX.terylene = FX.nylon;
      const steps = () => mode === 'addition' ? ADD_CAPS.length : COND_CAPS.length;
      const draw = t => {
        if (!scene) return;
        scene(t);
        const caps = mode === 'addition' ? ADD_CAPS : COND_CAPS, N = caps.length;
        $('pl-cap').textContent = t === 0 ? 'Press Play or Step to start.' : caps[Math.min(N - 1, Math.ceil(t * N - 1e-9) - 1)];
      };
      const build = () => {
        if (mode === 'addition') scene = TT.geoScene(box, TT.kitDrawings.addition, ADD_CAPS.length, FX.addition, { label: 'Addition polymer' });
        else scene = TT.geoScene(box, TT.kitDrawings[COND[cond].pic], COND_CAPS.length, FX[cond], { label: COND[cond].name + ' condensation polymer' });
      };
      const setMode = m => {
        mode = m;
        el.querySelectorAll('[data-m]').forEach(y => y.setAttribute('aria-pressed', String(y.dataset.m === m)));
        $('pl-pic').hidden = m === 'repeat'; $('pl-repeat').hidden = m !== 'repeat';
        $('pl-cond').hidden = m !== 'condense';
        if (player) player.stop();
        if (m !== 'repeat') { build(); player = TT.geoPlayer(el, 'pl', steps, draw, 6000); }
        else { player = null; scene = null; renderRepeat(); }
      };
      // Repeat unit: pick a monomer, guess, then show.
      const renderRepeat = () => {
        // Monomer to repeat unit: list the monomers. Repeat unit to monomer: list only the repeat units, so the answer is not on screen.
        $('pl-pick').textContent = dir === 'mono' ? 'Pick a monomer:' : 'Pick a repeat unit:';
        $('pl-monos').innerHTML = MONO.map((m, i) => `<button data-i="${i}" aria-pressed="${i === mono}">${TT.esc(dir === 'mono' ? `${m[0]}: ${m[1]}` : m[2])}</button>`).join('');
        const opts = dir === 'mono' ? MONO.map(m => m[2]) : MONO.map(m => m[1]);
        $('pl-ask').textContent = dir === 'mono' ? `Which is the repeat unit of the polymer made from ${MONO[mono][0]}?` : `Which is the monomer of the repeat unit ${MONO[mono][2]}?`;
        $('pl-opts').innerHTML = opts.map((o, i) => `<button data-o="${i}" aria-pressed="false">${TT.esc(o)}</button>`).join('');
        $('pl-show-r').textContent = '';
        el.querySelectorAll('#pl-monos [data-i]').forEach(b => b.onclick = () => { mono = +b.dataset.i; renderRepeat(); });
        el.querySelectorAll('#pl-opts [data-o]').forEach(b => b.onclick = () => {
          // Only the latest pick counts: clear the earlier one first.
          el.querySelectorAll('#pl-opts [data-o]').forEach(x => { x.setAttribute('aria-pressed', String(x === b)); delete x.dataset.picked; }); b.dataset.picked = '1';
        });
      };
      $('pl-show').onclick = () => {
        const picked = el.querySelector('#pl-opts [data-picked="1"]');
        if (!picked) { $('pl-show-r').textContent = 'Pick an answer first.'; return; }
        const i = +picked.dataset.o, right = dir === 'mono' ? MONO[mono][2] : MONO[mono][1];
        const ok = (dir === 'mono' ? MONO[i][2] : MONO[i][1]) === right;
        $('pl-show-r').textContent = (ok ? 'Right. ' : `Not quite. The answer is ${right}. `) + (dir === 'mono' ? 'Open the C=C bond to C–C, and keep the same atoms on each carbon.' : 'Take the two chain carbons and put a C=C bond between them.');
      };
      el.querySelectorAll('[data-d]').forEach(b => b.onclick = () => {
        dir = b.dataset.d; el.querySelectorAll('[data-d]').forEach(y => y.setAttribute('aria-pressed', String(y === b)));
        renderRepeat();
      });
      el.querySelectorAll('[data-m]').forEach(x => x.onclick = () => setMode(x.dataset.m));
      el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => {
        cond = b.dataset.c; el.querySelectorAll('[data-c]').forEach(y => y.setAttribute('aria-pressed', String(y === b)));
        build(); player.reset();
      });
      setMode('addition');
      TT.geoQuiz(el, 'pl', 'polymers', TT.kitBank);
    },
  };
})(globalThis.TT = globalThis.TT || {});
