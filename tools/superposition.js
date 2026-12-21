// Superposition (Physics, JC1–2): stationary waves, two loudspeakers, double slit, grating and resolving power.
// Pictures and wording are in tools/jc-kit.js. Nothing is typed, saved or sent.
(TT => {
  TT.tools.superposition = {
    name: 'Superposition', subject: 'Physics', level: 'JC1–2',
    blurb: 'Add two waves to make a stationary wave, walk between two loudspeakers, and explore fringes, gratings and resolution.',
    mount(el) {
      // Read here, not at load time: the content and helpers load after this file.
      const K = TT.jcKit, U = TT.jcUi;
      let mode = "st", lp = null, nLoops = 3, p = 0, lam = 532, lines = 300, a = 0.5, D = 2, s = 1;
      const LIGHTS = K.LIGHT;
      const lightSeg = (key, cur) => U.seg('Light colour', LIGHTS.map(([nm, nmName]) => [nm, `${nmName[0].toUpperCase() + nmName.slice(1)} (${nm} nm)`]), cur, key);
      el.innerHTML = `<div class="seg" role="group" aria-label="Topic"><button type="button" data-m="st" aria-pressed="true">Stationary wave</button><button type="button" data-m="loud" aria-pressed="false">Two loudspeakers</button><button type="button" data-m="slit" aria-pressed="false">Double slit</button><button type="button" data-m="grat" aria-pressed="false">Grating</button><button type="button" data-m="res" aria-pressed="false">Resolving</button></div>
        <div id="sp-sec"></div>
        <div class="panel"><div class="card"><b>Practice</b><p id="sp-q">Press New question.</p><div class="row" id="sp-o"></div><div class="row"><button type="button" class="pri" id="sp-new">New question</button>${TT.levelSel('sp')}</div><p id="sp-r" aria-live="polite"></p></div></div>`;
      const sec = el.querySelector('#sp-sec');
      const $ = id => el.querySelector('#' + id);
      const stopLoop = () => { if (lp) lp.stop(); lp = null; };
      const playButtons = () => `<div class="row" id="sp-ctl"${TT.geoStill() ? ' hidden' : ''}><button type="button" id="sp-play" class="pri">Play</button><button type="button" id="sp-pause">Pause</button></div>`;
      // Start a loop that draws fn(c) and wire Play and Pause to it.
      const wireLoop = (ms, fn) => {
        lp = U.loop(el, ms, fn);
        const pl = $('sp-play'), pa = $('sp-pause');
        if (pl) pl.onclick = () => lp.start();
        if (pa) pa.onclick = () => lp.stop();
        lp.start();
      };
      const stView = () => {
        sec.innerHTML = `<div class="seg" role="group" aria-label="Loops">${[1, 2, 3, 4, 5].map(n => `<button type="button" data-n="${n}" aria-pressed="${n === nLoops}">${n} loop${n > 1 ? 's' : ''}</button>`).join('')}</div>
          <div id="sp-pic" class="jc-pic" role="group" aria-label="Stationary wave picture"></div>${playButtons()}
          <p class="note" id="sp-cap">${TT.esc(K.SUP_SAY.make)} ${TT.esc(K.SUP_SAY.stationary)}</p><p><b id="sp-len"></b></p>`;
        $('sp-len').textContent = `Length = ${nLoops} × λ/2`;
        const draw = c => { $('sp-pic').innerHTML = K.stationary(nLoops, c); };
        wireLoop(3500, draw);
        sec.querySelectorAll('[data-n]').forEach(x => x.onclick = () => {
          nLoops = +x.dataset.n;
          sec.querySelectorAll('[data-n]').forEach(y => y.setAttribute('aria-pressed', String(y === x)));
          draw(lp.cur());
          $('sp-len').textContent = `Length = ${nLoops} × λ/2`;
        });
      };
      const loudView = () => {
        sec.innerHTML = `${U.slider('sp-p', 'Move the listener', -120, 120, 2, p, v => (v === 0 ? 'middle' : v > 0 ? `${v} down` : `${-v} up`))}
          <div id="sp-pic" class="jc-pic" role="group" aria-label="Two loudspeakers picture"></div>${playButtons()}
          <p class="note" id="sp-cap" aria-live="polite"></p>
          <p><b>Task:</b> find a loud place that is not in the middle. Then find a quiet place. No sound is needed.</p>`;
        const draw = c => { $('sp-pic').innerHTML = K.twoSources(p, c); const say = K.soundSay(p); if ($('sp-cap').textContent !== say) $('sp-cap').textContent = say; };
        wireLoop(6000, draw);
        U.bind(el, 'sp-p', v => { p = v; $('sp-pic').innerHTML = K.twoSources(p, lp.cur()); $('sp-cap').textContent = K.soundSay(p); }, v => (v === 0 ? 'middle' : v > 0 ? `${v} down` : `${-v} up`));
      };
      const slitView = () => {
        sec.innerHTML = `${lightSeg('sl', lam)}${U.slider('sp-a', 'Slit separation (mm)', 0.25, 1, 0.05, a, v => v.toFixed(2) + ' mm')}${U.slider('sp-d', 'Screen distance (m)', 1, 3, 0.5, D, v => v.toFixed(1) + ' m')}
          <div id="sp-pic" class="jc-pic" role="group" aria-label="Double slit picture"></div><p class="note" id="sp-cap" aria-live="polite"></p>`;
        const show = () => {
          const x = K.fringeMm(lam, a, D);
          $('sp-pic').innerHTML = K.fringes(lam, a, D);
          $('sp-cap').textContent = `x = λD/a = (${lam} × 10⁻⁹ m × ${D.toFixed(1)} m) ÷ (${a.toFixed(2)} × 10⁻³ m) = ${x.toFixed(2)} mm. ${K.SUP_SAY.fringes}`;
        };
        show();
        sec.querySelectorAll('[data-sl]').forEach(x => x.onclick = () => { lam = +x.dataset.sl; sec.querySelectorAll('[data-sl]').forEach(y => y.setAttribute('aria-pressed', String(y === x))); show(); });
        U.bind(el, 'sp-a', v => { a = v; show(); }, v => v.toFixed(2) + ' mm');
        U.bind(el, 'sp-d', v => { D = v; show(); }, v => v.toFixed(1) + ' m');
      };
      const gratView = () => {
        sec.innerHTML = `${lightSeg('gl', lam)}<div class="seg" role="group" aria-label="Lines per mm">${[250, 300, 500, 600].map(l => `<button type="button" data-ln="${l}" aria-pressed="${l === lines}">${l} lines per mm</button>`).join('')}</div>
          <div id="sp-pic" class="jc-pic" role="group" aria-label="Grating picture"></div><p class="note" id="sp-cap" aria-live="polite"></p>`;
        const show = () => {
          const g = K.grating(lam, lines);
          $('sp-pic').innerHTML = K.gratingPic(lam, lines);
          $('sp-cap').textContent = `a = 1 mm ÷ ${lines} = ${(g.a * 1e9).toFixed(0)} nm. a/λ = ${(g.a / (lam * 1e-9)).toFixed(2)}, so the highest order is ${g.max}. ${K.SUP_SAY.grating}`;
        };
        show();
        sec.querySelectorAll('[data-gl]').forEach(x => x.onclick = () => { lam = +x.dataset.gl; sec.querySelectorAll('[data-gl]').forEach(y => y.setAttribute('aria-pressed', String(y === x))); show(); });
        sec.querySelectorAll('[data-ln]').forEach(x => x.onclick = () => { lines = +x.dataset.ln; sec.querySelectorAll('[data-ln]').forEach(y => y.setAttribute('aria-pressed', String(y === x))); show(); });
      };
      const resView = () => {
        sec.innerHTML = `${U.slider('sp-s', 'Separation of the two sources (× λ/b)', 0.4, 2, 0.1, s, v => v.toFixed(1))}
          <div id="sp-pic" class="jc-pic" role="group" aria-label="Resolving picture"></div><p class="note" id="sp-cap" aria-live="polite"></p>`;
        const show = () => { $('sp-pic').innerHTML = K.resolve(s); $('sp-cap').textContent = K.resolveSay(s); };
        show();
        U.bind(el, 'sp-s', v => { s = v; show(); }, v => v.toFixed(1));
      };
      const setMode = m => {
        stopLoop();
        mode = m;
        el.querySelectorAll('[data-m]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.m === m)));
        ({ st: stView, loud: loudView, slit: slitView, grat: gratView, res: resView })[m]();
      };
      el.querySelectorAll('[data-m]').forEach(x => x.onclick = () => setMode(x.dataset.m));
      TT.geoQuiz(el, 'sp', 'superposition', K);
      setMode('st');
    },
  };
})(globalThis.TT = globalThis.TT || {});
