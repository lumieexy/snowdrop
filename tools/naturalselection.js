// Natural selection (Biology, JC1–2): an antibiotic on bacteria, a full exam answer built from cards, and sickle cell.
// Pictures and wording are in tools/jc-kit.js. Nothing is typed, saved or sent.
(TT => {
  TT.tools.naturalselection = {
    name: 'Natural selection', subject: 'Biology', level: 'JC1–2',
    blurb: 'Use an antibiotic on bacteria, build a full exam answer and see why harmful alleles stay.',
    mount(el) {
      // Read here, not at load time: the content and helpers load after this file.
      const K = TT.jcKit, U = TT.jcUi;
      let mode = 'ab', R = 4, drug = true, hist = [4 / 40], busy = null, cs = 0, q0 = 0.05, ml = true, skp = null, sel = null;
      el.innerHTML = `<div class="seg" role="group" aria-label="Topic"><button type="button" data-m="ab" aria-pressed="true">Use the antibiotic</button><button type="button" data-m="build" aria-pressed="false">Build the answer</button><button type="button" data-m="sk" aria-pressed="false">Why harmful alleles stay</button></div>
        <div id="ns-sec"></div>
        <div class="panel"><div class="card"><b>Practice</b><p id="ns-q">Press New question.</p><div class="row" id="ns-o"></div><div class="row"><button type="button" class="pri" id="ns-new">New question</button>${TT.levelSel('ns')}</div><p id="ns-r" aria-live="polite"></p></div></div>`;
      const sec = el.querySelector('#ns-sec');
      const $ = id => el.querySelector('#' + id);
      const stopAll = () => { if (busy) busy(); busy = null; if (skp) skp.stop(); skp = null; };
      const sayFor = () => {
        if (R === 0) return K.SEL_SAY.none;
        if (!drug) return K.SEL_SAY.off;
        return [K.SEL_SAY.drug, K.SEL_SAY.next, K.SEL_SAY.who].join(' ');
      };
      const graph = () => {
        const N = Math.min(10, hist.length - 1), g0 = hist.length - 1 - N, X = i => 50 + i * 40, Y = f => 200 - f * 160;
        const pts = hist.slice(-(N + 1)).map((f, i) => [X(i), Y(f)]);
        const dots = pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#1d2330"/>`).join('');
        return `<svg viewBox="0 0 520 230" role="img" aria-label="Frequency of resistant bacteria, generations ${g0} to ${g0 + N}" width="100%" style="max-width:520px;height:auto">` +
          `<line x1="50" y1="200" x2="500" y2="200" stroke="#1d2330" stroke-width="2"/><line x1="50" y1="40" x2="50" y2="200" stroke="#1d2330" stroke-width="2"/>` +
          [0, .5, 1].map(f => `<text x="44" y="${Y(f) + 5}" text-anchor="end" font-size="13">${f}</text>`).join('') +
          `<text x="280" y="226" text-anchor="middle" font-size="13">generations ${g0} to ${g0 + N}</text>` +
          `<polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="#6b3fa0" stroke-width="3"/>${dots}` +
          `<text x="60" y="30" font-size="13">frequency of the resistance allele</text></svg>`;
      };
      const abView = () => {
        sec.innerHTML = `<div class="seg" role="group" aria-label="Start with">${[0, 1, 4, 10].map(n => `<button type="button" data-s="${n}" aria-pressed="${n === R0()}">${n} resistant</button>`).join('')}</div>
          <div class="seg" role="group" aria-label="Antibiotic"><button type="button" data-dr="1" aria-pressed="${drug}">Antibiotic on</button><button type="button" data-dr="0" aria-pressed="${!drug}">Antibiotic off</button></div>
          <p><b>Did the antibiotic make them resistant?</b></p><div class="row" role="group" aria-label="Answer"><button type="button" data-yn="yes">Yes</button><button type="button" data-yn="no">No</button></div>
          <p class="note" id="ns-ar" aria-live="polite"></p>
          <div id="ns-pic" class="jc-pic" role="group" aria-label="Bacteria picture"></div>
          <div class="row"><button type="button" class="pri" id="ns-next">Next generation</button></div>
          <p class="note" id="ns-say" aria-live="polite">${TT.esc(sayFor())}</p>
          <div id="ns-graph" class="jc-pic" role="group" aria-label="Frequency graph"></div>`;
        const show = (stage = 0) => { $('ns-pic').innerHTML = K.bacteria(R, drug, stage); $('ns-graph').innerHTML = graph(); $('ns-say').textContent = sayFor(); };
        show(0);
        sec.querySelectorAll('[data-s]').forEach(x => x.onclick = () => { if (busy) return; R = +x.dataset.s; hist = [R / 40]; sec.querySelectorAll('[data-s]').forEach(y => y.setAttribute('aria-pressed', String(y === x))); show(0); });
        sec.querySelectorAll('[data-dr]').forEach(x => x.onclick = () => { if (busy) return; drug = x.dataset.dr === '1'; hist = [R / 40]; sec.querySelectorAll('[data-dr]').forEach(y => y.setAttribute('aria-pressed', String(y === x))); show(0); });
        sec.querySelectorAll('[data-yn]').forEach(x => x.onclick = () => { $('ns-ar').textContent = x.dataset.yn === 'no' ? 'Right. ' + K.SEL_SAY.start : 'Not quite. ' + K.SEL_SAY.start; });
        $('ns-next').onclick = () => {
          if (busy) return;
          const stages = drug ? [0, 1, 2] : [0, 2];
          let fin = false;
          const cancel = U.anim(el, 3200, t => { const i = Math.min(stages.length - 1, Math.floor(t * stages.length)); $('ns-pic').innerHTML = K.bacteria(R, drug, stages[i]); }, () => {
            fin = true; R = K.round(R, drug).next; hist.push(R / 40); busy = null; show(0);
          });
          if (!fin) busy = cancel; // reduced motion finishes at once, before cancel exists
        };
      };
      const R0 = () => R;
      const buildView = () => {
        sec.innerHTML = `<p>Build a full exam answer. Put the six sentences in order.</p>
          <div class="seg" role="group" aria-label="Case">${K.CASES.map((c, i) => `<button type="button" data-c="${i}" aria-pressed="${i === cs}">${TT.esc(c.name)}</button>`).join('')}</div>
          <div id="ns-build"></div><p class="note" id="ns-full" aria-live="polite"></p>`;
        const start = () => {
          $('ns-full').textContent = '';
          U.orderCards($('ns-build'), K.CASES[cs].steps, K.CHAIN, () => { $('ns-full').textContent = 'Full answer: ' + K.CASES[cs].steps.join(' '); });
        };
        start();
        sec.querySelectorAll('[data-c]').forEach(x => x.onclick = () => { cs = +x.dataset.c; sec.querySelectorAll('[data-c]').forEach(y => y.setAttribute('aria-pressed', String(y === x))); start(); });
      };
      const skView = () => {
        sec.innerHTML = `<table class="mx"><tr><th>Genotype</th><th>Sickle cell anaemia</th><th>Malaria</th></tr>${K.SICKLE.rows.map(r => `<tr>${r.map(c => `<td>${TT.esc(c)}</td>`).join('')}</tr>`).join('')}</table>
          <div class="seg" role="group" aria-label="Malaria"><button type="button" data-ml="1" aria-pressed="${ml}">Malaria is common</button><button type="button" data-ml="0" aria-pressed="${!ml}">No malaria</button></div>
          <div class="seg" role="group" aria-label="Start frequency"><button type="button" data-q="0.05" aria-pressed="${q0 === 0.05}">Start at 0.05</button><button type="button" data-q="0.2" aria-pressed="${q0 === 0.2}">Start at 0.20</button></div>
          <div id="ns-pic" class="jc-pic" role="group" aria-label="Sickle cell allele picture"></div>
          ${TT.geoControls('ns')}<p class="note" id="ns-skn" aria-live="polite"></p>`;
        const draw = t => { const g = Math.round(t * 40); $('ns-pic').innerHTML = K.sicklePic(q0, ml, g); const say = ml ? K.SICKLE.on : K.SICKLE.off; if ($('ns-skn').textContent !== say) $('ns-skn').textContent = say; };
        skp = TT.geoPlayer(el, 'ns', 40, draw, 8000);
        sec.querySelectorAll('[data-ml]').forEach(x => x.onclick = () => { ml = x.dataset.ml === '1'; sec.querySelectorAll('[data-ml]').forEach(y => y.setAttribute('aria-pressed', String(y === x))); skp.reset(); });
        sec.querySelectorAll('[data-q]').forEach(x => x.onclick = () => { q0 = +x.dataset.q; sec.querySelectorAll('[data-q]').forEach(y => y.setAttribute('aria-pressed', String(y === x))); skp.reset(); });
      };
      const setMode = m => {
        stopAll();
        mode = m;
        el.querySelectorAll('[data-m]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.m === m)));
        if (m === 'ab') abView(); else if (m === 'build') buildView(); else skView();
      };
      el.querySelectorAll('[data-m]').forEach(x => x.onclick = () => setMode(x.dataset.m));
      TT.geoQuiz(el, 'ns', 'naturalselection', K);
      setMode('ab');
    },
  };
})(globalThis.TT = globalThis.TT || {});
