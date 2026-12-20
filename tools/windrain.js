// Wind and rain (Topic 3.1). Pictures are the approved drawings in geo-drawings-2.js.
(TT => {
  const G = () => TT.geoFx;
  // Wind speed: -1 slower, 0 normal, 1 faster. The arrow moves at that pace and its stroke gets thicker or thinner to match.
  const FACTOR = { '-1': 0.6, '0': 1, '1': 1.6 };
  // Speed 1 = normal. The wind arrow reaches rest earlier or later in its stage; it always ends at rest.
  const pace = (part, dx, dy, speed) => (svg, p) => { const q = Math.pow(TT.geoFx.win(p), 1 / speed), el = svg.querySelector(`[data-part="${part}"]`); el.setAttribute('transform', `translate(${(dx * (1 - q)).toFixed(1)} ${(dy * (1 - q)).toFixed(1)})`); el.setAttribute('opacity', q.toFixed(3)); };
  const fadeAll = (parts, stage) => parts.map(p => ({ stage, fn: G().fade(p) }));
  const MODES = [
    { id: 'sea', name: 'Sea breeze (day)', pic: 'seabreeze', wind: true, caps: [
      'Land heats faster than the sea, so the air over land is warm and lower pressure forms.',
      'Warm air over the land rises.',
      'Air moves from the higher pressure over the sea to the lower pressure over the land.',
      'The air cools and sinks over the sea.'],
      fx: (s) => [...fadeAll(['pressure'], 0), ...fadeAll(['rise'], 1), { stage: 2, fn: pace('wind', 40, 0, s) }, ...fadeAll(['return', 'sink'], 3)] },
    { id: 'land', name: 'Land breeze (night)', pic: 'landbreeze', wind: true, caps: [
      'Land cools faster than the sea, so the air over the sea is warmer.',
      'The warmer air over the sea rises, giving lower pressure there.',
      'Wind blows from the land out to the sea.',
      'Air moves back over the land, cools and sinks.'],
      fx: (s) => [...fadeAll(['pressure'], 0), ...fadeAll(['rise'], 1), { stage: 2, fn: pace('wind', -40, 0, s) }, ...fadeAll(['return', 'sink'], 3)] },
    { id: 'relief', name: 'Relief rain', pic: 'relief', caps: [
      'A moist wind blows towards high land.',
      'The air is forced up and cools.',
      'Water vapour condenses into cloud.',
      'Rain falls on the windward side.',
      'Drier air sinks and warms on the leeward side (rain shadow).'],
      fx: () => [...fadeAll(['s1'], 0), ...fadeAll(['s2'], 1), ...fadeAll(['s3'], 2), { stage: 3, fn: G().drift('s4', 0, 24, 0, 1) }, ...fadeAll(['s5'], 4)] },
    { id: 'conv', name: 'Convectional rain', pic: 'convection', caps: [
      'The sun heats the ground.',
      'The ground heats the air above it.',
      'Warm, moist air rises, cools and condenses into tall cloud.',
      'Heavy rain falls, often in the afternoon.'],
      fx: () => [...fadeAll(['s1'], 0), ...fadeAll(['s2'], 1), { stage: 2, fn: G().drift('s3', 0, 20, 0, 1) }, { stage: 3, fn: G().drift('s4', 0, 24, 0, 1) }] },
    { id: 'mNE', name: 'Monsoon: Northeast (Dec–Mar)', pic: 'monsoonNE', caps: [
      'Asia is cold, so pressure is higher; Australia is warm, so pressure is lower.',
      'Wind blows from Asia. It reaches Singapore from the northeast.',
      'After crossing the equator it bends to the left.'],
      fx: () => [...fadeAll(['pressure'], 0), { stage: 1, fn: G().drift('wind', 40, -40, 0, 1) }, ...fadeAll(['bend', 'bendlabel'], 2)] },
    { id: 'mSW', name: 'Monsoon: Southwest (Jun–Sep)', pic: 'monsoonSW', caps: [
      'Australia is cool, so pressure is higher; Asia is hot, so pressure is lower.',
      'Wind leaves Australia as a southeast wind.',
      'After crossing the equator it bends to the right. It reaches Singapore from the southwest.'],
      fx: () => [...fadeAll(['pressure'], 0), { stage: 1, fn: G().drift('wind', -40, 40, 0, 1) }, ...fadeAll(['bend', 'bendlabel'], 2)] },
  ];
  // Pressure large = faster; rough land = slower. Two of the same give normal.
  const level = () => { const pd = document.getElementById('wr-pd'), sf = document.getElementById('wr-sf'); return (pd && pd.value === 'large' ? 1 : 0) - (sf && sf.value === 'rough' ? 1 : 0); };
  // The wind arrow's stroke gets thicker or thinner with the speed; the originals are kept so normal is the drawing itself.
  const thickWind = (svg, f) => svg.querySelectorAll('[data-part="wind"] [stroke-width]').forEach(e => { if (e.dataset.w0 == null) e.dataset.w0 = e.getAttribute('stroke-width'); e.setAttribute('stroke-width', (e.dataset.w0 * f).toFixed(2)); });
  TT.tools.windrain = {
    name: 'Wind and rain', subject: 'Geography', level: 'Sec 3', blurb: 'Sea and land breezes, relief and convectional rain, and monsoons.',
    mount(el) {
      let m = MODES[0], scene = null, cur = 1;
      const seg = MODES.map((x, i) => `<button data-m="${i}" aria-pressed="${i === 0}">${x.name}</button>`).join('');
      el.innerHTML = `<div class="split"><div><div class="seg" role="group" aria-label="Wind or rain type">${seg}</div>
          <div id="wr-sel"></div><div id="wr-box"></div>${TT.geoControls('wr')}<p id="wr-cap" aria-live="polite"></p>
          <p class="note">Winds are named after where they come FROM. Coriolis force bends winds to the right in the Northern Hemisphere and to the left in the Southern Hemisphere; it changes their direction but does not start them.</p></div>
        <div class="panel"><div class="card"><b>Challenge</b><p id="wr-q">Press New question.</p><div class="row" id="wr-o"></div><div class="row"><button class="pri" id="wr-new">New question</button>${TT.levelSel('wr')}</div><p id="wr-r" aria-live="polite"></p></div></div></div>`;
      const $ = id => el.querySelector('#' + id);
      const N = () => m.caps.length;
      const controls = () => m.wind ? `<label>Pressure difference <select id="wr-pd"><option value="small">small</option><option value="large">large</option></select></label> <label>Surface <select id="wr-sf"><option value="smooth">smooth sea</option><option value="rough">rough land</option></select></label>` : '';
      // Controls are built once per mode, so changing a select keeps its value.
      const setControls = () => { $('wr-sel').innerHTML = controls(); };
      const build = () => {
        const lv = m.wind ? level() : 0;
        scene = TT.geoScene($('wr-box'), TT.geoDrawings2[m.pic], N(), m.fx(FACTOR[String(lv)]), { label: `${m.name} picture` });
      };
      const caption = t => {
        if (t === 0) return 'Press Play or Step to start.';
        const k = Math.min(N() - 1, Math.ceil(t * N() - 1e-9) - 1);
        // Only the wind step of the breezes gets the speed words, and only when the speed is not normal.
        const lv = m.wind ? level() : 0;
        const suffix = m.wind && k === 2 ? (lv > 0 ? ' Larger pressure difference: faster wind.' : lv < 0 ? ' Rough land: more friction, slower wind.' : '') : '';
        return m.caps[k] + suffix;
      };
      const draw = t => {
        cur = t;
        scene(t);
        if (m.wind) thickWind($('wr-box'), FACTOR[String(level())]);
        $('wr-cap').textContent = caption(t);
      };
      setControls(); build();
      const player = TT.geoPlayer(el, 'wr', N, draw, 9000);
      el.querySelectorAll('[data-m]').forEach(x => x.onclick = () => {
        m = MODES[+x.dataset.m];
        el.querySelectorAll('[data-m]').forEach(y => y.setAttribute('aria-pressed', String(y === x)));
        setControls(); build(); player.reset();
      });
      el.addEventListener('change', e => { if (e.target.id === 'wr-pd' || e.target.id === 'wr-sf') { build(); draw(cur); } });
      TT.geoQuiz(el, 'wr', 'windrain');
    },
    _MODES: MODES,
  };
})(globalThis.TT = globalThis.TT || {});
