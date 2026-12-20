// Air quality (Chemistry, Sec 4): sources of pollution, the catalytic converter, and the power station's scrubber.
// Pictures: the approved sources, converter and power-station drawings in kit-drawings.js.
(TT => {
  const G = () => TT.geoFx;
  // Only what the plan gives: gas, how it forms, harm. Where no harm is given, none is shown.
  const SOURCES = [
    { part: 'volcano', name: 'Volcano', gas: 'sulfur dioxide', harm: 'it dissolves in rain to form acid rain, and irritates the lungs.' },
    { part: 'lightning', name: 'Lightning', gas: 'nitrogen monoxide', how: 'The high temperature makes nitrogen and oxygen in the air react.',
      harm: 'it leads to nitrogen dioxide, which forms acid rain.' },
    { part: 'car', name: 'Car engine', gas: 'carbon monoxide and nitrogen monoxide',
      how: 'Carbon monoxide comes from incomplete combustion. Nitrogen monoxide forms in a hot engine and leads to nitrogen dioxide.',
      harm: 'Carbon monoxide stops the blood carrying oxygen. Nitrogen dioxide leads to acid rain.' },
    { part: 'power', name: 'Burning coal', gas: 'sulfur dioxide and carbon dioxide', how: 'Sulfur in the coal burns to form sulfur dioxide.',
      harm: 'sulfur dioxide forms acid rain. Carbon dioxide is a greenhouse gas.' },
    { part: 'cattle', name: 'Cattle', gas: 'methane', how: 'Bacteria in the gut of cattle make it.', harm: 'methane is a greenhouse gas.' },
  ];
  const OZONE = 'Ozone loss lets in more UV. It is a different problem from global warming.';
  const CONV = ['Molecules go in.', 'They react on the hot catalyst.', 'They come out.', 'NO is reduced and CO is oxidised. The converter does not remove carbon dioxide.'];
  const FGD = ['Waste gas goes in.', 'Calcium carbonate reacts with the sulfur dioxide.', 'Calcium sulfite forms.', 'Carbon dioxide leaves.'];
  TT.tools.airquality = {
    name: 'Air quality', subject: 'Chemistry', level: 'Sec 4', blurb: 'Where air pollution comes from, and how a catalytic converter and a power station scrubber reduce it.',
    mount(el) {
      let mode = 'sources', player = null, sel = 0;
      el.innerHTML = `<div class="split"><div>
        <div class="seg" role="group" aria-label="Topic"><button data-m="sources" aria-pressed="true">Sources</button><button data-m="converter" aria-pressed="false">Catalytic converter</button><button data-m="power" aria-pressed="false">Power station</button></div>
        <div id="aq-box"></div>
        <div id="aq-sources"><div class="row">${SOURCES.map((s, i) => `<button data-s="${i}" aria-pressed="${i === 0}">${s.name}</button>`).join('')}</div>
          <div class="card" id="aq-info" aria-live="polite"></div><p class="note">${TT.esc(OZONE)}</p></div>
        <div id="aq-ctl">${TT.geoControls('aq')}</div>
        <p id="aq-cap" aria-live="polite"></p>
      </div>
      <div class="panel"><div class="card"><b>Challenge</b><p id="aq-q">Press New question.</p><div class="row" id="aq-o"></div><div class="row"><button class="pri" id="aq-new">New question</button>${TT.levelSel('aq')}</div><p id="aq-r" aria-live="polite"></p></div></div></div>`;
      const $ = id => el.querySelector('#' + id);
      const box = $('aq-box');
      const info = () => {
        const s = SOURCES[sel];
        $('aq-info').innerHTML = `<b>${TT.esc(s.name)}</b><br>Gas: ${TT.esc(s.gas)}.` + (s.how ? `<br>${TT.esc(s.how)}` : '') + (s.harm ? `<br>Harm: ${TT.esc(s.harm)}` : '');
        el.querySelectorAll('[data-s]').forEach((b, i) => b.setAttribute('aria-pressed', String(i === sel)));
        // Dim the other sources in the picture so the chosen one stands out (opacity only).
        SOURCES.forEach((x, i) => { const g = box.querySelector(`[data-part="${x.part}"]`); if (g) g.setAttribute('opacity', i === sel ? '1' : '0.35'); });
      };
      const steps = () => mode === 'converter' ? CONV.length : mode === 'power' ? FGD.length : 1;
      // Each step puts one part on screen; at the end the picture is the approved drawing.
      const FX = {
        converter: [{ stage: 0, fn: G().drift('in', -40, 0) }, { stage: 1, fn: G().fade('flow') }, { stage: 2, fn: G().drift('out', 40, 0) }, { stage: 3, fn: G().fade('note') }],
        power: [{ stage: 0, fn: G().drift('in', -40, 0) }, { stage: 1, fn: G().fade('spray') }, { stage: 2, fn: G().fade('solid') }, { stage: 3, fn: G().drift('out', 0, -30) }],
      };
      const CAPS = { converter: CONV, power: FGD };
      let scene = null;
      const draw = t => {
        if (mode === 'sources') { $('aq-cap').textContent = ''; return; }
        if (!scene) return;
        scene(t);
        const N = steps(), caps = CAPS[mode];
        $('aq-cap').textContent = t === 0 ? 'Press Play or Step to start.' : caps[Math.min(N - 1, Math.ceil(t * N - 1e-9) - 1)];
      };
      const setMode = m => {
        mode = m;
        el.querySelectorAll('[data-m]').forEach(y => y.setAttribute('aria-pressed', String(y.dataset.m === m)));
        $('aq-sources').hidden = m !== 'sources'; $('aq-ctl').hidden = m === 'sources'; $('aq-cap').textContent = '';
        if (player) player.stop();
        if (m === 'sources') { TT.geoScene(box, TT.kitDrawings.sources, 1, [], { label: 'Pollution sources' }); info(); scene = null; player = null; return; }
        const pic = m === 'converter' ? 'converter' : 'fgd';
        scene = TT.geoScene(box, TT.kitDrawings[pic], steps(), FX[m], { label: m === 'converter' ? 'Catalytic converter' : 'Power station scrubber' });
        player = TT.geoPlayer(el, 'aq', steps, draw, 6000);
      };
      el.querySelectorAll('[data-m]').forEach(x => x.onclick = () => setMode(x.dataset.m));
      el.querySelectorAll('[data-s]').forEach((b, i) => b.onclick = () => { sel = i; info(); });
      setMode('sources');
      TT.geoQuiz(el, 'aq', 'airquality', TT.kitBank);
    },
  };
})(globalThis.TT = globalThis.TT || {});
