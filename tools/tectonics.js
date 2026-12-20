// Volcanoes, earthquakes and risk (Topics 4.2 and 4.3). Pictures are the approved drawings in geo-drawings-2.js.
(TT => {
  const G = () => TT.geoFx;
  const VOLC = {
    strato: { pic: 'strato', name: 'Stratovolcano: explosive', caps: [
      'Thick magma traps gas.',
      'Pressure builds until the gas bursts out.',
      'A pyroclastic flow can rush down the side.',
      'Layers of ash and lava build a steep cone.'],
      fx: () => [{ stage: 0, fn: G().drift('magma', 0, 40) }, { stage: 1, fn: G().drift('ash', 0, 30) }, { stage: 2, fn: G().drift('pyro', 30, 0) }, { stage: 3, fn: G().fade('labels') }] },
    shield: { pic: 'shield', name: 'Shield volcano: gentle', caps: [
      'Runny magma lets gas escape easily.',
      'Lava comes out gently.',
      'Lava flows far before it cools.',
      'Many thin flows build a wide, gentle slope.'],
      fx: () => [{ stage: 0, fn: G().drift('magma', 0, 40) }, { stage: 1, fn: G().drift('fountain', 0, 30) }, { stage: 2, fn: G().draws('lava') }, { stage: 3, fn: G().fade('labels') }] },
  };
  const QUAKE = {
    caps: [
      'Stress builds along the fault.',
      'The stress is more than the fault can hold, so the rock slips suddenly. The focus is where the rock first breaks, underground.',
      'Seismic waves spread out from the focus.',
      'The epicentre is the point on the surface directly above the focus.',
      'Shaking is usually strongest near the epicentre. The town is a little further away, so it still shakes.'],
    fx: () => [{ stage: 0, fn: G().fade('fault') }, { stage: 1, fn: G().drift('slip', 0, 0) }, { stage: 1, fn: G().fade('focus') }, { stage: 2, fn: G().spread('waves', 'focus') }, { stage: 3, fn: G().fade('epicentre') }, { stage: 4, fn: G().fade('town') }],
  };
  const PARTS = ['hazard', 'exposure', 'vulnerability'];
  const LEVEL = ['', 'low', 'medium', 'high'];
  const CARDS = [
    { name: 'No building on steep slopes near a volcano', part: 'exposure', why: 'fewer people and buildings are in the danger area' },
    { name: 'Earthquake-resistant buildings', part: 'vulnerability', why: 'buildings are less likely to collapse' },
    { name: 'Drills and emergency kits', part: 'vulnerability', why: 'people know what to do and are ready' },
    { name: 'Keeping a wide open space beside a known fault', part: 'exposure', why: 'fewer people and buildings are in the way of the fault' },
    { name: 'Early warning', part: 'vulnerability', why: 'people get time to move to safety' },
  ];
  const magText = (a, b) => {
    const hi = Math.max(a, b), lo = Math.min(a, b);
    if (hi === lo) return `Magnitude ${hi} and magnitude ${lo} are the same size.`;
    const move = 10 ** (hi - lo), energy = Math.round(10 ** (1.5 * (hi - lo)));
    return `Magnitude ${hi} has ${move.toLocaleString('en')} times the ground movement and about ${energy.toLocaleString('en')} times the energy of magnitude ${lo}.`;
  };
  TT.tools.tectonics = {
    name: 'Earthquakes, volcanoes and risk', subject: 'Geography', level: 'Sec 4', blurb: 'Why volcanoes and earthquakes happen, how big they are, and how to reduce their risk.',
    mount(el) {
      let mode = 'volc', magma = 'runny', gas = 'low', scene = null, lvl = { hazard: 3, exposure: 3, vulnerability: 3 }, cur = 0, note = '';
      const NUMS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
      el.innerHTML = `<div class="split"><div><div class="seg" role="group" aria-label="Topic"><button data-m="volc" aria-pressed="true">Volcanoes</button><button data-m="quake" aria-pressed="false">Earthquakes</button><button data-m="risk" aria-pressed="false">Risk</button></div>
        <div id="tc-volc"><label>Magma <select id="tc-magma"><option value="runny">runny</option><option value="thick">thick</option></select></label>
          <label>Gas <select id="tc-gas"><option value="low">low</option><option value="high">high</option></select></label></div>
        <div id="tc-quake" hidden><label>Magnitude <select id="tc-mag1">${NUMS.map(n => `<option value="${n}"${n === 7 ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
          <label>compared with <select id="tc-mag2">${NUMS.map(n => `<option value="${n}"${n === 5 ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
          <p id="tc-scale" aria-live="polite"></p><p class="note">Each whole number up is 10 times the ground movement and about 32 times the energy. Seismometers record the waves. The Moment Magnitude scale is more reliable for large earthquakes. Volcanic eruptions use the Volcanic Explosivity Index (VEI, 0 to 8).</p></div>
        <div id="tc-risk" hidden>${PARTS.map(p => `<label>${p[0].toUpperCase() + p.slice(1)} <select data-p="${p}">${[1, 2, 3].map(v => `<option value="${v}"${v === 3 ? ' selected' : ''}>${LEVEL[v]}</option>`).join('')}</select></label>`).join(' ')}
          <p id="tc-bar" aria-live="polite"></p><div class="row">${CARDS.map((c, i) => `<button data-c="${i}">${TT.esc(c.name)}</button>`).join('')}<button id="tc-reset">Reset</button></div><p id="tc-note" aria-live="polite"></p><p class="note">Disaster risk comes from hazard, exposure and vulnerability together. We cannot stop an earthquake: no card lowers the hazard.</p></div>
        <div id="tc-box"></div>${TT.geoControls('tc')}<p id="tc-cap" aria-live="polite"></p></div>
        <div class="panel"><div class="card"><b>Challenge</b><p id="tc-q">Press New question.</p><div class="row" id="tc-o"></div><div class="row"><button class="pri" id="tc-new">New question</button>${TT.levelSel('tc')}</div><p id="tc-r" aria-live="polite"></p></div></div></div>`;
      const $ = id => el.querySelector('#' + id);
      const kind = () => (magma === 'runny' && gas === 'low' ? 'shield' : magma === 'thick' && gas === 'high' ? 'strato' : 'mixed');
      const steps = () => (mode === 'quake' ? QUAKE.caps.length : (kind() === 'mixed' ? 1 : VOLC[kind()].caps.length));
      // Text that does not move: the magnitude sentence and the risk bar. These never redraw the picture.
      const texts = () => {
        const score = lvl.hazard + lvl.exposure + lvl.vulnerability;
        $('tc-bar').textContent = `Risk: ${score <= 4 ? 'low' : score <= 6 ? 'medium' : 'high'} (hazard ${LEVEL[lvl.hazard]}, exposure ${LEVEL[lvl.exposure]}, vulnerability ${LEVEL[lvl.vulnerability]}).`;
        $('tc-scale').textContent = magText(+$('tc-mag1').value, +$('tc-mag2').value);
        $('tc-note').textContent = note;
      };
      const build = () => {
        if (mode === 'quake') scene = TT.geoScene($('tc-box'), TT.geoDrawings2.quake, QUAKE.caps.length, QUAKE.fx(), { label: 'Earthquake: fault, focus, epicentre and town' });
        else if (mode === 'volc' && kind() !== 'mixed') scene = TT.geoScene($('tc-box'), TT.geoDrawings2[VOLC[kind()].pic], VOLC[kind()].caps.length, VOLC[kind()].fx(), { label: VOLC[kind()].name });
        else scene = null;
      };
      const draw = t => {
        cur = t;
        const n = steps();
        if (mode === 'risk') { $('tc-cap').textContent = ''; return; }
        if (scene) scene(t);
        else $('tc-box').innerHTML = '<p>In between: real volcanoes vary.</p>';
        if (mode === 'quake') $('tc-cap').textContent = t === 0 ? 'Press Play or Step to start.' : QUAKE.caps[Math.min(n - 1, Math.ceil(t * n - 1e-9) - 1)];
        if (mode === 'volc') $('tc-cap').textContent = kind() === 'mixed' ? 'In between: real volcanoes vary.' : (t === 0 ? 'Press Play or Step to start.' : VOLC[kind()].caps[Math.min(n - 1, Math.ceil(t * n - 1e-9) - 1)]);
      };
      const show = () => {
        ['tc-volc', 'tc-quake', 'tc-risk'].forEach(id => $(id).hidden = true);
        $({ volc: 'tc-volc', quake: 'tc-quake', risk: 'tc-risk' }[mode]).hidden = false;
        $('tc-box').hidden = mode === 'risk'; $('tc-cap').hidden = mode === 'risk';
        // Risk has no animation, so its Play, Pause and Step are hidden.
        ['tc-play', 'tc-pause', 'tc-step'].forEach(id => $(id).style.display = mode === 'risk' ? 'none' : '');
      };
      const player = TT.geoPlayer(el, 'tc', () => steps(), draw, 9000);
      el.querySelectorAll('[data-m]').forEach(x => x.onclick = () => {
        mode = x.dataset.m;
        el.querySelectorAll('[data-m]').forEach(y => y.setAttribute('aria-pressed', String(y === x)));
        show(); build(); player.reset(); texts();
      });
      $('tc-magma').onchange = e => { magma = e.target.value; build(); player.reset(); };
      $('tc-gas').onchange = e => { gas = e.target.value; build(); player.reset(); };
      $('tc-mag1').onchange = texts; $('tc-mag2').onchange = texts;
      el.querySelectorAll('[data-p]').forEach(s => s.onchange = () => { lvl[s.dataset.p] = +s.value; texts(); });
      el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => {
        const c = CARDS[+b.dataset.c];
        note = lvl[c.part] > 1 ? `${c.name}: ${c.part} goes down, because ${c.why}.` : 'This is already low.';
        if (lvl[c.part] > 1) { lvl[c.part]--; el.querySelectorAll('[data-p]').forEach(s => s.value = String(lvl[s.dataset.p])); }
        texts();
      });
      $('tc-reset').onclick = () => { lvl = { hazard: 3, exposure: 3, vulnerability: 3 }; el.querySelectorAll('[data-p]').forEach(s => s.value = '3'); note = 'Reset to high.'; texts(); };
      show(); build(); texts();
      TT.geoQuiz(el, 'tc', 'tectonics');
    },
  };
})(globalThis.TT = globalThis.TT || {});
