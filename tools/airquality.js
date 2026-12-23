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
  // Pond and algae. Simple model: percentages over 20 days. Fertiliser None keeps every line level.
  const POND_FERT = { None: { k: 0, t0: 1 }, Some: { k: 10, t0: 0.45 }, 'A lot': { k: 13, t0: 0.25 } };
  TT.pondAt = (fert, d) => {
    const F = POND_FERT[fert], t = d / 20;
    const algae = 10 + 80 / (1 + Math.exp(-F.k * (t - F.t0))) * (F.k ? 1 : 0);
    const light = 100 - 0.9 * algae;
    const plants = Math.max(0, Math.min(100, (light - 20) * 2));
    const bact = 10 + 0.8 * (100 - plants);
    const o2 = Math.max(0, 90 - 0.8 * (bact - 10));
    const fish = Math.max(0, Math.min(100, (o2 - 20) * 2));
    const r = x => Math.round(x * 10) / 10;
    return { algae: r(algae), light: r(light), plants: r(plants), bact: r(bact), o2: r(o2), fish: r(fish) };
  };
  const POND_HTML = `
    <div class="split"><div>
      ${TT.slide('aq-pd-d', 'Day', 0, 20, 1, 0)}
      <label for="aq-pd-f">Fertiliser washed in</label>
      <select id="aq-pd-f"><option value="None">None</option><option value="Some" selected>Some</option><option value="A lot">A lot</option></select>
    </div><div>
      <svg id="aq-pd-pond" viewBox="0 0 320 200" role="img" aria-label="Pond picture" style="width:100%;max-width:340px"></svg>
      <svg id="aq-pd-graph" viewBox="0 0 320 232" role="img" aria-label="Graph of algae, water plants, bacteria, oxygen and fish" style="width:100%;max-width:340px;margin-top:8px"></svg>
      <ul class="facts" id="aq-pd-facts"></ul>
      <p class="note">Simple model. Lines show percentages: algae cover, light below, water plants, bacteria, oxygen and fish. Lines with the same value lie on top of each other, so each has its own dash pattern.</p>
    </div></div>`;
  const pondMount = sec => {
    const $ = id => sec.querySelector('#' + id);
    const LINES = [['algae', 'algae', '#3c9d2d'], ['plants', 'water plants', '#7bc043'], ['bact', 'bacteria', '#8b5e3c'], ['o2', 'oxygen', '#3653d4'], ['fish', 'fish', '#d6336c']];
    const draw = () => {
      const d = +$('aq-pd-d').value, f = $('aq-pd-f').value, P = TT.pondAt(f, d);
      TT.setOut(sec, 'aq-pd-d', 'day ' + d);
      $('aq-pd-pond').innerHTML = `<rect x="20" y="20" width="280" height="160" rx="14" fill="#c9a86a" stroke="#14161f" stroke-width="3"/>
        <rect x="30" y="30" width="260" height="${(P.algae / 100 * 140).toFixed(1)}" fill="#3c9d2d" opacity=".85"/>
        <rect x="30" y="30" width="260" height="140" fill="#9ad0ec" opacity=".35"/>
        ${Array.from({ length: Math.round(P.plants / 100 * 6) }, (_, i) => `<path d="M${60 + i * 42} 170 q 8 -22 0 -34 M${60 + i * 42} 170 q -8 -22 0 -34" stroke="#2f7d32" stroke-width="4" fill="none"/>`).join('')}
        ${Array.from({ length: Math.round(P.fish / 100 * 5) }, (_, i) => `<ellipse cx="${80 + i * 45}" cy="${100 + (i % 2) * 20}" rx="14" ry="8" fill="#d6336c"/>`).join('')}
        ${Array.from({ length: Math.round(P.o2 / 20) }, (_, i) => `<circle cx="${250 - i * 14}" cy="${150 - (i % 3) * 14}" r="3" fill="#fff" stroke="#3653d4"/>`).join('')}
        <text x="160" y="196" text-anchor="middle" font-size="13" font-weight="700">algae cover ${P.algae}% · light below ${P.light}%</text>`;
      const pts = (key) => { const out = []; for (let x = 0; x <= 20; x++) out.push(`${(30 + x / 20 * 270).toFixed(1)},${(170 - TT.pondAt(f, x)[key] / 100 * 150).toFixed(1)}`); return out.join(' '); };
      $('aq-pd-graph').innerHTML = `<line x1="30" y1="170" x2="300" y2="170" stroke="#14161f"/><line x1="30" y1="20" x2="30" y2="170" stroke="#14161f"/>
        ${LINES.map(([k, , col]) => `<polyline points="${pts(k)}" fill="none" stroke="${col}" stroke-width="3" stroke-dasharray="${({ algae: '', plants: '9 4', bact: '3 3', o2: '12 3 3 3', fish: '2 4' })[k]}"/>`).join('')}
        <line x1="${(30 + d / 20 * 270).toFixed(1)}" y1="20" x2="${(30 + d / 20 * 270).toFixed(1)}" y2="170" stroke="#14161f" stroke-dasharray="4 4"/>
        ${LINES.map(([k, name, col], i) => `<text x="${[34, 110, 34, 120, 200][i]}" y="${i >= 2 ? 208 : 190}" font-size="11" font-weight="700" fill="${col}">${name}</text>`).join('')}`;
      const done = f === 'None' ? [] : [
        P.algae >= 50 ? 'Algae have grown and cover the top.' : 'Algae are growing and cover more of the top.',
        P.light < 40 ? 'Light below the surface falls.' : null,
        P.plants < 50 ? 'Water plants are dying.' : null,
        P.bact >= 40 ? 'Bacteria feed on the dead matter, grow and use oxygen.' : null,
        P.o2 < 60 ? 'Oxygen falls.' : null,
        P.fish < 50 ? 'Fish are dying.' : null
      ].filter(Boolean);
      $('aq-pd-facts').innerHTML = [
        `Day <span data-num>${d}</span>: algae <span data-num><b>${P.algae}%</b></span>, light below <span data-num><b>${P.light}%</b></span>, water plants <span data-num>${P.plants}%</span>`,
        `Bacteria <span data-num>${P.bact}%</span>, oxygen <span data-num>${P.o2}%</span>, fish <span data-num>${P.fish}%</span>`,
        f === 'None' ? 'No fertiliser: every line stays level.' : (done.length ? done.join(' ') : 'Nothing has changed much yet.')
      ].map(x => `<li>${x}</li>`).join('');
    };
    sec.addEventListener('input', draw); sec.addEventListener('change', draw);
    draw();
  };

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
      TT.parts(el, [{ key: 'old', label: 'Air quality' }, { key: 'pd', label: 'Pond and algae', html: POND_HTML, mount: pondMount }]);
    },
  };
})(globalThis.TT = globalThis.TT || {});
