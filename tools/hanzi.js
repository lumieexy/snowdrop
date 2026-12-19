(TT => {
  const L = TT.lang;
  // Only Chinese characters go on the sheet, each once, 12 at most.
  TT.hanziOnly = s => [...new Set(s.match(/[\u3400-\u9fff]/g) || [])].slice(0, 12);
  const cell = (c, o) => `<svg viewBox="0 0 60 60" width="56" style="margin:1px"><rect x="1" y="1" width="58" height="58" fill="none" stroke="#c77"/><path d="M30 1V59M1 30H59" stroke="#c77" stroke-dasharray="3 3" stroke-width=".7"/>${c ? `<text x="30" y="47" font-size="48" text-anchor="middle" font-family="KaiTi,STKaiti,Kaiti SC,serif" fill="#000" opacity="${o}">${c}</text>` : ''}</svg>`;
  TT.hanziSheet = cs => `<h1 lang="zh-Hans">写字练习</h1><p>Name ______________________ &nbsp; Date ______________</p>` + cs.map(c => `<div style="break-inside:avoid;margin-bottom:10px">${cell(c, 1)}${cell(c, .25).repeat(3)}${cell('').repeat(6)}</div>`).join('');

  // ---- Stroke order: Hanzi Writer (MIT) and its stroke data (Arphic PL), copied unchanged by build.py ----
  const VENDOR = 'vendor/hanzi-writer/';
  TT.hanziStroke = {
    dataUrl: ch => VENDOR + 'data/' + encodeURIComponent(ch) + '.json',
    // Easy hints after one miss, medium after two, hard never does (the Hint button still works).
    hintAfter: lv => [1, 2, false][lv - 1],
    outline: lv => lv === 1,
    missing: ch => `There is no stroke data for ${ch} in this tool yet. Check the order in your textbook or ask your teacher.`
  };
  let lib = null;
  const loadLib = () => lib || (lib = new Promise((ok, no) => {
    if (globalThis.HanziWriter) return ok(globalThis.HanziWriter);
    const s = document.createElement('script');
    s.src = VENDOR + 'hanzi-writer.min.js';
    s.onload = () => ok(globalThis.HanziWriter);
    s.onerror = () => { lib = null; no(new Error('stroke library')); };
    document.head.appendChild(s);
  }));
  const counts = {};
  const dataLoader = (ch, ok, bad) => fetch(TT.hanziStroke.dataUrl(ch)).then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
    .then(j => { counts[ch] = j.strokes.length; ok(j); }).catch(bad);

  TT.tools.hanzi = {
    name: 'Character writing', subject: 'Chinese', level: 'P1–Sec 4', levels: true, words: 'hanzi 汉字 写字 田字格 tracing handwriting 华文 practice sheet stroke order 笔顺 g1 g2 g3',
    blurb: 'Trace a Chinese character on a 田字格 grid, or learn its stroke order: watch it, step through it, then practise writing it.',
    mount(el) {
      const { CSS, VOICE, sayIn, onBand } = L.ui;
      el.innerHTML = `${CSS}<div class="lk panel wide"><div class="lk-top">${L.bandSel('hz')}${TT.levelSel('hz')}</div>
        <div class="row" role="group" aria-label="Practice type"><button type="button" id="hz-mw" aria-pressed="true">Write on the grid</button><button type="button" id="hz-mo" aria-pressed="false">Stroke order</button></div>
        <div class="chips" id="hz-chips" lang="zh-Hans"></div>
        <div class="row"><label>Use my own characters<input id="hz-own" lang="zh-Hans" placeholder="朋友"></label><button class="pri" id="hz-new">New words</button><button id="hz-print">Print practice sheet</button></div>
        <div id="hz-write" class="split"><div><canvas class="lk-pad" id="hz-pad" aria-label="Write the character here with a finger, pen or mouse"></canvas><div class="row"><button id="hz-clr">Clear</button><button id="hz-ghost">Show the character</button></div></div>
          <div><p class="big" lang="zh-Hans" id="hz-c"></p><p id="hz-w" class="note"></p><div class="row"><button id="hz-say">Hear it</button></div>${VOICE(true)}</div></div>
        <div id="hz-order" class="split" hidden><div><div id="hz-box" style="width:260px;height:260px;border:1px dashed var(--line);border-radius:12px;background:var(--card)"></div><p id="hz-msg" class="note" role="status"></p></div>
          <div><p class="big" lang="zh-Hans" id="hz-oc"></p><p id="hz-ow" class="note"></p>
            <div class="row"><button id="hz-watch">Watch the strokes</button><button id="hz-step">Next stroke</button><button id="hz-again">Start again</button></div>
            <div class="row"><button class="pri" id="hz-prac">Practise writing it</button><button id="hz-hint">Hint</button><button id="hz-show" hidden>Show steps</button></div>
            <p id="hz-sr" aria-live="polite"></p>
            <p class="note">Stroke data: <a href="vendor/hanzi-writer/LICENSE">Hanzi Writer, MIT licence</a> by chanind · <a href="vendor/hanzi-writer/data/ARPHICPL.TXT">stroke data, Arphic Public License</a>.</p></div></div>
      </div>`;
      const $ = i => el.querySelector('#hz-' + i), pad = L.pad($('pad'));
      let list = [], cur = 0, info = {}, hid, mode = 'write', W = null, step = 0, miss = 0, seq = 0;

      // Colours come from the theme, so the strokes stay visible in dark mode.
      const colour = v => { const p = document.createElement('span'); p.style.color = `var(${v})`; el.appendChild(p); const c = getComputedStyle(p).color; p.remove(); return '#' + (c.match(/\d+/g) || [0, 0, 0]).slice(0, 3).map(n => (+n).toString(16).padStart(2, '0')).join(''); };
      const setOrderBusy = off => ['watch', 'step', 'prac', 'hint'].forEach(k => $(k).disabled = off);
      // Builds the writer for the current character. Strokes start hidden, so Next stroke draws them one at a time.
      // Resolves true once the stroke data has loaded (quiz needs it), false when there is none.
      const build = async () => {
        const ch = list[cur], id = ++seq, lv = TT.level('hz');
        W = null; $('box').innerHTML = ''; step = 0; miss = 0; $('show').hidden = true; $('msg').textContent = ''; $('sr').textContent = ''; setOrderBusy(true);
        let HW; try { HW = await loadLib(); } catch (e) { if (id === seq) $('msg').textContent = 'The stroke library did not load. Check your connection and reload.'; return false; }
        if (id !== seq) return false;
        const ready = new Promise(res => {
          W = HW.create($('box'), ch, { width: 260, height: 260, padding: 14, showOutline: TT.hanziStroke.outline(lv), strokeColor: colour('--ink'), drawingColor: colour('--ink'), outlineColor: colour('--line'), highlightColor: colour('--blue'), strokeAnimationSpeed: 1, delayBetweenStrokes: 250, showHintAfterMisses: TT.hanziStroke.hintAfter(lv),
            charDataLoader: (c, ok, bad) => dataLoader(c, d => { res(true); ok(d); }, e => { res(false); bad(e); }),
            onLoadCharDataError: () => { res(false); if (id === seq) { $('msg').textContent = TT.hanziStroke.missing(ch); setOrderBusy(true); } } });
        });
        return ready.then(good => { if (good && id === seq) { W.hideCharacter(); setOrderBusy(false); } return good; });
      };
      const order = () => { $('oc').textContent = list[cur]; $('ow').textContent = info[list[cur]] || ''; build(); };
      const show = () => {
        const lv = TT.level('hz'); hid = lv === 3 && !!info[list[cur]]; pad.clear(lv === 1 ? list[cur] : '');
        $('c').textContent = hid ? '？' : list[cur]; $('ghost').hidden = !hid; $('w').textContent = hid ? info[list[cur]].split(' ').slice(1).join(' ') + ` (character ${info[list[cur]].split(' ')[0].indexOf(list[cur]) + 1})` : info[list[cur]] || '';
        $('chips').innerHTML = list.map((c, i) => `<button class="chip" data-i="${i}" aria-pressed="${i === cur}">${hid ? i + 1 : c}</button>`).join('');
        if (mode === 'order') order();
      };
      const set = cs => { list = cs; cur = 0; show(); };
      const fresh = () => { info = {}; const ws = TT.shuffle(L.pool(TT.zhWords, 1)).slice(0, 4); ws.forEach(x => [...x.w].forEach(c => { info[c] = `${x.w} ${x.hint}`; })); set(TT.hanziOnly(ws.map(x => x.w).join(''))); };
      const setMode = m => { mode = m; $('write').hidden = m !== 'write'; $('order').hidden = m !== 'order'; $('mw').setAttribute('aria-pressed', m === 'write'); $('mo').setAttribute('aria-pressed', m === 'order'); show(); };
      $('mw').onclick = () => setMode('write'); $('mo').onclick = () => setMode('order');
      $('chips').onclick = e => { if (e.target.dataset.i) { cur = +e.target.dataset.i; show(); } };
      $('clr').onclick = show; $('say').onclick = () => sayIn(el, list[cur], true); $('new').onclick = () => { $('own').value = ''; fresh(); };
      $('ghost').onclick = () => { $('c').textContent = list[cur]; };
      $('own').oninput = e => { const cs = TT.hanziOnly(e.target.value); if (cs.length) { info = {}; set(cs); } };
      $('print').onclick = () => TT.worksheet.printHtml(TT.hanziSheet(list));

      // Stroke-order controls.
      $('watch').onclick = () => { if (W) { step = 0; W.animateCharacter(); } };
      $('step').onclick = () => {
        const total = counts[list[cur]] || 0;
        if (!W || !total) return;
        if (step >= total) { $('sr').textContent = 'All strokes are shown. Start again to see them from the beginning.'; return; }
        W.animateStroke(step++); $('sr').textContent = `Stroke ${step} of ${total}.`;
      };
      $('again').onclick = () => build();
      $('prac').onclick = () => {
        const total = counts[list[cur]] || 0; miss = 0; $('show').hidden = true;
        build().then(good => { if (!good || !W) return; W.quiz({
          onMistake: () => { miss++; $('sr').textContent = 'That stroke is not right. Try again.'; if (miss >= 2) $('show').hidden = false; },
          onCorrectStroke: d => { $('sr').textContent = `Stroke ${d.strokeNum + 1} is correct.`; },
          onComplete: s => { $('show').hidden = true; $('sr').textContent = `Well done. You wrote all ${total} strokes with ${s.totalMistakes} mistake${s.totalMistakes === 1 ? '' : 's'}.`; }
        }); $('sr').textContent = 'Start with the first stroke.'; });
      };
      $('hint').onclick = () => {
        if (!W) return; const lv = TT.level('hz'); const w = W;
        if (TT.hanziStroke.outline(lv)) return; // the outline is already shown on easy
        w.showOutline(); setTimeout(() => w.hideOutline(), 3000); $('sr').textContent = 'The outline shows for 3 seconds.';
      };
      $('show').onclick = () => { if (!W) return; W.cancelQuiz(); W.animateCharacter(); $('sr').textContent = 'Watch the order, then practise again.'; };
      onBand(el, 'hz', fresh); fresh();
    }
  };
  TT.qmakers.hanzi = { make: lv => { const x = TT.pick(L.pool(TT.zhWords, lv)), c = x.w[0]; return lv === 3 ? { q: `看拼音写汉字，再组一个词：${x.py.split(' ')[0]}（${x.en}）的第一个字`, a: `${c}（${x.w}）` } : { q: `写三遍，再组一个词：${c}${lv === 1 ? `（${x.en}）` : ''}`, a: `例如：${x.w}` }; } };
})(globalThis.TT = globalThis.TT || {});
