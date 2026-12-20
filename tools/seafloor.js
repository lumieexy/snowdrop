// Seafloor evidence (Topic 4.1), added to the plates tool. Called from tools/plates.js; the boundary view is unchanged.
(TT => {
  const G = () => TT.geoFx;
  const CAPS = [
    'Magma rises at the ridge and cools into new basalt.',
    'Iron-rich minerals line up with Earth\'s magnetic field as the rock cools. New rock forms at the ridge and moves outwards: the furthest band formed first.',
    'The plates move apart. Earth\'s field reverses from time to time, so the next rock is striped the other way.',
    'The oldest rock is furthest from the ridge, with the thickest sediment.',
  ];
  // Speed rule: distance in km ÷ time in million years ÷ 10 = cm a year (40 km in 2 million years = 2 cm a year).
  const speed = (km, myr) => km / myr / 10;
  const EVID = [
    'Youngest rock is at the ridge; older rock is further away.',
    'The same stripe pattern appears on both sides of the ridge.',
    'Sediment is thin at the ridge and thicker further away, because the rock there is older.',
    'Old oceanic crust is destroyed at trenches, so oceanic crust is younger than most continental crust.',
  ];
  // Stage 0: magma rises. Stage 1: the bands form at the ridge in turn, furthest first, and move outwards.
  // Stage 2: the plates move apart. Stage 3: the labels and sediment appear.
  const FX = [
    { stage: 0, fn: G().drift('ridge', 0, 40) },
    { stage: 1, fn: G().growFrom('band4', 'ridge', 0, 0.25) },
    { stage: 1, fn: G().growFrom('band3', 'ridge', 0.25, 0.5) },
    { stage: 1, fn: G().growFrom('band2', 'ridge', 0.5, 0.75) },
    { stage: 1, fn: G().growFrom('band1', 'ridge', 0.75, 1) },
    { stage: 2, fn: G().drift('spread', 0, 0) },
    { stage: 3, fn: G().drift('age', 0, 0) },
    { stage: 3, fn: G().drift('sediment', 0, 0) },
  ];
  TT.seafloor = {
    CAPS, EVID, FX, speed,
    attach(el) {
      const top = document.createElement('div');
      top.innerHTML = `<div class="seg" role="group" aria-label="Plates view"><button data-top="b" aria-pressed="true">Plate boundaries</button><button data-top="s" aria-pressed="false">Seafloor evidence</button></div>
        <div id="sf-sea" hidden><div id="sf-box" aria-label="Seafloor evidence picture"></div>${TT.geoControls('sf')}<p id="sf-cap" aria-live="polite"></p>
          <div class="panel"><div class="card"><b>Evidence</b><ul>${EVID.map(x => `<li>${TT.esc(x)}</li>`).join('')}</ul></div>
          <div class="card"><b>Challenge</b><p id="sf-q">Press New question.</p><div class="row" id="sf-o"></div><div class="row"><button class="pri" id="sf-new">New question</button>${TT.levelSel('sf')}</div><p id="sf-r" aria-live="polite"></p></div></div></div>`;
      el.prepend(top);
      const $ = id => el.querySelector('#' + id);
      const split = el.querySelector('.split');
      const scene = TT.geoScene($('sf-box'), TT.geoDrawings2.seafloor, CAPS.length, FX, { label: 'Seafloor spreading: stripes either side of a ridge' });
      const draw = t => { scene(t); $('sf-cap').textContent = t === 0 ? 'Press Play or Step to start.' : CAPS[Math.min(CAPS.length - 1, Math.ceil(t * CAPS.length - 1e-9) - 1)]; };
      const player = TT.geoPlayer(el, 'sf', CAPS.length, draw, 9000);
      el.querySelectorAll('[data-top]').forEach(x => x.onclick = () => {
        const sea = x.dataset.top === 's';
        el.querySelectorAll('[data-top]').forEach(y => y.setAttribute('aria-pressed', String(y === x)));
        if (split) split.hidden = sea; $('sf-sea').hidden = !sea;
        if (sea) player.reset();
      });
      TT.geoQuiz(el, 'sf', 'seafloor');
    },
  };
})(globalThis.TT = globalThis.TT || {});
