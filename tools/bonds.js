(TT => {
  TT.bd = {
    // The four facts that share one number bond.
    factFamily: (a, b) => {
      const w = a + b, f = [`${a} + ${b} = ${w}`, `${b} + ${a} = ${w}`, `${w} − ${a} = ${b}`, `${w} − ${b} = ${a}`];
      return [...new Set(f)];
    },
    // A bond with one number hidden: hide is 'w', 'a' or 'b'.
    missing(W) {
      const step = W === 100 ? TT.pick([1, 5, 10]) : 1, a = TT.rint(1, W / step - 1) * step;
      return { w: W, a, b: W - a, hide: TT.pick(['a', 'b', 'w']) };
    },
    // One challenge at level 1 Easy, 2 Medium (today's question), 3 Hard. Returns {w, a, b, hide, ans, text}.
    makeQ(lv, W) {
      let q;
      if (lv === 1) q = TT.bd.missing(Math.min(W, 10));
      else if (lv === 2) q = TT.bd.missing(W);
      else {
        const k = TT.pick(['big', 'sum', 'word', 'more']);
        if (k === 'big') { const a = TT.rint(101, 899); q = { w: 1000, a, b: 1000 - a, hide: 'b', text: `The whole is 1000. One part is ${a}. What is the other part?` }; }
        else if (k === 'sum') { const a = TT.rint(120, 480), b = TT.rint(120, 480); q = { w: a + b, a, b, hide: 'w', text: `The parts are ${a} and ${b}. What is the whole?` }; }
        else if (k === 'word') { const a = TT.rint(11, 89), it = TT.pick([['A ribbon is 100 cm long. Mei cuts off', 'cm. How many cm of ribbon are left?'], ['Ali had $100. He spent $', '. How many dollars does he have left?'], ['A jar holds 100 sweets. The children eat', 'sweets. How many sweets are left in the jar?']]);
          q = { w: 100, a, b: 100 - a, hide: 'b', text: it[0].endsWith('$') ? `${it[0]}${a}${it[1]}` : `${it[0]} ${a} ${it[1]}` }; }
        else { const d = TT.pick([2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 24, 30]), a = (100 - d) / 2; q = { w: 100, a, b: a + d, hide: 'a', both: true, text: `The whole is 100. One part is ${d} more than the other part. What is the smaller part?` }; }
      }
      q.ans = { w: q.w, a: q.a, b: q.b }[q.hide];
      q.text = q.text || (q.hide === 'w' ? `The parts are ${q.a} and ${q.b}. What is the whole?` : `The whole is ${q.w}. One part is ${q.hide === 'a' ? q.b : q.a}. What is the other part?`);
      return q;
    },
    // The checker the tool uses: the typed number must equal the stored answer.
    ok: (q, v) => String(v).trim() !== '' && +v === q.ans
  };
  // Printable worksheet: the same questions, with the whole (10, 20 or 100) picked like the tool's buttons.
  TT.qmakers.bonds = {
    make(lv) {
      const q = TT.bd.makeQ(lv, lv === 1 ? 10 : TT.pick([10, 20, 100])), m = q.text.match(/How many (cm|dollars|sweets)/);
      return { q: q.text, a: m ? (m[1] === 'dollars' ? '$' + q.ans : `${q.ans} ${m[1]}`) : String(q.ans) };
    }
  };

  TT.tools.bonds = {
    name: 'Number bonds', subject: 'Maths', level: 'P1–P3', blurb: 'Split a whole into two parts, see the fact family, then find the missing number.',
    mount(el) {
      let W = 10, a = 6, q = null, drag = false;
      el.innerHTML = `
      <style>
        .bd-svg{width:100%;max-width:560px;display:block;margin:auto;color:var(--ink);touch-action:none;user-select:none}
        .bd-svg text{font:600 34px Fredoka,sans-serif;text-anchor:middle;dominant-baseline:central;fill:#14161f}
        .bd-svg .small{font:700 14px Nunito,sans-serif;fill:currentColor}
        .bd-q{width:110px!important;font-size:24px!important;text-align:center}
      </style>
      <div class="split">
        <div>
          <svg id="bd-s" class="bd-svg" viewBox="0 0 400 360" role="img" aria-label="Number bond. Drag the white handle on the bar to split the whole."></svg>
        </div>
        <div class="panel">
          <div class="seg" id="bd-w">${[10, 20, 100].map(w => `<button data-w="${w}">Bonds to ${w}</button>`).join('')}</div>
          <label for="bd-a">Part A: <span id="bd-av"></span></label>
          <input type="range" id="bd-a" min="0">
          <div class="big" id="bd-d" aria-live="polite"></div>
          <p class="words" id="bd-x"></p>
          <b>Fact family</b>
          <ul class="facts mono" id="bd-f"></ul>
          <div class="card">
            <b>Challenge: find the missing number</b>
            <p id="bd-qq">Press New challenge.</p>
            <div class="row"><label for="bd-in" style="margin:0">Missing number</label><input id="bd-in" class="bd-q" type="number" inputmode="numeric"><button id="bd-chk">Check</button><button class="pri" id="bd-new">New challenge</button>${TT.levelSel('bd')}</div>
            <p id="bd-r" aria-live="polite"></p>
          </div>
        </div>
      </div>`;
      const $ = id => el.querySelector('#' + id), svg = $('bd-s');
      const BX = 20, BW = 360, BY = 270, BH = 46;
      const draw = () => {
        const b = W - a, show = k => !q || (q.hide !== k && !(q.both && k !== 'w')) ? { w: q ? q.w : W, a: q ? q.a : a, b: q ? q.b : b }[k] : '?';
        const cw = BW / W;
        let bar = '';
        if (!q) {
          // The bar: one cell per unit (10 or 20); for 100, tens are marked with thicker lines.
          bar += `<rect x="${BX}" y="${BY}" width="${a * cw}" height="${BH}" fill="#ffcc29" stroke="#14161f" stroke-width="2"/><rect x="${BX + a * cw}" y="${BY}" width="${b * cw}" height="${BH}" fill="#7d96ff" stroke="#14161f" stroke-width="2"/>`;
          for (let i = 1; i < W; i++) if (W <= 20 || i % 10 === 0) bar += `<line x1="${BX + i * cw}" y1="${BY}" x2="${BX + i * cw}" y2="${BY + BH}" stroke="#14161f" stroke-width="${W <= 20 && i % 5 ? 1 : 2.5}"/>`;
          bar += `<rect x="${BX + a * cw - 9}" y="${BY - 10}" width="18" height="${BH + 20}" rx="6" fill="#fff" stroke="#14161f" stroke-width="3" style="cursor:ew-resize"/>
            <text x="${BX + a * cw / 2}" y="${BY + BH + 24}" class="small">${a}</text><text x="${BX + a * cw + b * cw / 2}" y="${BY + BH + 24}" class="small">${b}</text>`;
        }
        svg.innerHTML = `
          <line x1="200" y1="80" x2="100" y2="190" stroke="currentColor" stroke-width="4"/><line x1="200" y1="80" x2="300" y2="190" stroke="currentColor" stroke-width="4"/>
          <circle cx="200" cy="72" r="56" fill="#fff" stroke="#14161f" stroke-width="4"/><text x="200" y="72">${show('w')}</text>
          <circle cx="100" cy="196" r="48" fill="#ffcc29" stroke="#14161f" stroke-width="4"/><text x="100" y="196">${show('a')}</text>
          <circle cx="300" cy="196" r="48" fill="#7d96ff" stroke="#14161f" stroke-width="4"/><text x="300" y="196">${show('b')}</text>
          <text x="200" y="10" class="small">whole</text><text x="100" y="${q ? 262 : 256}" class="small">part</text><text x="300" y="${q ? 262 : 256}" class="small">part</text>${bar}`;
        el.querySelectorAll('#bd-w button').forEach(x => x.setAttribute('aria-pressed', +x.dataset.w === W));
        $('bd-a').max = W; $('bd-a').value = a; $('bd-av').textContent = a;
        $('bd-d').textContent = `${a} and ${b} make ${W}`;
        $('bd-x').textContent = a === 0 || b === 0 ? `${W} and 0 make ${W}: one part can be empty.` : W === 100 ? `${Math.floor(a / 10) * 10} + ${Math.floor(b / 10) * 10} = ${Math.floor(a / 10) * 10 + Math.floor(b / 10) * 10}${a % 10 ? `, and the ones ${a % 10} + ${b % 10} = 10 make one more ten` : ''}.`
          : W === 20 && a > 10 ? `${a} is 10 and ${a - 10}. ${a - 10} and ${b} make 10, so ${a} and ${b} make 20.` : W === 20 && b > 10 ? `${b} is 10 and ${b - 10}. ${a} and ${b - 10} make 10, so ${a} and ${b} make 20.`
          : `Knowing ${a} + ${b} = ${W} also tells you ${W} − ${a} = ${b}.`;
        $('bd-f').innerHTML = TT.bd.factFamily(a, b).map(f => `<li>${f}</li>`).join('');
        if (q) { $('bd-d').textContent = 'Find the missing number'; $('bd-x').textContent = 'Use the bond: part + part = whole.'; $('bd-f').innerHTML = '<li>Fact family appears when you get it right.</li>'; }
      };
      const setA = v => { a = Math.max(0, Math.min(W, v)); q = null; draw(); };
      $('bd-a').oninput = e => setA(+e.target.value);
      el.querySelectorAll('#bd-w button').forEach(x => x.onclick = () => { const r = a / W; W = +x.dataset.w; setA(Math.round(r * W)); });
      const at = e => { const r = svg.getBoundingClientRect(); return Math.round(((e.clientX - r.left) / r.width * 400 - BX) / BW * W); };
      svg.addEventListener('pointerdown', e => { const r = svg.getBoundingClientRect(); if (q || (e.clientY - r.top) / r.height * 360 < BY - 20) return; drag = true; svg.setPointerCapture(e.pointerId); setA(at(e)); });
      svg.addEventListener('pointermove', e => drag && setA(at(e)));
      svg.addEventListener('pointerup', () => drag = false);
      $('bd-new').onclick = () => {
        q = TT.bd.makeQ(TT.level('bd'), W);
        $('bd-qq').textContent = q.text;
        $('bd-in').value = ''; $('bd-r').textContent = ''; draw(); $('bd-in').focus();
      };
      const check = () => {
        if (!q) return;
        const ok = TT.bd.ok(q, $('bd-in').value);
        $('bd-r').textContent = ok ? `Correct! ${q.a} + ${q.b} = ${q.w}.` : q.both ? `Not yet. Take away the extra first: ${q.w} − ${q.b - q.a} = ${2 * q.a}, then share into 2 equal parts.` : q.hide === 'w' ? 'Not yet. Add the two parts.' : `Not yet. Count on from the part you know to ${q.w}, or work out ${q.w} − ${q.hide === 'a' ? q.b : q.a}.`;
        $('bd-r').className = ok ? 'ok' : 'bad';
        if (ok) { if ([10, 20, 100].includes(q.w)) { W = q.w; a = q.a; } q = null; draw(); }
      };
      $('bd-chk').onclick = check;
      $('bd-in').onkeydown = e => { if (e.key === 'Enter') check(); };
      draw();
    }
  };
})(globalThis.TT = globalThis.TT || {});
