// Projectiles (Physics, JC1–2): drop and throw, a launch with its working, and two angles on level ground.
// Pictures and wording are in tools/jc-kit.js. Nothing is typed, saved or sent.
(TT => {
  TT.tools.projectile = {
    name: 'Projectiles', subject: 'Physics', level: 'JC1–2',
    blurb: 'Launch a ball, watch its two velocities, race a dropped ball against a thrown one and find the longest range.',
    mount(el) {
      // Read here, not at load time: the content and helpers load after this file.
      const K = TT.jcKit, U = TT.jcUi;
      let mode = 'drop', player = null, cancel = null, u = 12, h = 20, g = 'none', spd = 20, ang = 40, lh = 0, ang2 = 30, spd2 = 20, worked = 0;
      el.innerHTML = `<div class="seg" role="group" aria-label="Topic"><button type="button" data-m="drop" aria-pressed="true">Drop and throw</button><button type="button" data-m="launch" aria-pressed="false">Launch</button><button type="button" data-m="two" aria-pressed="false">Two angles</button></div>
        <div id="pj-sec"></div>
        <p class="note">${TT.esc(K.PROJ_SAY.note)}</p>
        <div class="panel"><div class="card"><b>Practice</b><p id="pj-q">Press New question.</p><div class="row" id="pj-o"></div><div class="row"><button type="button" class="pri" id="pj-new">New question</button>${TT.levelSel('pj')}</div><p id="pj-r" aria-live="polite"></p></div></div>`;
      const sec = el.querySelector('#pj-sec');
      const stopAll = () => { if (player) player.stop(); player = null; if (cancel) cancel(); cancel = null; };
      const pic = (box, svgStr) => { box.innerHTML = svgStr; };
      const controls = id => TT.geoControls(id);
      const drawBox = () => el.querySelector('#pj-pic');
      // Write a live caption only when its sentence changes, so a screen reader is not sent every frame.
      const setSay = (node, txt) => { if (node.textContent !== txt) node.textContent = txt; };

      const dropView = () => {
        sec.innerHTML = `${U.slider('pj-u', 'Sideways speed (m/s)', 1, 15, 1, u)}${U.slider('pj-h', 'Height (m)', 5, 40, 1, h)}
          <p><b>Which lands first?</b></p>${U.seg('Which lands first?', [['dropped', 'Dropped ball'], ['thrown', 'Thrown ball'], ['together', 'Together']], g, 'g')}<p class="note" id="pj-gr" aria-live="polite"></p>
          <div id="pj-pic" class="jc-pic" role="group" aria-label="Drop and throw picture"></div><p class="note" id="pj-time"></p><p class="note" id="pj-cap" aria-live="polite"></p>${controls('pj')}`;
        const F = () => K.flight(u, 0, h);
        const draw = t => {
          const secs = t * F().T;
          pic(drawBox(), K.dropThrow(u, h, secs));
          el.querySelector('#pj-time').innerHTML = `Time <span data-num>${secs.toFixed(2)}</span> s.`;
          setSay(el.querySelector('#pj-cap'), t >= 1 ? K.PROJ_SAY.drop : '');
        };
        player = TT.geoPlayer(el, 'pj', 4, draw, 4000);
        U.bind(el, 'pj-u', v => { u = v; player.reset(); }, v => `${v} m/s`);
        U.bind(el, 'pj-h', v => { h = v; player.reset(); }, v => `${v} m`);
        el.querySelectorAll('[data-g]').forEach(x => x.onclick = () => {
          g = x.dataset.g;
          el.querySelectorAll('[data-g]').forEach(y => y.setAttribute('aria-pressed', String(y === x)));
          el.querySelector('#pj-gr').textContent = g === 'together' ? 'Right. Both start with no vertical velocity and fall with the same acceleration.' : 'Not quite. Both balls start with no vertical velocity, so they fall the same way.';
        });
      };
      const launchView = () => {
        sec.innerHTML = `${U.slider('pj-spd', 'Speed (m/s)', 5, 40, 1, spd)}${U.slider('pj-ang', 'Angle (degrees)', 0, 80, 5, ang)}${U.slider('pj-lh', 'Height of the ledge (m)', 0, 30, 1, lh)}
          <p class="note" id="pj-warn" aria-live="polite"></p>
          <div id="pj-pic" class="jc-pic" role="group" aria-label="Launch picture"></div>
          <p class="note">The picture is scaled to fit each launch.</p><p class="note" id="pj-cap" aria-live="polite"></p>
          <div id="pj-ctl">${controls('pj')}</div>
          <div class="card"><b>Work it out</b><div class="row"><button type="button" id="pj-next">Next step</button></div><ol id="pj-steps"></ol></div>`;
        const F = () => K.flight(spd, ang, lh);
        const hasFlight = () => !(ang === 0 && lh === 0);
        const draw = t => {
          const f = F(), secs = t * f.T;
          pic(drawBox(), K.launch(spd, ang, lh, secs));
          let s = K.PROJ_SAY.start;
          if (ang > 0 && secs >= f.tTop) s += ' ' + K.PROJ_SAY.top;
          if (t >= 1) s += ' ' + K.PROJ_SAY.end;
          setSay(el.querySelector('#pj-cap'), s);
        };
        const check = () => {
          const ok = hasFlight();
          el.querySelector('#pj-warn').textContent = ok ? '' : 'Raise the ledge or the angle.';
          el.querySelector('#pj-ctl').hidden = !ok;
          el.querySelector('#pj-next').disabled = !ok;
        };
        player = TT.geoPlayer(el, 'pj', 4, draw, 5000);
        check();
        const showSteps = () => {
          el.querySelector('#pj-steps').innerHTML = !hasFlight() ? '' : K.launchSteps(spd, ang, lh).slice(0, worked).map(([a, b]) => `<li><b>${TT.esc(a)}:</b> ${TT.esc(b)}</li>`).join('');
        };
        el.querySelector('#pj-next').onclick = () => { if (worked < 5) worked++; showSteps(); };
        const change = () => { worked = 0; showSteps(); check(); player.reset(); };
        U.bind(el, 'pj-spd', v => { spd = v; change(); }, v => `${v} m/s`);
        U.bind(el, 'pj-ang', v => { ang = v; change(); }, v => `${v}°`);
        U.bind(el, 'pj-lh', v => { lh = v; change(); }, v => `${v} m`);
        showSteps();
      };
      const twoView = () => {
        sec.innerHTML = `${U.slider('pj-ang2', 'Angle (degrees)', 10, 80, 5, ang2)}${U.slider('pj-spd2', 'Speed (m/s)', 10, 30, 1, spd2)}
          <div id="pj-pic" class="jc-pic" role="group" aria-label="Two angles picture"></div><p class="note">The picture is scaled to fit.</p><p class="note">${TT.esc(K.PROJ_SAY.angles)}</p>`;
        const show = () => pic(drawBox(), K.twoAngles(spd2, ang2));
        show();
        U.bind(el, 'pj-ang2', v => { ang2 = v; show(); }, v => `${v}°`);
        U.bind(el, 'pj-spd2', v => { spd2 = v; show(); }, v => `${v} m/s`);
      };
      const setMode = m => {
        stopAll();
        mode = m;
        el.querySelectorAll('[data-m]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.m === m)));
        if (m === 'drop') dropView(); else if (m === 'launch') launchView(); else twoView();
      };
      el.querySelectorAll('[data-m]').forEach(x => x.onclick = () => setMode(x.dataset.m));
      TT.geoQuiz(el, 'pj', 'projectile', K);
      setMode('drop');
    },
  };
})(globalThis.TT = globalThis.TT || {});
