(TT => {
  // Plate boundaries. Side-on cut-aways for four boundaries (approved drawings in geo-drawings.js), and a view from above for the transform fault.
  // Not to scale: plates move only a few centimetres a year. Each Step moves on to the next stage of the picture.
  const B = [
    { id: 'divo', name: 'Divergent (ocean)', move: 'Plates move apart; magma rises and cools into new crust.', forms: ['mid-ocean ridge', 'volcanoes', 'earthquakes'], note: '' },
    { id: 'divc', name: 'Divergent (continent)', move: 'The land stretches and a block sinks between faults.', forms: ['rift valley', 'volcanoes', 'earthquakes'], note: '' },
    { id: 'coc', name: 'Convergent (ocean–continent)', move: 'The denser oceanic plate sinks (subducts) under the continental plate; the mantle above it melts.', forms: ['trench', 'fold mountains', 'volcanoes', 'earthquakes'], note: '' },
    { id: 'coo', name: 'Convergent (ocean–ocean)', move: 'Two oceanic plates meet; the denser one sinks under the other.', forms: ['trench', 'volcanic island arc', 'earthquakes'], note: '' },
    { id: 'ccc', name: 'Convergent (continent–continent)', move: 'Both plates resist sinking; rock crumples upwards.', forms: ['fold mountains', 'earthquakes'], note: 'Volcanoes are rare here.' },
    { id: 'tr', name: 'Transform', move: 'Plates slide past each other; stress builds, then is released suddenly.', forms: ['earthquakes'], note: 'No volcanoes here.' }
  ];
  // Four steps of the ocean–continent boundary, in their true order.
  const STEPS = ['The oceanic plate sinks under the continental plate', 'Water released from the sinking plate lowers the melting point of the mantle above it', 'The mantle above melts and the magma rises', 'Magma reaches the surface and forms volcanoes'];
  const pk = (a, rng) => a[Math.floor(rng() * a.length)];
  const shuffle = (a, rng) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const volc = s => /volcan/.test(s);
  // Transform: seen from above, drawn here. m: plates moving (0 to 1).
  const pic = (b, m) => {
    const label = (x, y, s, anchor = 'middle') => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="12" font-weight="700" fill="#14161f" stroke="#fbfaf6" stroke-width="3" paint-order="stroke">${s}</text>`;
    const defs = `<defs><marker id="pl-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#14161f"/></marker></defs>`;
    // The fault runs across the picture; the plates slide in opposite directions and the road is offset.
    const top = `<rect x="-20" y="20" width="560" height="110" fill="#d8c08f" stroke="#14161f"/>`;
    const bottom = `<rect x="-20" y="130" width="560" height="110" fill="#c3a878" stroke="#14161f"/>`;
    const road = `<line x1="${260 + 30 * m}" y1="30" x2="${260 + 30 * m}" y2="130" stroke="#5a5a62" stroke-width="6"/><line x1="${260 - 30 * m}" y1="130" x2="${260 - 30 * m}" y2="240" stroke="#5a5a62" stroke-width="6"/>`;
    const fault = `<line x1="-20" y1="130" x2="540" y2="130" stroke="#c4001f" stroke-width="3" stroke-dasharray="10 5"/>`;
    const body = top + bottom + fault + road
      + `<line x1="100" y1="70" x2="170" y2="70" stroke="#14161f" stroke-width="3" marker-end="url(#pl-a)" opacity="${m}"/><line x1="420" y1="190" x2="350" y2="190" stroke="#14161f" stroke-width="3" marker-end="url(#pl-a)" opacity="${m}"/>`
      + label(14, 16, 'Seen from above', 'start') + label(500, 124, 'fault', 'end');
    return `<svg viewBox="0 0 520 260" role="img" aria-label="${b.name} boundary, seen from above" style="width:100%;height:auto;display:block;border:2px solid var(--line);border-radius:16px;background:#fbfaf6">${defs}${body}</svg>`;
  };
  // Movement for each approved drawing: stages in order, with the parts that move in each. Stage text is shown on Step.
  const plan = b => {
    const F = TT.geoFx, at = (stage, ...fns) => fns.map(fn => ({ stage, fn }));
    if (b.id === 'divo') return { N: 4, caps: ['Step 1: the plates move apart.', 'Step 2: new crust forms at the ridge.', 'Step 3: magma rises into the gap.', 'Step 4: earthquakes are felt, and the features are labelled.'],
      fx: [...at(0, F.move('left', 40, 0), F.move('right', -40, 0), F.fade('arrows')), ...at(1, F.move('newcrust', 0, -30, true)), ...at(2, F.rise('magma', 206)), ...at(3, F.fade('labels'), F.fade('quake'))] };
    if (b.id === 'divc') return { N: 5, caps: ['Step 1: the land stretches and pulls apart.', 'Step 2: a block sinks between the faults.', 'Step 3: magma rises.', 'Step 4: a volcano forms.', 'Step 5: earthquakes are felt, and the features are labelled.'],
      fx: [...at(0, F.move('left', 40, 0), F.move('right', -40, 0), F.fade('arrows')), ...at(1, F.move('block', 0, -30, true)), ...at(2, F.rise('magma', 206)), ...at(3, F.move('volcano', 0, 20, true)), ...at(4, F.fade('labels'), F.fade('quake'))] };
    if (b.id === 'coc') return { N: 4, caps: STEPS.map((s, i) => `Step ${i + 1}: ${s}.`),
      fx: [...at(0, F.reveal('slab', 146, 114, 39.4, -130, 260), F.fade('arrows')), ...at(1, F.move('water', 0, 12, true)), ...at(2, F.fade('melt'), F.rise('magma', 206)), ...at(3, F.fade('labels'), F.fade('quake'))] };
    if (b.id === 'coo') return { N: 4, split: [['over', 1, 'mount']], caps: ['Step 1: the denser oceanic plate sinks under the other.', 'Step 2: water is released from the sinking plate.', 'Step 3: the mantle above melts and the magma rises.', 'Step 4: magma reaches the surface and forms a volcanic island arc.'],
      fx: [...at(0, F.reveal('slab', 146, 114, 39.4, -130, 260), F.fade('arrows')), ...at(1, F.move('water', 0, 12, true)), ...at(2, F.fade('melt'), F.rise('magma', 206)), ...at(3, F.fade('mount'), F.fade('labels'), F.fade('quake'))] };
    return { N: 3, caps: ['Step 1: the plates push together.', 'Step 2: rock crumples into fold mountains.', 'Step 3: earthquakes are felt, and the features are labelled.'],
      fx: [...at(0, F.move('left', -40, 0), F.move('right', 40, 0), F.fade('arrows')), ...at(1, F.scale('folds', 260, 190)), ...at(2, F.fade('labels'), F.fade('quake'))] };
  };
  // Questions. Easy: name the boundary from its movement. Medium: what is found there. Hard: the order of the four steps, or the boundary with no volcanoes.
  const makeQ = (lv, rng = Math.random) => {
    if (lv === 1) {
      const b = pk(B, rng), names = B.map(x => x.name), opts = shuffle([b.name, ...shuffle(names.filter(x => x !== b.name), rng).slice(0, 3)], rng);
      return { q: `Which boundary is this? ${b.move}`, opts, ans: b.name, why: `${b.name}: ${b.move}` };
    }
    if (lv === 2) {
      const b = pk(B, rng), ans = pk(b.forms, rng);
      // A boundary with volcanoes (or a volcanic island arc, which is a kind of volcano) never gets a volcano option as a wrong answer.
      const volcanic = b.forms.some(volc) || /volcan/.test(b.note);
      const pool = [...new Set(B.filter(x => x !== b).flatMap(x => x.forms))].filter(x => !b.forms.includes(x) && !(volcanic && volc(x)));
      const opts = shuffle([ans, ...shuffle(pool, rng).slice(0, 3)], rng);
      return { q: `Which of these is found at a ${b.name} boundary?`, opts, ans, why: `${ans[0].toUpperCase() + ans.slice(1)} ${/s$/.test(ans) ? 'form' : 'is found'} at a ${b.name} boundary. ${b.note}`.trim() };
    }
    if (rng() < 0.5) {
      let L;
      do { L = shuffle(['A', 'B', 'C', 'D'], rng); } while (L.join(' → ') === 'A → B → C → D');
      let perms = [];
      while (perms.length < 4) {
        const p = shuffle(['A', 'B', 'C', 'D'], rng).join(' → ');
        if (!perms.includes(p) && p !== 'A → B → C → D') perms.push(p);
      }
      const ans = L.join(' → ');
      if (!perms.includes(ans)) perms[0] = ans;
      const opts = shuffle(perms.slice(0, 4), rng);
      const shown = shuffle(STEPS.map((s, i) => ({ s, letter: L[i] })), rng).map(x => `${x.letter}: ${x.s}`).join('; ');
      return { q: `Put these steps of the ocean–continent boundary in order. ${shown}.`, opts, ans, why: `Order: ${L.map((l, i) => `${l} (${STEPS[i].toLowerCase()})`).join(', then ')}.` };
    }
    const opts0 = ['Transform', 'Convergent (ocean–ocean)', 'Divergent (ocean)', 'Convergent (ocean–continent)'];
    return { q: 'Which boundary has no volcanoes at all?', opts: shuffle(opts0, rng), ans: 'Transform', why: 'The transform boundary has no volcanoes; the others have volcanoes, and the continent–continent boundary has only rare ones.' };
  };
  TT.plates = { B, STEPS, pic, plan, makeQ, ok: (Q, a) => a === Q.ans };
  TT.tools.plates = {
    name: 'Plate boundaries', subject: 'Geography', level: 'Sec 4', blurb: 'The six plate boundaries: how they move, and what forms at each.',
    mount(el) {
      let b = B[0], scene = null;
      const tabs = B.map((x, i) => `<button data-b="${i}" aria-pressed="${i === 0}">${x.name}</button>`).join('');
      el.innerHTML = `<div class="split"><div><div class="seg" role="group" aria-label="Boundary">${tabs}</div>
          <div id="pl-box"></div>${TT.geoControls('pl')}<p id="pl-cap" aria-live="polite"></p>
          <p class="note">Not to scale. Plates move only a few centimetres a year.</p>
          <div id="pl-list"></div></div>
        <div class="panel"><div class="card"><p id="pl-move"></p><p><b>What is found here</b>: <span id="pl-forms"></span></p></div>
          <div class="card"><b>Why plates move</b><ul><li><b>Slab pull</b>: a sinking plate pulls the rest of the plate along.</li><li><b>Ridge push</b>: a plate slides away from the raised ridge.</li><li><b>Convection currents</b>: hot mantle rock rises and cooler rock sinks, very slowly.</li></ul>
            <p class="note">The plate itself does not simply melt. Water released from the sinking plate lowers the melting point of the mantle above it. The mantle is mostly solid rock that flows very slowly, not a liquid sea.</p></div>
          <div class="card"><b>Challenge</b><p id="pl-q">Press New question.</p><div class="row" id="pl-o"></div><div class="row"><button class="pri" id="pl-new">New question</button>${TT.levelSel('pl')}</div><p id="pl-r" aria-live="polite"></p></div></div></div>`;
      const $ = id => el.querySelector('#' + id);
      if (TT.seafloor) TT.seafloor.attach(el); // Seafloor evidence view (tools/seafloor.js)
      const tr = () => b.id === 'tr';
      const N = () => (tr() ? 2 : plan(b).N);
      const caps = () => (tr() ? ['Step 1: the plates move.', 'Step 2: what is found here forms.'] : plan(b).caps);
      // Builds the picture for the boundary shown. The transform has no scene: it is redrawn at each time.
      const build = () => {
        if (tr()) { scene = null; return; }
        const p = plan(b);
        scene = TT.geoScene($('pl-box'), TT.geoDrawings[b.id], p.N, p.fx, { label: `${b.name} boundary, cut-away`, split: p.split });
      };
      const draw = t => {
        if (scene) scene(t); else $('pl-box').innerHTML = pic(b, Math.min(1, t * 2));
        $('pl-cap').textContent = t === 0 ? 'Press Play or Step to start.' : caps()[Math.min(N() - 1, Math.ceil(t * N() - 1e-9) - 1)];
      };
      build();
      const player = TT.geoPlayer(el, 'pl', N, draw, 8000);
      const show = () => {
        $('pl-move').textContent = b.move;
        $('pl-forms').textContent = b.forms.join(', ') + (b.note ? '. ' + b.note : '.');
        $('pl-list').innerHTML = b.id === 'coc' ? `<b>How the sinking works</b><ol>${STEPS.map(s => `<li>${TT.esc(s)}</li>`).join('')}</ol>` : '';
        el.querySelectorAll('[data-b]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.b === String(B.indexOf(b)))));
        build();
        player.reset();
      };
      el.querySelectorAll('[data-b]').forEach(x => x.onclick = () => { b = B[+x.dataset.b]; show(); });
      show();
      $('pl-new').onclick = () => {
        const Q = makeQ(TT.level('pl')); $('pl-q').textContent = Q.q; $('pl-r').textContent = ''; $('pl-r').className = '';
        $('pl-o').innerHTML = TT.shuffle(Q.opts).map(x => `<button data-o="${TT.esc(x)}">${TT.esc(x)}</button>`).join('');
        $('pl-o').querySelectorAll('button').forEach(x => x.onclick = () => { const ok = TT.plates.ok(Q, x.dataset.o); $('pl-r').textContent = (ok ? 'Correct! ' : `No: ${Q.ans}. `) + Q.why; $('pl-r').className = ok ? 'ok' : 'bad'; });
      };
      $('pl-lvl').onchange = () => $('pl-new').click();
    }
  };
})(globalThis.TT = globalThis.TT || {});
