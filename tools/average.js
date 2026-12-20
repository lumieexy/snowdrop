// Average (Maths, P6 to Sec 1): level out towers, find a total step by step, and see what happens when someone joins.
// Pictures and questions are in tools/primary-kit.js. Nothing is typed, saved or sent.
(TT => {
  const fmt = v => (Number.isInteger(v) ? String(v) : v.toFixed(1));
  const tx = (x, y, s, z = 15, a = 'middle', c = '#14161f') => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="${z}" font-weight="700" fill="${c}">${s}</text>`;
  // Bar numbers get a light outline, so a line passing behind them does not hide them.
  const num = (x, y, s) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="15" font-weight="700" fill="#14161f" stroke="#fbfaf6" stroke-width="4" paint-order="stroke">${s}</text>`;
  TT.tools.average = {
    name: 'Average', subject: 'Maths', level: 'P6–Sec 1',
    blurb: 'Level out towers to see what an average means, find totals and see what happens when someone joins.',
    mount(el) {
      const { TOWERS, moves, towers, TOTALS, JOIN } = TT.primaryKit;
      const sum = v => v.reduce((a, b) => a + b, 0);
      let mode = 'level', ti = 0, ti2 = 0, stepN = 0, x = JOIN.start, pl = null;
      el.innerHTML = `<div class="split"><div>
        <div class="seg" role="group" aria-label="Topic"><button data-m="level" aria-pressed="true">Level the towers</button><button data-m="total" aria-pressed="false">Total first</button><button data-m="join" aria-pressed="false">Someone joins</button></div>
        <div id="avg-level">
          <div class="seg" role="group" aria-label="Towers" id="avg-tw">${TOWERS.map((T, i) => `<button data-tw="${i}" aria-pressed="${i === 0}">${TT.esc(T.name)}</button>`).join('')}</div>
          <div id="avg-tbox" role="img" style="margin-top:8px"></div>
          <p class="note" id="avg-tdesc"></p>
          <p><b>What is the average?</b></p>
          <div class="row"><input id="avg-guess" type="number" min="0" max="20" step="1" inputmode="numeric" aria-label="Your guess for the average"><button id="avg-check">Check</button></div>
          <p id="avg-gfb" aria-live="polite"></p>
          <div class="row"><button id="avg-go" class="pri">Level them</button></div>
          <div id="avg-lctl" hidden>${TT.geoControls('lv')}</div>
          <p id="avg-tsum" aria-live="polite"></p>
        </div>
        <div id="avg-total" hidden>
          <div class="seg" role="group" aria-label="Question" id="avg-tt">${TOTALS.map((T, i) => `<button data-tt="${i}" aria-pressed="${i === 0}">${TT.esc(T.name)}</button>`).join('')}</div>
          <p id="avg-tq" style="margin-top:8px"></p>
          <ol id="avg-tsteps"></ol>
          <p id="avg-tans" aria-live="polite"></p>
          <div class="row"><button id="avg-tnext" class="pri">Next step</button></div>
        </div>
        <div id="avg-join" hidden>
          <div id="avg-jbox" role="img"></div>
          <p class="row"><label for="avg-x">Stickers for the fifth friend: <b id="avg-xv"></b></label></p>
          <input id="avg-x" type="range" min="${JOIN.min}" max="${JOIN.max}" step="1" value="${JOIN.start}" aria-label="Stickers for the fifth friend">
          <p id="avg-jsum"></p>
          <p class="note" id="avg-jdesc"></p>
          <p id="avg-jsay" aria-live="polite"></p>
        </div>
      </div>
      <div class="panel"><div class="card"><b>Challenge</b><p id="pav-q">Press New question.</p><div class="row" id="pav-o"></div><div class="row"><button class="pri" id="pav-new">New question</button>${TT.levelSel('pav')}</div><p id="pav-r" aria-live="polite"></p></div></div></div>`;
      const $ = id => el.querySelector('#' + id);
      const stopAll = () => { if (pl) pl.stop(); pl = null; };
      const mark = (box, attr, val) => el.querySelectorAll(`#${box} [${attr}]`).forEach(b => b.setAttribute('aria-pressed', String(b.getAttribute(attr) === String(val))));
      // ---------- Level the towers ----------
      // During a movement only the picture is drawn. The description and its label are set once, at the end.
      const drawTowers = (w, line) => { $('avg-tbox').innerHTML = towers(w, TOWERS[ti].names, line); };
      const describe = (w, line) => {
        const T = TOWERS[ti];
        const label = `${T.name}: ${T.names.map((n, i) => `${n} ${w[i]}`).join(', ')} ${T.item}.` + (line === null ? '' : ` Average ${line} ${T.item}.`);
        $('avg-tbox').setAttribute('aria-label', label);
        $('avg-tdesc').textContent = label;
      };
      const setTowers = (w, line) => { drawTowers(w, line); describe(w, line); };
      const levelAll = () => {
        stopAll();
        const T = TOWERS[ti], mv = moves(T.v), N = mv.length, avg = sum(T.v) / T.v.length;
        $('avg-lctl').hidden = false;
        $('avg-tsum').textContent = '';
        pl = TT.geoPlayer(el, 'lv', N, t => {
          const k = Math.max(0, Math.ceil(t * N - 1e-9)); // moves made so far, never below 0
          const w = [...T.v];
          for (const [f, to] of mv.slice(0, k)) { w[f]--; w[to]++; }
          if (k < N) { drawTowers(w, null); return; }
          setTowers(w, avg);
          $('avg-tsum').textContent = `Total ${sum(T.v)} ÷ ${T.v.length} = ${avg}. ${T.say}`;
        }, N * 500);
        // Motion on: start at once. Reduced motion already shows the finished towers.
        if (!TT.geoStill()) $('lv-play').click();
      };
      const resetLevel = () => { stopAll(); $('avg-lctl').hidden = true; $('avg-guess').value = ''; $('avg-gfb').textContent = ''; $('avg-tsum').textContent = ''; setTowers(TOWERS[ti].v, null); };
      // Only a whole number from 0 to 20 is checked; anything else gets the same message.
      const check = () => {
        const v = $('avg-guess').value.trim(), avg = sum(TOWERS[ti].v) / TOWERS[ti].v.length;
        if (!/^\d+$/.test(v) || +v > 20) { $('avg-gfb').textContent = 'Type a whole number from 0 to 20.'; return; }
        $('avg-gfb').textContent = +v === avg ? 'Right.' : 'Not yet. Level the towers to see.';
      };
      $('avg-tw').onclick = e => { const b = e.target.closest('[data-tw]'); if (!b) return; ti = +b.dataset.tw; mark('avg-tw', 'data-tw', ti); resetLevel(); };
      $('avg-go').onclick = levelAll;
      $('avg-check').onclick = check;
      $('avg-guess').onkeydown = e => { if (e.key === 'Enter') check(); };
      // ---------- Total first ----------
      const renderTotal = () => {
        const T = TOTALS[ti2], done = stepN === T.steps.length;
        $('avg-tq').textContent = T.q;
        $('avg-tsteps').innerHTML = T.steps.slice(0, stepN).map(([what, work]) => `<li>${TT.esc(what)} ${TT.esc(work)}</li>`).join('');
        $('avg-tans').textContent = done ? `Answer: ${T.ans}.${T.warn ? ' ' + T.warn : ''}` : '';
        $('avg-tnext').textContent = done ? 'Start again' : 'Next step'; // same button, so focus stays on it
      };
      $('avg-tt').onclick = e => { const b = e.target.closest('[data-tt]'); if (!b) return; ti2 = +b.dataset.tt; stepN = 0; mark('avg-tt', 'data-tt', ti2); renderTotal(); };
      $('avg-tnext').onclick = () => { stepN = stepN === TOTALS[ti2].steps.length ? 0 : stepN + 1; renderTotal(); };
      // ---------- Someone joins ----------
      // Five plain bars drawn to a scale that fits 16. Old average dashed, new average solid, both labelled in words.
      // The higher line's label sits above its line and the lower line's label below it. At equal averages, one label.
      const drawJoin = () => {
        const vals = [...JOIN.v, x], old = sum(JOIN.v) / JOIN.v.length, avg = (sum(JOIN.v) + x) / 5, Y = v => 270 - v * 14;
        const same = Math.abs(avg - old) < 1e-9, higher = avg > old;
        const bars = vals.map((v, i) => { const bx = 30 + i * 56, last = i === 4; return `<rect x="${bx}" y="${Y(v)}" width="40" height="${v * 14}" fill="${last ? '#8ecbef' : '#ffcc29'}" stroke="#14161f" stroke-width="2"/>`; }).join('');
        // The numbers sit inside each bar, just above the base line, and are drawn after the lines so they stay readable.
        const tags = vals.map((v, i) => { const bx = 30 + i * 56; return num(bx + 20, 262, v) + tx(bx + 20, 290, i === 4 ? 'new' : i + 1, 13); }).join('');
        let lines = `<path d="M20 ${Y(old)}H500" stroke="#14161f" stroke-width="2" stroke-dasharray="8 6" fill="none"/>`
          + `<path d="M20 ${Y(avg)}H500" stroke="#c92a2a" stroke-width="3" fill="none"/>`;
        if (same) lines += tx(330, Y(avg) - 8, `old and new average ${fmt(avg)}`, 14, 'start');
        else lines += tx(330, Y(old) + (higher ? 18 : -8), `old average ${fmt(old)}`, 14, 'start')
          + tx(330, Y(avg) + (higher ? -8 : 18), `new average ${fmt(avg)}`, 14, 'start', '#c92a2a');
        $('avg-jbox').innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 300" style="width:100%;height:auto;display:block;border:2px solid var(--line);border-radius:16px;background:#fbfaf6">`
          + `<path d="M20 270H500" stroke="#14161f" stroke-width="2"/>` + bars + lines + tags + `</svg>`;
        const label = `Stickers: ${JOIN.v.join(', ')} and the fifth friend ${x}. Old average ${fmt(old)}. New average ${fmt(avg)}.`;
        $('avg-jbox').setAttribute('aria-label', label);
        $('avg-xv').textContent = x;
        $('avg-jsum').textContent = `(${sum(JOIN.v)} + ${x}) ÷ 5 = ${fmt(avg)}`;
        $('avg-jdesc').textContent = label;
        $('avg-jsay').textContent = JOIN.say(x);
      };
      $('avg-x').oninput = e => { x = +e.target.value; drawJoin(); };
      // ---------- Modes ----------
      const setMode = m => {
        stopAll(); mode = m;
        el.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === m)));
        $('avg-level').hidden = m !== 'level'; $('avg-total').hidden = m !== 'total'; $('avg-join').hidden = m !== 'join';
        if (m === 'level') { ti = 0; mark('avg-tw', 'data-tw', 0); resetLevel(); }
        if (m === 'total') { ti2 = 0; stepN = 0; mark('avg-tt', 'data-tt', 0); renderTotal(); }
        if (m === 'join') { x = JOIN.start; $('avg-x').value = x; drawJoin(); }
      };
      el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => setMode(b.dataset.m));
      setMode('level');
      TT.geoQuiz(el, 'pav', 'average', TT.primaryKit);
    },
  };
})(globalThis.TT = globalThis.TT || {});
