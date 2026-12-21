// Sustainable town builder (Geography, Sec 2–3): place pieces on a 5 × 4 grid, check the town against nine rules,
// match plans to the problems they fix, and say what nature does for us.
// Pictures and wording are in tools/geo2-kit.js. Nothing is typed, saved or sent.
(TT => {
  const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
  const CSS = `.tb-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;max-width:460px;margin:8px 0}
    .tb-cell{min-height:64px;min-width:0;padding:4px 2px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:11px;line-height:1.2;border:2px solid var(--line);border-radius:10px;background:transparent;color:inherit;overflow-wrap:anywhere}
    .tb-cell svg{width:100%;max-width:40px;height:auto;display:block}
    #vb .tb-cell{background:transparent}
    #vb .tb-cell.tb-forest{background:#bfe6c8}
    .tb-cell.tb-hl{outline:3px dashed currentColor;outline-offset:2px}
    .tb-tray{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}
    .tb-tray button{display:inline-flex;align-items:center;gap:4px}
    .tb-tray svg{width:28px;height:21px;flex:none}
    .tb-out{opacity:.45}
    .tb-opt{display:flex;flex-direction:column;align-items:flex-start;text-align:left}
    .tb-opt small{font-size:12px;opacity:.9}`;
  if (typeof document !== 'undefined' && !document.getElementById('tb-css')) { const st = document.createElement('style'); st.id = 'tb-css'; st.textContent = CSS; document.head.append(st); }
  TT.tools.townbuilder = {
    name: 'Sustainable town builder', subject: 'Geography', level: 'Sec 2–3',
    blurb: 'Plan a town with homes, an MRT station, shops, parks and a factory. Can it work for money, people and nature?',
    mount(el) {
      // Read here, not at load time: the content and helpers load after this file.
      const K = TT.geo2Kit;
      // The town lives here, not in the mode, so it is kept while the student looks at another mode.
      const N = K.COLS * K.ROWS;
      let T = Array(N).fill(null), sel = null, focusIdx = 0, hl = new Set(), judged = null, busy = null, lastTray = null;
      const name = k => K.PIECES.find(p => p[0] === k)[1];
      const counts = () => K.PIECES.map(([k, , n]) => ({ k, left: n - T.filter(v => v === k).length }));
      const left = k => counts().find(c => c.k === k).left;
      el.innerHTML = `<div class="seg" role="group" aria-label="Topic"><button type="button" data-m="build" aria-pressed="true">Build a town</button><button type="button" data-m="fix" aria-pressed="false">Match the plan</button><button type="button" data-m="nature" aria-pressed="false">What nature does for us</button></div>
        <div id="tb-sec"></div>
        <div class="panel"><div class="card"><b>Practice</b><p id="tb-q">Press New question.</p><div class="row" id="tb-o"></div><div class="row"><button type="button" class="pri" id="tb-new">New question</button>${TT.levelSel('tb')}</div><p id="tb-r" aria-live="polite"></p></div></div>`;
      const sec = el.querySelector('#tb-sec');
      const $ = id => el.querySelector('#' + id);
      const stopAll = () => { if (busy) busy(); busy = null; };

      // Any change to the town clears results and outlines.
      const changed = () => { judged = null; hl = new Set(); const r = $('tb-res'); if (r) r.innerHTML = ''; drawTown('grid'); };

      const drawGrid = () => {
        const box = $('tb-grid');
        box.innerHTML = Array.from({ length: N }, (_, i) => {
          const r = Math.floor(i / K.COLS) + 1, c = (i % K.COLS) + 1, p = T[i];
          const forest = p === null && K.FOREST.includes(i);
          const label = p !== null ? `Row ${r}, column ${c}: ${name(p)}` : forest ? `Row ${r}, column ${c}: forest` : `Row ${r}, column ${c}: empty`;
          const txt = p !== null ? name(p) : forest ? 'Forest' : '';
          const pic = p !== null ? K.piece(p) : forest ? K.piece('forest') : '';
          return `<button type="button" class="tb-cell${forest ? ' tb-forest' : ''}${hl.has(i) ? ' tb-hl' : ''}" data-cell="${i}" aria-label="${TT.esc(label)}${hl.has(i) ? ', not met here' : ''}">${pic}<span>${TT.esc(txt)}${hl.has(i) ? '<br><b>here</b>' : ''}</span></button>`;
        }).join('');
        box.querySelectorAll('[data-cell]').forEach(b => b.onclick = () => cellTap(+b.dataset.cell));
      };
      const drawTray = () => {
        // A piece with none left cannot stay selected.
        if (sel && !left(sel)) sel = null;
        $('tb-tray').innerHTML = counts().map(c => {
          const pc = K.PIECES.find(p => p[0] === c.k);
          return `<button type="button" data-piece="${c.k}" aria-pressed="${sel === c.k}" class="${c.left ? '' : 'tb-out'}" ${c.left ? '' : 'disabled'}>${K.piece(c.k)}<span>${TT.esc(pc[1])}: ${c.left} left</span></button>`;
        }).join('');
        el.querySelectorAll('#tb-tray [data-piece]').forEach(b => b.onclick = () => { sel = sel === b.dataset.piece ? null : b.dataset.piece; lastTray = b.dataset.piece; drawTown('tray'); });
        const total = counts().reduce((a, c) => a + c.left, 0);
        $('tb-left').textContent = total ? `${total} piece${total === 1 ? '' : 's'} still to place.` : 'All pieces placed.';
      };
      // Redraw, then put focus back where the student was: 'grid' or 'tray'.
      const drawTown = keep => {
        const inGrid = $('tb-grid') && $('tb-grid').contains(document.activeElement);
        const inTray = $('tb-tray') && $('tb-tray').contains(document.activeElement);
        drawGrid(); drawTray();
        if (keep === 'grid' || inGrid) { const b = $('tb-grid').querySelector(`[data-cell="${focusIdx}"]`); if (b) b.focus({ preventScroll: true }); }
        if (keep === 'tray' || inTray) { const b = lastTray && $('tb-tray').querySelector(`[data-piece="${lastTray}"]`); if (b && !b.disabled) b.focus({ preventScroll: true }); }
      };
      const cellTap = i => {
        focusIdx = i;
        if (T[i] !== null) { T[i] = null; $('tb-msg').textContent = ''; changed(); return; }
        if (!sel) { $('tb-msg').textContent = 'Choose a piece first, then tap a square.'; drawTown('grid'); return; }
        if (!left(sel)) { $('tb-msg').textContent = `No ${name(sel)} left.`; drawTown('grid'); return; }
        T[i] = sel;
        $('tb-msg').textContent = K.FOREST.includes(i) ? K.TOWN_SAY.forest : '';
        changed();
      };
      const move = (i, key) => {
        const r = Math.floor(i / K.COLS), c = i % K.COLS;
        const nr = key === 'ArrowUp' ? r - 1 : key === 'ArrowDown' ? r + 1 : r;
        const nc = key === 'ArrowLeft' ? c - 1 : key === 'ArrowRight' ? c + 1 : c;
        if (nr < 0 || nr >= K.ROWS || nc < 0 || nc >= K.COLS) return i;
        return nr * K.COLS + nc;
      };

      const showResults = () => {
        if (!K.full(T)) { $('tb-res').innerHTML = `<p aria-live="polite">${TT.esc($('tb-left').textContent)} Check when all pieces are placed.</p>`; return; }
        judged = K.judge(T);
        const body = K.PILLARS.map((p, pi) => {
          const rows = judged.checks.map((c, idx) => [c, idx]).filter(([c]) => c.pillar === pi);
          return `<h3>${TT.esc(p)}: ${judged.score[pi]} of 3</h3>` + rows.map(([c, idx]) => `<div class="card" style="margin:6px 0">
            <p><b>${c.pass ? 'Met' : 'Not met'}</b>: ${TT.esc(c.name)}</p><p>${TT.esc(c.say)}</p>
            ${c.pass ? '' : `<button type="button" data-where="${idx}">Show where</button>`}</div>`).join('');
        }).join('');
        const tradeNeeded = !judged.checks.find(c => c.id === 'jobs').pass || !judged.checks.find(c => c.id === 'air').pass;
        const verdict = judged.total === 9 ? K.TOWN_SAY.done : K.TOWN_SAY.nearly + (tradeNeeded ? ' ' + K.TOWN_SAY.trade : '');
        $('tb-res').innerHTML = `<p><b>${judged.total} of 9 checks met.</b> ${TT.esc(verdict)}</p>${body}`;
        el.querySelectorAll('[data-where]').forEach(b => b.onclick = () => {
          const c = judged.checks[+b.dataset.where];
          const same = hl.size === c.cells.length && c.cells.every(x => hl.has(x));
          hl = same ? new Set() : new Set(c.cells);
          drawTown('grid');
          el.querySelectorAll('[data-where]').forEach(x => x.setAttribute('aria-pressed', String(!same && x === b)));
          // Bring the outlined squares into view (no smooth scrolling when reduced motion is on).
          if (!same) $('tb-grid').scrollIntoView({ block: 'nearest', behavior: TT.geoStill() ? 'auto' : 'smooth' });
        });
      };

      const buildView = () => {
        sec.innerHTML = `<p id="tb-start">${TT.esc(K.TOWN_SAY.start)}</p>
          <p class="note">${TT.esc(K.TOWN_SAY.step)}</p>
          <p class="note">${TT.esc(K.TOWN_SAY.forest)}</p>
          <div class="tb-tray" id="tb-tray" role="group" aria-label="Pieces"></div>
          <p class="note" id="tb-left" aria-live="polite"></p>
          <div class="tb-grid" id="tb-grid" role="group" aria-label="Town grid"></div>
          <p class="note" id="tb-msg" aria-live="polite"></p>
          <div class="row"><button type="button" class="pri" id="tb-check">Check my town</button><button type="button" id="tb-again">Start again</button><button type="button" id="tb-ex">Show one good town</button></div>
          <div id="tb-confirm" hidden><p>This will replace your town.</p><div class="row"><button type="button" class="pri" id="tb-show">Show it</button><button type="button" id="tb-keep">Keep mine</button></div></div>
          <div id="tb-res" aria-live="polite"></div>`;
        const grid = $('tb-grid');
        grid.addEventListener('keydown', e => {
          if (!e.key.startsWith('Arrow')) return;
          e.preventDefault();
          focusIdx = move(focusIdx, e.key);
          const b = grid.querySelector(`[data-cell="${focusIdx}"]`);
          if (b) b.focus({ preventScroll: true });
        });
        grid.addEventListener('focusin', e => { const b = e.target.closest('[data-cell]'); if (b) focusIdx = +b.dataset.cell; });
        $('tb-check').onclick = () => { showResults(); };
        $('tb-again').onclick = () => { T = Array(N).fill(null); sel = null; $('tb-msg').textContent = ''; $('tb-confirm').hidden = true; changed(); };
        $('tb-ex').onclick = () => { $('tb-confirm').hidden = false; $('tb-show').focus(); };
        $('tb-show').onclick = () => { T = K.EXAMPLE.slice(); sel = null; $('tb-confirm').hidden = true; $('tb-msg').textContent = K.TOWN_SAY.note; changed(); };
        $('tb-keep').onclick = () => { $('tb-confirm').hidden = true; $('tb-ex').focus(); };
        drawTown(null);
        if (judged) showResults();
      };

      // Match the plan (FIXES, PLANS) and What nature does (NATURE, SERVICES): one item at a time.
      // The feedback is 'Right.' or 'Not quite.'; the reason is shown once, under it.
      const runQuiz = (items, opts, answerOf, reasonOf, title) => {
        const st = { order: shuffle(items.map((_, i) => i)), pos: 0, score: 0, done: false, answered: false, fb: '' };
        const draw = focusTo => {
          const box = sec.querySelector('#tbq-box');
          if (st.done) {
            box.innerHTML = `<p><b>You got ${st.score} of ${items.length}.</b></p><div class="row"><button type="button" class="pri" id="tbq-again">Try again</button></div>`;
            $('tbq-again').onclick = () => { stopAll(); runQuiz(items, opts, answerOf, reasonOf, title); };
            $('tbq-again').focus(); return;
          }
          const it = items[st.order[st.pos]];
          box.innerHTML = `<p class="note">Question ${st.pos + 1} of ${items.length}. Score ${st.score}.</p>
            <p><b>${TT.esc(title(it))}</b></p>
            <div class="tb-tray" role="group" aria-label="Choices">${opts(it).map((o, i) => `<button type="button" class="tb-opt" data-ch="${i}" ${st.answered ? 'disabled' : ''}>${TT.esc(o.label)}${o.say ? `<small>${TT.esc(o.say)}</small>` : ''}</button>`).join('')}</div>
            <p id="tbq-fb" aria-live="polite">${TT.esc(st.fb)}</p>
            ${st.answered ? reasonOf(it) : ''}
            <div class="row"><button type="button" id="tbq-next" ${st.answered ? '' : 'disabled'}>${st.pos + 1 < items.length ? 'Next question' : 'See the score'}</button></div>`;
          box.querySelectorAll('[data-ch]').forEach(x => x.onclick = () => {
            if (st.answered) return;
            st.answered = true;
            const right = +x.dataset.ch === answerOf(it);
            if (right) st.score++;
            st.fb = right ? 'Right.' : 'Not quite.';
            draw('next');
          });
          const nx = $('tbq-next');
          nx.onclick = () => { if (!st.answered) return; st.pos++; st.answered = false; st.fb = ''; if (st.pos >= items.length) st.done = true; draw('first'); };
          const f = focusTo === 'next' ? nx : focusTo === 'first' ? box.querySelector('[data-ch]') : null;
          if (f) f.focus();
        };
        sec.innerHTML = '<div id="tbq-box"></div>';
        draw(null);
      };
      const fixView = () => runQuiz(K.FIXES, () => K.PLANS.map(label => ({ label })), it => it[1], it => `<p><b>So that:</b> ${TT.esc(it[2])}</p>`, it => `Problem: ${it[0]}`);
      const natureView = () => runQuiz(K.NATURE, () => K.SERVICES.map((label, i) => ({ label, say: K.SERVICE_SAY[i] })), it => it[1], it => `<p>${TT.esc(it[2])}</p>`, it => `Which service is this? ${it[0]}`);

      const setMode = m => {
        stopAll();
        el.querySelectorAll('[data-m]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.m === m)));
        if (m === 'build') buildView(); else if (m === 'fix') fixView(); else natureView();
      };
      el.querySelectorAll('[data-m]').forEach(x => x.onclick = () => setMode(x.dataset.m));
      TT.geoQuiz(el, 'tb', 'townbuilder', K);
      setMode('build');
    },
  };
})(globalThis.TT = globalThis.TT || {});
