// Arrangements and selections (Maths, JC1–2): every line-up and choice, the seven rules, and committees.
// Pictures and questions are in tools/jc-kit.js. Nothing is typed, saved or sent.
(TT => {
  const num = s => (/^\d{1,4}$/.test(String(s).trim()) ? +String(s).trim() : NaN);
  TT.tools.arrangements = {
    name: 'Arrangements and selections', subject: 'Maths', level: 'JC1–2',
    blurb: 'List every way to line people up or choose a team, then see why the nPr, nCr, block and gap methods work.',
    mount(el) {
      // Read here, not at load time: the content and helpers load after this file.
      const K = TT.jcKit, U = TT.jcUi;
      let mode = 'order', n = 3, r = 2, ordered = true, rule = K.RULES[0], steps = 0, com = { b: 6, g: 4, r: 4, min: 1 };
      el.innerHTML = `<div class="seg" role="group" aria-label="Topic"><button type="button" data-m="order" aria-pressed="true">Order or no order</button><button type="button" data-m="rules" aria-pressed="false">Rules</button><button type="button" data-m="com" aria-pressed="false">Committees</button></div>
        <div id="arr-order">
          ${U.slider('arr-n', 'Letters n', 2, 5, 1, n)}${U.slider('arr-k', 'Choose r', 1, 5, 1, r)}
          ${U.seg('Does order matter?', [[1, 'Yes, order matters'], [0, 'No, order does not matter']], ordered ? 1 : 0, 'o')}
          <p class="note" id="arr-sum" aria-live="polite"></p><div id="arr-table" class="jc-scroll"></div>
        </div>
        <div id="arr-rules" hidden>
          <div class="seg" role="group" aria-label="Rules" id="arr-rl">${K.RULES.map((R, i) => `<button type="button" data-rule="${i}" aria-pressed="${i === 0}">${TT.esc(R.name)}</button>`).join('')}</div>
          <p id="arr-rq" class="note"></p><div id="arr-pic" class="jc-pic"></div>
          <div class="row"><label for="arr-ans">How many arrangements?</label><input id="arr-ans" inputmode="numeric" maxlength="4" autocomplete="off" style="width:6em"><button type="button" class="pri" id="arr-check">Check</button></div>
          <p id="arr-rr" aria-live="polite"></p>
          <div class="row"><button type="button" id="arr-next">Next step</button><button type="button" id="arr-all">Show every line-up</button></div>
          <ol id="arr-steps"></ol><p class="note" id="arr-warn"></p><div id="arr-list" class="jc-scroll"></div><p class="note" id="arr-count" aria-live="polite"></p>
        </div>
        <div id="arr-com" hidden>
          ${U.slider('arr-cb', 'Boys', 0, 8, 1, com.b)}${U.slider('arr-cg', 'Girls', 0, 6, 1, com.g)}${U.slider('arr-cr', 'Choose', 1, 5, 1, com.r)}${U.slider('arr-cm', 'At least this many girls', 0, 5, 1, com.min)}
          <p class="note" id="arr-cnote" aria-live="polite"></p><div id="arr-ctab" class="jc-scroll"></div><div id="arr-cmeth"></div>
        </div>
        <div class="panel"><div class="card"><b>Practice</b><p id="arr-q">Press New question.</p><div class="row" id="arr-o"></div><div class="row"><button type="button" class="pri" id="arr-new">New question</button>${TT.levelSel('arr')}</div><p id="arr-r" aria-live="polite"></p></div></div>`;
      const $ = id => el.querySelector('#' + id);
      const fixR = () => { r = Math.min(r, n); };
      const renderOrder = () => {
        fixR();
        const kS = $('arr-k'); kS.max = String(n); kS.value = String(r); $('arr-k-v').textContent = String(r);
        $('arr-sum').textContent = '';
        const rows = K.table(n, r);
        $('arr-sum').textContent = ordered
          ? `Rows (selections): ${n}C${r} = ${K.nCr(n, r)}. In each row: ${r}! = ${K.fact(r)}. Total (arrangements): ${n}P${r} = ${K.nCr(n, r)} × ${K.fact(r)} = ${K.nPr(n, r)}.`
          : `Each row is one choice, so there are ${n}C${r} = ${K.nCr(n, r)} selections.`;
        $('arr-table').innerHTML = rows.map(row => `<p class="jc-row"><b>${TT.esc(row.pick)}</b> ${(ordered ? row.orders : [row.pick]).map(o => `<span class="jc-tile">${TT.esc(o)}</span>`).join(' ')}</p>`).join('');
      };
      const renderRule = () => {
        $('arr-rq').textContent = rule.q;
        $('arr-pic').innerHTML = K.arrange(rule.id);
        $('arr-rr').textContent = '';
        $('arr-ans').value = '';
        steps = 0; $('arr-steps').innerHTML = ''; $('arr-warn').textContent = ''; $('arr-list').innerHTML = ''; $('arr-count').textContent = '';
      };
      const showSteps = () => {
        const ol = $('arr-steps');
        ol.innerHTML = rule.steps.slice(0, steps).map(s => `<li>${TT.esc(s)}</li>`).join('');
        $('arr-warn').textContent = steps >= rule.steps.length && rule.warn ? rule.warn : '';
      };
      const listAll = () => {
        const all = K.arrangements(rule), pass = all.filter(rule.ok);
        const show = rule.id === 'circle' ? pass : all;
        $('arr-list').innerHTML = show.map(s => {
          const ok = rule.ok(s);
          return `<span class="jc-tile" style="${ok ? 'font-weight:800' : 'opacity:.45'}">${ok ? '✓ ' : ''}${TT.esc(s)}</span>`;
        }).join(' ');
        $('arr-count').textContent = `Counted: ${pass.length}. ${pass.length === rule.ans ? 'This matches the answer.' : 'This does not match the answer.'}${rule.id === 'circle' ? ' A is fixed in one seat.' : ''}`;
      };
      const renderCom = () => {
        const b = com.b, g = com.g, rr = Math.min(com.r, b + g), m = Math.min(com.min, rr, g);
        com.r = rr; com.min = m;
        const cr = $('arr-cr'), cm = $('arr-cm');
        cr.min = '0'; cr.max = String(Math.min(5, b + g)); cr.value = String(rr); $('arr-cr-v').textContent = String(rr);
        cm.max = String(Math.min(rr, g)); cm.value = String(m); $('arr-cm-v').textContent = String(m);
        if (rr < 1) { $('arr-cnote').textContent = 'Nobody to choose from: boys and girls are both 0.'; $('arr-ctab').innerHTML = ''; $('arr-cmeth').innerHTML = ''; return; }
        $('arr-cnote').textContent = `Boys ${b}, girls ${g}, choose ${rr}, at least ${m} girl${m === 1 ? '' : 's'}.`;
        const C = K.committee(b, g, rr, m);
        $('arr-ctab').innerHTML = `<table class="mx"><tr><th>Girls</th><th>Boys</th><th>Ways</th><th>Keep?</th></tr>${C.cases.map(c => `<tr><td>${c.girls}</td><td>${c.boys}</td><td>${g}C${c.girls} × ${b}C${c.boys} = ${K.nCr(g, c.girls) * K.nCr(b, c.boys)}</td><td>${c.keep ? 'Yes' : 'No'}</td></tr>`).join('')}</table>`;
        const kept = C.cases.filter(c => c.keep), S = C.wanted, T = C.total;
        $('arr-cmeth').innerHTML = `<p><b>Method 1: add the cases.</b> ${kept.map(c => K.nCr(g, c.girls) * K.nCr(b, c.boys)).join(' + ')} = ${S}</p>` +
          `<p><b>Method 2: total minus unwanted cases.</b> ${b + g}C${rr} − unwanted = ${T} − ${C.unwanted} = ${T - C.unwanted}</p>` +
          `<p class="note">${S === T - C.unwanted ? `Both methods give ${S}.` : 'The methods disagree: check the numbers.'}</p>`;
      };
      const setMode = m => {
        mode = m;
        el.querySelectorAll('[data-m]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.m === m)));
        $('arr-order').hidden = m !== 'order'; $('arr-rules').hidden = m !== 'rules'; $('arr-com').hidden = m !== 'com';
        if (m === 'order') renderOrder();
        if (m === 'rules') { renderRule(); }
        if (m === 'com') renderCom();
      };
      el.querySelectorAll('[data-m]').forEach(x => x.onclick = () => setMode(x.dataset.m));
      el.querySelectorAll('[data-o]').forEach(x => x.onclick = () => { ordered = x.dataset.o === '1'; el.querySelectorAll('[data-o]').forEach(y => y.setAttribute('aria-pressed', String(y === x))); renderOrder(); });
      U.bind(el, 'arr-n', v => { n = v; renderOrder(); }, v => String(v));
      U.bind(el, 'arr-k', v => { r = v; renderOrder(); }, v => String(v));
      U.bind(el, 'arr-cb', v => { com.b = v; renderCom(); }, v => String(v));
      U.bind(el, 'arr-cg', v => { com.g = v; renderCom(); }, v => String(v));
      U.bind(el, 'arr-cr', v => { com.r = v; renderCom(); }, v => String(v));
      U.bind(el, 'arr-cm', v => { com.min = v; renderCom(); }, v => String(v));
      el.querySelectorAll('[data-rule]').forEach(x => x.onclick = () => {
        rule = K.RULES[+x.dataset.rule];
        el.querySelectorAll('[data-rule]').forEach(y => y.setAttribute('aria-pressed', String(y === x)));
        renderRule();
      });
      $('arr-check').onclick = () => {
        const v = num($('arr-ans').value);
        if (v === rule.ans) $('arr-rr').textContent = `Right. ${rule.ans} arrangements.`;
        else if (Number.isNaN(v)) $('arr-rr').textContent = 'Type a whole number.';
        else $('arr-rr').textContent = 'Not yet. Look at the steps.';
      };
      $('arr-ans').onkeydown = e => { if (e.key === 'Enter') $('arr-check').click(); };
      $('arr-next').onclick = () => { if (steps < rule.steps.length) steps++; showSteps(); };
      $('arr-all').onclick = listAll;
      TT.geoQuiz(el, 'arr', 'arrangements', K);
      setMode('order');
    },
  };
})(globalThis.TT = globalThis.TT || {});
