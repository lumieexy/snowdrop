(TT => {
  const L = TT.lang;
  // Only Chinese characters go on the sheet, each once, 12 at most.
  TT.hanziOnly = s => [...new Set(s.match(/[\u3400-\u9fff]/g) || [])].slice(0, 12);
  const cell = (c, o) => `<svg viewBox="0 0 60 60" width="56" style="margin:1px"><rect x="1" y="1" width="58" height="58" fill="none" stroke="#c77"/><path d="M30 1V59M1 30H59" stroke="#c77" stroke-dasharray="3 3" stroke-width=".7"/>${c ? `<text x="30" y="47" font-size="48" text-anchor="middle" font-family="KaiTi,STKaiti,Kaiti SC,serif" fill="#000" opacity="${o}">${c}</text>` : ''}</svg>`;
  TT.hanziSheet = cs => `<h1 lang="zh-Hans">写字练习</h1><p>Name ______________________ &nbsp; Date ______________</p>` + cs.map(c => `<div style="break-inside:avoid;margin-bottom:10px">${cell(c, 1)}${cell(c, .25).repeat(3)}${cell('').repeat(6)}</div>`).join('');
  TT.tools.hanzi = {
    name: 'Character writing', subject: 'Chinese', level: 'P1–Sec 4', levels: true, words: 'hanzi 汉字 写字 田字格 tracing handwriting 华文 practice sheet g1 g2 g3',
    blurb: 'Trace any Chinese character on a 田字格 grid, then write it from memory or print a practice sheet.',
    mount(el) {
      const { CSS, VOICE, sayIn, onBand } = L.ui;
      el.innerHTML = `${CSS}<div class="lk panel wide"><div class="lk-top">${L.bandSel('hz')}${TT.levelSel('hz')}</div><div class="split"><div><canvas class="lk-pad" id="hz-pad" aria-label="Write the character here with a finger, pen or mouse"></canvas><div class="row"><button id="hz-clr">Clear</button><button id="hz-ghost">Show the character</button></div></div>
        <div><p class="big" lang="zh-Hans" id="hz-c"></p><p id="hz-w" class="note"></p><div class="chips" id="hz-chips" lang="zh-Hans"></div><div class="row"><button id="hz-say">Hear it</button><button class="pri" id="hz-new">New words</button></div>${VOICE(true)}
        <label>Use my own characters<input id="hz-own" lang="zh-Hans" placeholder="朋友"></label><button id="hz-print">Print practice sheet</button><p class="note">For stroke order, follow your teacher or textbook. This tool does not check strokes.</p></div></div></div>`;
      const $ = i => el.querySelector('#hz-' + i), pad = L.pad($('pad')); let list = [], cur = 0, info = {}, hid;
      // Easy: trace it. Medium: copy it. Hard: write it from the pinyin and meaning, then check.
      const show = () => { const lv = TT.level('hz'); hid = lv === 3 && !!info[list[cur]]; pad.clear(lv === 1 ? list[cur] : ''); $('c').textContent = hid ? '？' : list[cur]; $('ghost').hidden = !hid; $('w').textContent = hid ? info[list[cur]].split(' ').slice(1).join(' ') + ` (character ${info[list[cur]].split(' ')[0].indexOf(list[cur]) + 1})` : info[list[cur]] || ''; $('chips').innerHTML = list.map((c, i) => `<button class="chip" data-i="${i}" aria-pressed="${i === cur}">${hid ? i + 1 : c}</button>`).join(''); };
      const set = cs => { list = cs; cur = 0; show(); };
      const fresh = () => { info = {}; const ws = TT.shuffle(L.pool(TT.zhWords, 1)).slice(0, 4); ws.forEach(x => [...x.w].forEach(c => { info[c] = `${x.w} ${x.hint}`; })); set(TT.hanziOnly(ws.map(x => x.w).join(''))); };
      $('chips').onclick = e => { if (e.target.dataset.i) { cur = +e.target.dataset.i; show(); } };
      $('clr').onclick = show; $('say').onclick = () => sayIn(el, list[cur], true); $('new').onclick = () => { $('own').value = ''; fresh(); };
      $('ghost').onclick = () => { $('c').textContent = list[cur]; };
      $('own').oninput = e => { const cs = TT.hanziOnly(e.target.value); if (cs.length) { info = {}; set(cs); } };
      $('print').onclick = () => TT.worksheet.printHtml(TT.hanziSheet(list));
      onBand(el, 'hz', fresh); fresh();
    }
  };
  TT.qmakers.hanzi = { make: lv => { const x = TT.pick(L.pool(TT.zhWords, lv)), c = x.w[0]; return lv === 3 ? { q: `看拼音写汉字，再组一个词：${x.py.split(' ')[0]}（${x.en}）的第一个字`, a: `${c}（${x.w}）` } : { q: `写三遍，再组一个词：${c}${lv === 1 ? `（${x.en}）` : ''}`, a: `例如：${x.w}` }; } };
})(globalThis.TT = globalThis.TT || {});
