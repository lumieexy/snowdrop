// PCR and gels (Biology, JC1–2): PCR cycles, a 10 000 bp molecule cut and run on a gel, matching a sample, and the blot order.
// Pictures and wording are in tools/jc-kit.js. Nothing is typed, saved or sent.
(TT => {
  TT.tools.pcrgel = {
    name: 'PCR and gels', subject: 'Biology', level: 'JC1–2',
    blurb: 'Run PCR cycles, separate DNA on a gel, cut plasmids and match a sample.',
    mount(el) {
      // Read here, not at load time: the content and helpers load after this file.
      const K = TT.jcKit, U = TT.jcUi;
      let mode = 'pcr', player = null, busy = null, nCyc = 3, sites = [], circ = false, cutTimes = 0, mi = 0;
      el.innerHTML = `<div class="seg" role="group" aria-label="Topic"><button type="button" data-m="pcr" aria-pressed="true">PCR</button><button type="button" data-m="cut" aria-pressed="false">Cut and run</button><button type="button" data-m="match" aria-pressed="false">Who matches?</button><button type="button" data-m="blot" aria-pressed="false">Southern blot order</button></div>
        <div id="pc-sec"></div>
        <div class="panel"><div class="card"><b>Practice</b><p id="pc-q">Press New question.</p><div class="row" id="pc-o"></div><div class="row"><button type="button" class="pri" id="pc-new">New question</button>${TT.levelSel('pc')}</div><p id="pc-r" aria-live="polite"></p></div></div>`;
      const sec = el.querySelector('#pc-sec');
      const $ = id => el.querySelector('#' + id);
      const stopAll = () => { if (player) player.stop(); player = null; if (busy) busy(); busy = null; };
      const fmt = U.fmt;
      const setSay = (node, txt) => { if (node.textContent !== txt) node.textContent = txt; };
      const pcrView = () => {
        sec.innerHTML = `<p class="note">${TT.esc(K.PCR_SAY.mix)}</p>
          <div id="pc-pic" class="jc-pic" role="group" aria-label="PCR picture"></div>
          <div class="row" style="align-items:center"><span>Temperature</span><div id="pc-temp" style="height:14px;border-radius:7px;overflow:hidden;width:200px;max-width:60%"><div id="pc-grad" style="width:200px;height:100%;background:linear-gradient(90deg,#2456c7,#e0a21b,#b3372b)"></div></div><output id="pc-tv"></output></div>
          <p class="note" id="pc-cap" aria-live="polite"></p><p class="note" id="pc-taq" aria-live="polite"></p>
          ${TT.geoControls('pc')}
          <h3>How many copies?</h3>${U.slider('pc-n', 'Cycles', 0, 30, 1, nCyc)}
          <p id="pc-ncap" aria-live="polite"></p><p class="note">${TT.esc(K.PCR_SAY.copies)} ${TT.esc(K.PCR_SAY.limit)}</p>`;
        const showCopies = () => { $('pc-ncap').textContent = `After ${nCyc} cycle${nCyc === 1 ? '' : 's'}: ${fmt(K.copies(nCyc))} copies from one molecule.`; };
        const draw = t => {
          const st = Math.min(2, Math.floor(t * 3)), u = Math.min(1, t * 3 - st), P = K.PCR[st];
          $('pc-pic').innerHTML = K.pcr(st, u);
          $('pc-tv').textContent = `${P.temp} °C`;
          $('pc-temp').style.width = Math.round(200 * P.temp / 100) + 'px';
          setSay($('pc-cap'), `${P.name}, ${P.about}. ${P.say}`);
          setSay($('pc-taq'), st === 0 ? K.PCR_SAY.taq : '');
        };
        player = TT.geoPlayer(el, 'pc', 3, draw, 9000);
        showCopies();
        U.bind(el, 'pc-n', v => { nCyc = v; showCopies(); }, v => String(v));
      };
      const cutView = () => {
        sec.innerHTML = `<div class="seg" role="group" aria-label="Shape"><button type="button" data-sh="linear" aria-pressed="${!circ}">Linear</button><button type="button" data-sh="circular" aria-pressed="${circ}">Circular</button></div>
          <div class="seg" role="group" aria-label="Cutting sites">${K.SITES.map(b => `<button type="button" data-site="${b}" aria-pressed="${sites.includes(b)}">Site at ${fmt(b)} bp</button>`).join('')}</div>
          <div id="pc-diag" class="jc-pic" role="group" aria-label="The 10 000 base pair molecule"></div>
          <p><b>How many fragments will you get?</b></p>
          <div class="row"><label for="pc-frag">Fragments</label><input id="pc-frag" inputmode="numeric" maxlength="3" autocomplete="off" style="width:5em"><button type="button" class="pri" id="pc-run">Run the gel</button></div>
          <p class="note" id="pc-cres" aria-live="polite"></p><div id="pc-gel" class="jc-pic" role="group" aria-label="Gel"></div><p class="note" id="pc-sizes" aria-live="polite"></p>`;
        const resetGel = () => { if (busy) busy(); busy = null; $('pc-cres').textContent = ''; $('pc-gel').innerHTML = ''; $('pc-sizes').textContent = ''; };
        const diag = () => {
          const L = 400, X = b => 60 + (b / 10000) * L, cx = 260, cy = 150, r = 90;
          let s;
          if (circ) {
            s = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#1d2330" stroke-width="4"/>` + sites.map(b => { const a = b / 10000 * 2 * Math.PI - Math.PI / 2; return `<line x1="${cx + (r - 14) * Math.cos(a)}" y1="${cy + (r - 14) * Math.sin(a)}" x2="${cx + (r + 14) * Math.cos(a)}" y2="${cy + (r + 14) * Math.sin(a)}" stroke="#b3372b" stroke-width="4"/><text x="${cx + (r + 26) * Math.cos(a)}" y="${cy + (r + 26) * Math.sin(a) + 4}" text-anchor="middle" font-size="13">${fmt(b)}</text>`; }).join('');
          } else {
            s = `<line x1="60" y1="150" x2="460" y2="150" stroke="#1d2330" stroke-width="4"/>` + sites.map(b => `<line x1="${X(b)}" y1="132" x2="${X(b)}" y2="168" stroke="#b3372b" stroke-width="4"/><text x="${X(b)}" y="122" text-anchor="middle" font-size="13">${fmt(b)}</text>`).join('');
          }
          $('pc-diag').innerHTML = `<svg viewBox="0 0 520 310" role="img" aria-label="${circ ? 'Circular' : 'Linear'} molecule of 10 000 base pairs with ${sites.length} cutting site${sites.length === 1 ? '' : 's'}" width="100%" style="max-width:520px;height:auto">${s}<text x="260" y="298" text-anchor="middle" font-size="14" font-weight="700">10 000 bp, ${circ ? 'circular' : 'linear'}, ${sites.length} site${sites.length === 1 ? '' : 's'}</text></svg>`;
        };
        diag();
        sec.querySelectorAll('[data-sh]').forEach(x => x.onclick = () => { circ = x.dataset.sh === 'circular'; sec.querySelectorAll('[data-sh]').forEach(y => y.setAttribute('aria-pressed', String(y === x))); resetGel(); diag(); });
        sec.querySelectorAll('[data-site]').forEach(x => x.onclick = () => { const b = +x.dataset.site; sites = sites.includes(b) ? sites.filter(v => v !== b) : [...sites, b]; x.setAttribute('aria-pressed', String(sites.includes(b))); resetGel(); diag(); });
        $('pc-run').onclick = () => {
          if (busy) return;
          if (circ && sites.length === 0) { $('pc-cres').textContent = K.GEL_SAY.uncut; return; }
          if (Number.isNaN(parseInt($('pc-frag').value, 10))) { $('pc-cres').textContent = 'Type how many fragments you expect first.'; return; }
          const sizes = K.cut(sites, circ), n = sites.length, expect = circ ? n : n + 1, typed = parseInt($('pc-frag').value, 10);
          const note = Number.isNaN(typed) ? 'Type how many fragments you expect.' : typed === expect ? `Right. ${K.CUT_SAY[circ ? 'circular' : 'linear']}` : `Not quite: ${expect} fragments. ${K.CUT_SAY[circ ? 'circular' : 'linear']}`;
          $('pc-cres').textContent = note;
          let fin = false;
          const cancel = U.anim(el, 2600, t => { $('pc-gel').innerHTML = K.gel([['DNA', sizes]], t); }, () => {
            fin = true; busy = null;
            $('pc-sizes').textContent = `Fragments: ${sizes.map(v => fmt(v)).join(', ')} bp. Total ${fmt(sizes.reduce((a, b) => a + b, 0))} bp. ${K.CUT_SAY.check}`;
          });
          if (!fin) busy = cancel;
        };
      };
      const matchView = () => {
        const M = K.MATCH[mi];
        sec.innerHTML = `<div class="seg" role="group" aria-label="Case">${K.MATCH.map((_, i) => `<button type="button" data-k="${i}" aria-pressed="${i === mi}">Case ${i + 1}</button>`).join('')}</div>
          <div id="pc-gel" class="jc-pic" role="group" aria-label="Gel with the sample and three people"></div>
          <p><b>Who matches the sample?</b></p>
          <div class="seg" role="group" aria-label="Answer">${[...M.people.map(p => p[0]), 'Nobody'].map(w => `<button type="button" data-w="${w}">${w}</button>`).join('')}</div>
          <p class="note" id="pc-mres" aria-live="polite"></p>`;
        let fin = false;
        const cancel = U.anim(el, 2600, t => { $('pc-gel').innerHTML = K.gel([['sample', M.sample], ...M.people], t); }, () => { fin = true; busy = null; });
        if (!fin) busy = cancel;
        sec.querySelectorAll('[data-k]').forEach(x => x.onclick = () => { mi = +x.dataset.k; setMode('match'); });
        sec.querySelectorAll('[data-w]').forEach(x => x.onclick = () => {
          const want = M.ans < 0 ? 'Nobody' : M.people[M.ans][0];
          $('pc-mres').textContent = (x.dataset.w === want ? 'Right. ' : 'Not quite. ') + M.say + ' ' + K.GEL_SAY.why + ' ' + K.GEL_SAY.size + ' ' + K.GEL_SAY.ladder;
        });
      };
      const blotView = () => {
        sec.innerHTML = `<p>Put the six steps of the Southern blot in order.</p><div id="pc-build"></div><p class="note" id="pc-bres" aria-live="polite"></p>`;
        U.orderCards(el.querySelector('#pc-build'), K.BLOT, K.BLOT.map((_, i) => 'Step ' + (i + 1)), () => { $('pc-bres').textContent = 'All six steps are in order.'; });
      };
      const setMode = m => {
        stopAll();
        mode = m;
        el.querySelectorAll('[data-m]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.m === m)));
        if (m === 'pcr') pcrView(); else if (m === 'cut') cutView(); else if (m === 'match') matchView(); else blotView();
      };
      el.querySelectorAll('[data-m]').forEach(x => x.onclick = () => setMode(x.dataset.m));
      TT.geoQuiz(el, 'pc', 'pcrgel', K);
      setMode('pcr');
    },
  };
})(globalThis.TT = globalThis.TT || {});
