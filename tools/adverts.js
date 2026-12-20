// Posters and adverts (English, P5 to Sec 4): look closely at a poster, change the reader, and spot a chart trick.
// Content (posters, readers, chart) is in tools/english-kit.js. Nothing is typed, saved or sent.
(TT => {
  const NS = 'http://www.w3.org/2000/svg';
  const POSTER_KEYS = ['beach', 'juice', 'library'], READER_KEYS = ['students', 'parents', 'seniors'];
  TT.tools.adverts = {
    name: 'Posters and adverts', subject: 'English', level: 'P5–Sec 4', blurb: 'Tap a poster to see how words and pictures persuade, change the reader, and spot a chart trick.',
    mount(el) {
      const { POSTERS, READERS, CHART, pictures: PIC } = TT.englishKit;
      let mode = 'look', pk = 'beach', found = new Set(), last = null, picked = {}, svg = null, rk = 'students', xa = null, xb = null, rRaf = 0, ca = 88, cRaf = 0;
      el.innerHTML = `<div class="split"><div>
        <div class="seg" role="group" aria-label="Topic"><button data-m="look" aria-pressed="true">Look closely</button><button data-m="reader" aria-pressed="false">Change the reader</button><button data-m="chart" aria-pressed="false">Chart trick</button></div>
        <div id="av-look">
          <div class="seg" role="group" aria-label="Poster" id="av-posters">${POSTER_KEYS.map(k => `<button data-p="${k}" aria-pressed="${k === 'beach'}">${TT.esc(POSTERS[k].name)}</button>`).join('')}</div>
          <div id="av-box" style="margin-top:8px"></div>
          <p class="note" id="av-words"></p>
          <p id="av-count" aria-live="polite"></p>
          <div class="row" id="av-parts"></div>
          <div class="card" id="av-info" aria-live="polite" style="min-height:3em"></div>
          <p><b>What is it for?</b></p><div class="row" id="av-q1"></div><p id="av-r1" aria-live="polite"></p>
          <p><b>Who is it for?</b></p><div class="row" id="av-q2"></div><p id="av-r2" aria-live="polite"></p>
          <p id="av-why" aria-live="polite"></p>
        </div>
        <div id="av-reader" hidden>
          <div class="seg" role="group" aria-label="Reader" id="av-readers">${READER_KEYS.map(k => `<button data-r="${k}" aria-pressed="${k === 'students'}">${TT.esc(READERS[k].name)}</button>`).join('')}</div>
          <div id="av-rbox" role="img" style="margin-top:8px;position:relative"></div>
          <p id="av-rwhy" aria-live="polite"></p>
          <p class="note">The event is the same. The words change to suit the reader.</p>
        </div>
        <div id="av-chart" hidden>
          <div class="row"><button id="av-88" aria-pressed="true">Axis starts at 88%</button><button id="av-0" aria-pressed="false">Axis starts at 0%</button></div>
          <div id="av-cbox" style="margin-top:8px"></div>
          <p id="av-cap" aria-live="polite"></p>
        </div>
      </div>
      <div class="panel"><div class="card"><b>Challenge</b><p id="vq-q">Press New question.</p><div class="row" id="vq-o"></div><div class="row"><button class="pri" id="vq-new">New question</button>${TT.levelSel('vq')}</div><p id="vq-r" aria-live="polite"></p></div></div></div>`;
      const $ = id => el.querySelector('#' + id);
      const words = s => [...s.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map(m => m[1].trim()).filter(Boolean);
      const markAttr = (box, attr, val) => el.querySelectorAll(`#${box} [${attr}]`).forEach(b => b.setAttribute('aria-pressed', String(b.getAttribute(attr) === String(val))));
      // ---------- Look closely ----------
      // Only the part picked last is outlined (dashed, so not colour alone). Found parts get a tick on their button.
      const syncOutline = () => {
        svg.querySelectorAll('[data-ol]').forEach(n => n.remove());
        const g = last && svg.querySelector(`[data-part="${last}"]`); if (!g) return;
        const b = g.getBBox(), r = document.createElementNS(NS, 'rect');
        r.setAttribute('x', b.x - 6); r.setAttribute('y', b.y - 6); r.setAttribute('width', b.width + 12); r.setAttribute('height', b.height + 12);
        r.setAttribute('fill', 'none'); r.setAttribute('stroke', '#14161f'); r.setAttribute('stroke-width', '3'); r.setAttribute('stroke-dasharray', '8 5');
        r.setAttribute('pointer-events', 'none'); r.setAttribute('data-ol', ''); svg.appendChild(r);
      };
      const renderParts = () => {
        $('av-parts').innerHTML = POSTERS[pk].parts.map(([id, name]) => `<button data-id="${id}">${found.has(id) ? '✓ ' : ''}${TT.esc(name)}</button>`).join('');
      };
      const pick = id => {
        const po = POSTERS[pk], p = po.parts.find(x => x[0] === id); if (!p) return;
        found.add(id); last = id;
        $('av-info').innerHTML = `<b>${TT.esc(p[1])}</b><br>${TT.esc(p[2])}`;
        syncOutline(); renderParts();
        $('av-count').textContent = `Found ${found.size} of ${po.parts.length}`;
      };
      const renderQs = () => {
        const po = POSTERS[pk];
        $('av-q1').innerHTML = ['to inform', 'to persuade'].map(v => `<button data-q="purpose" data-v="${v}" aria-pressed="${picked.purpose === v}">${v}</button>`).join('');
        $('av-q2').innerHTML = POSTER_KEYS.map(k => POSTERS[k].reader).map(v => `<button data-q="reader" data-v="${TT.esc(v)}" aria-pressed="${picked.reader === v}">${TT.esc(v)}</button>`).join('');
        // One result under each question; the reason once both are answered.
        const res = (q, right) => picked[q] === undefined ? '' : picked[q] === right ? 'Right.' : `Not quite. The answer is ${right}.`;
        $('av-r1').textContent = res('purpose', po.purpose);
        $('av-r2').textContent = res('reader', po.reader);
        $('av-why').textContent = picked.purpose !== undefined && picked.reader !== undefined ? po.why : '';
      };
      const renderPoster = () => {
        const po = POSTERS[pk], w = words(PIC[pk]);
        TT.geoScene($('av-box'), PIC[pk], 1, [], { label: `${po.name}. Words in the poster: ${w.join('. ')}` });
        svg = $('av-box').querySelector('svg');
        po.parts.forEach(([id]) => { const g = svg.querySelector(`[data-part="${id}"]`); if (g) { g.style.cursor = 'pointer'; g.onclick = () => pick(id); } });
        $('av-words').textContent = `Text in the poster: ${w.join(' · ')}`;
        renderParts();
        $('av-count').textContent = `Found ${found.size} of ${po.parts.length}`;
      };
      const setPoster = k => {
        pk = k; found = new Set(); last = null; picked = {};
        markAttr('av-posters', 'data-p', k);
        $('av-info').textContent = '';
        renderPoster(); renderQs();
      };
      $('av-posters').onclick = e => { const b = e.target.closest('[data-p]'); if (b) setPoster(b.dataset.p); };
      $('av-parts').onclick = e => { const b = e.target.closest('[data-id]'); if (b) pick(b.dataset.id); };
      $('av-q1').onclick = e => { const b = e.target.closest('[data-q]'); if (b) { picked.purpose = b.dataset.v; renderQs(); } };
      $('av-q2').onclick = e => { const b = e.target.closest('[data-q]'); if (b) { picked.reader = b.dataset.v; renderQs(); } };
      // ---------- Change the reader ----------
      // One picture stays in the flow (it sets the height). The new one is laid on top and fades in over about 0.8 s:
      // headline, line, picture and action cross-fade; the details stay still.
      const layer = (key, pos) => PIC['music_' + key].replace(/<g id="([^"]+)"/g, '<g data-part="$1"')
        .replace('<svg ', `<svg aria-hidden="true" style="${pos};width:100%;height:auto;display:block;border:2px solid var(--line);border-radius:16px" `);
      const readerLabel = key => `${READERS[key].name}: ${READERS[key].head} Words in the picture: ${words(PIC['music_' + key]).join('. ')}`;
      const setStatic = key => {
        const box = $('av-rbox');
        box.innerHTML = layer(key, 'position:relative');
        box.setAttribute('aria-label', readerLabel(key));
        xa = xb = null;
      };
      const crossDraw = t => {
        if (!xa || !xb) return;
        for (const g of ['headline', 'line', 'picture', 'action']) {
          const A = xa.querySelector(`[data-part="${g}"]`), B = xb.querySelector(`[data-part="${g}"]`);
          if (A) A.setAttribute('opacity', (1 - t).toFixed(3));
          if (B) B.setAttribute('opacity', t.toFixed(3));
        }
        xb.querySelector('rect').setAttribute('fill-opacity', t.toFixed(3));
      };
      const stopReader = () => { cancelAnimationFrame(rRaf); rRaf = 0; };
      const switchReader = r => {
        if (r === rk) return;
        stopReader();
        if (xa && xb) setStatic(rk); // finish a fade that is still running
        const old = rk; rk = r;
        markAttr('av-readers', 'data-r', r);
        $('av-rwhy').textContent = READERS[r].why;
        const box = $('av-rbox');
        box.innerHTML = layer(old, 'position:relative') + layer(rk, 'position:absolute;left:0;top:0');
        box.setAttribute('aria-label', readerLabel(rk));
        const svgs = box.querySelectorAll('svg');
        xa = svgs[0]; xb = svgs[1];
        xa.querySelector('[data-part="details"]').style.display = 'none';
        xb.querySelector('rect').setAttribute('fill-opacity', '0');
        if (TT.geoStill()) { crossDraw(1); setStatic(rk); return; }
        const start = performance.now();
        const frame = now => {
          if (!el.isConnected) return; // stops when the tool closes
          const t = Math.min(1, (now - start) / 800);
          crossDraw(t);
          if (t < 1) rRaf = requestAnimationFrame(frame); else { rRaf = 0; setStatic(rk); }
        };
        rRaf = requestAnimationFrame(frame);
      };
      $('av-readers').onclick = e => { const b = e.target.closest('[data-r]'); if (b) switchReader(b.dataset.r); };
      // ---------- Chart trick ----------
      // Bar heights are worked out from the axis start on every frame. Each button moves the axis in about 1.5 s;
      // the ticks and caption show only at rest. A tap during a move starts from where the axis is now.
      const chartSvg = (a, ticks) => {
        const y = v => 246 - (v - a) / (100 - a) * 180;
        const tk = ticks ? ticks.map(v => `<text x="110" y="${(y(v) + 5).toFixed(1)}" text-anchor="end" font-size="14" font-weight="700" fill="#14161f">${v}%</text><path d="M114 ${y(v).toFixed(1)}H120" stroke="#14161f" stroke-width="2" fill="none"/>`).join('') : '';
        const bars = CHART.bars.map(([n, v], i) => {
          const yy = y(v), x = 170 + i * 150;
          return `<rect x="${x}" y="${yy.toFixed(1)}" width="90" height="${(246 - yy).toFixed(1)}" fill="${i ? '#8ecbef' : '#ffcc29'}" stroke="#14161f" stroke-width="2"/>`
            + `<text x="${x + 45}" y="${(yy - 8).toFixed(1)}" text-anchor="middle" font-size="16" font-weight="700" fill="#14161f">${v}%</text>`
            + `<text x="${x + 45}" y="270" text-anchor="middle" font-size="16" font-weight="700" fill="#14161f">${TT.esc(n)}</text>`;
        }).join('');
        return `<svg role="img" aria-label="${TT.esc(CHART.title)} chart. Axis starts at ${a.toFixed(0)}%." viewBox="0 0 520 300" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;display:block;border:2px solid var(--line);border-radius:16px;background:#fbfaf6">`
          + `<text x="270" y="32" text-anchor="middle" font-size="18" font-weight="700" fill="#14161f">${TT.esc(CHART.title)}</text>`
          + `<path d="M120 60V246H470" fill="none" stroke="#14161f" stroke-width="2"/>${tk}${bars}</svg>`;
      };
      const stopChart = () => { cancelAnimationFrame(cRaf); cRaf = 0; };
      const atRest = target => {
        ca = target;
        $('av-cbox').innerHTML = chartSvg(target, target === 0 ? [0, 25, 50, 75, 100] : [88, 92, 96, 100]);
        $('av-cap').textContent = target === 0 ? CHART.say.zero : CHART.say.cut;
      };
      const moveAxis = target => {
        stopChart();
        $('av-88').setAttribute('aria-pressed', String(target === 88));
        $('av-0').setAttribute('aria-pressed', String(target === 0));
        $('av-cap').textContent = '';
        if (TT.geoStill()) { atRest(target); return; }
        const from = ca, start = performance.now(), dur = 1500;
        const ease = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
        const frame = now => {
          if (!el.isConnected) return; // stops when the tool closes
          const t = Math.min(1, (now - start) / dur);
          ca = from + (target - from) * ease(t);
          $('av-cbox').innerHTML = chartSvg(ca, null);
          if (t < 1) cRaf = requestAnimationFrame(frame); else { cRaf = 0; atRest(target); }
        };
        cRaf = requestAnimationFrame(frame);
      };
      $('av-88').onclick = () => moveAxis(88);
      $('av-0').onclick = () => moveAxis(0);
      // ---------- Modes ----------
      const setMode = m => {
        stopReader(); stopChart(); mode = m;
        el.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === m)));
        $('av-look').hidden = m !== 'look'; $('av-reader').hidden = m !== 'reader'; $('av-chart').hidden = m !== 'chart';
        if (m === 'look') { found = new Set(); last = null; picked = {}; setPoster('beach'); }
        if (m === 'reader') { rk = 'students'; setStatic('students'); markAttr('av-readers', 'data-r', 'students'); $('av-rwhy').textContent = READERS.students.why; }
        if (m === 'chart') { ca = 88; $('av-88').setAttribute('aria-pressed', 'true'); $('av-0').setAttribute('aria-pressed', 'false'); atRest(88); }
      };
      el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => setMode(b.dataset.m));
      setMode('look');
      TT.geoQuiz(el, 'vq', 'adverts', TT.englishKit);
    },
  };
})(globalThis.TT = globalThis.TT || {});
