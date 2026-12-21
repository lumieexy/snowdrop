// Fieldwork and sampling (Geography, Sec 1–4): five sampling methods in a made-up town, fair and unfair samples,
// stratified shares, bad survey questions, questions or hypotheses, and spot or transect sampling.
// Pictures and wording are in tools/geo2-kit.js. Nothing is typed, saved or sent.
(TT => {
  const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
  const num = s => (/^\d{1,5}$/.test(String(s).trim()) ? +String(s).trim() : NaN);
  TT.tools.fieldwork = {
    name: 'Fieldwork and sampling', subject: 'Geography', level: 'Sec 1–4',
    blurb: 'Ask people in a made-up town with five sampling methods, see which answers are fair, and fix bad survey questions.',
    mount(el) {
      // Read here, not at load time: the content and helpers load after this file.
      const K = TT.geo2Kit, U = TT.jcUi;
      let mode = 'choose', meth = 'convenience', spot = 'school', busy = null;
      el.innerHTML = `<div class="seg" role="group" aria-label="Topic"><button type="button" data-m="choose" aria-pressed="true">Choose people</button><button type="button" data-m="strat" aria-pressed="false">How many from each group?</button><button type="button" data-m="fix" aria-pressed="false">Fix the question</button><button type="button" data-m="idea" aria-pressed="false">Question or hypothesis?</button><button type="button" data-m="place" aria-pressed="false">Spot or line?</button></div>
        <div id="fw-sec"></div>
        <div class="panel"><div class="card"><b>Practice</b><p id="fw-q">Press New question.</p><div class="row" id="fw-o"></div><div class="row"><button type="button" class="pri" id="fw-new">New question</button>${TT.levelSel('fw')}</div><p id="fw-r" aria-live="polite"></p></div></div>`;
      const sec = el.querySelector('#fw-sec');
      const $ = id => el.querySelector('#' + id);
      const stopAll = () => { if (busy) busy(); busy = null; };
      // U.anim calls done() at once when reduced motion is on, so only keep the cancel function if it is still running.
      const run = (ms, fn, done) => {
        let fin = false;
        const c = U.anim(el, ms, fn, () => { fin = true; busy = null; done(); });
        if (!fin) busy = c;
      };
      const isSpot = m => m === 'convenience' || m === 'quota';
      const pickMeth = m => K.METHODS.find(x => x.id === m);
      const focusOn = sel => { const b = el.querySelector(sel); if (b) b.focus(); };

      // Choose people
      const chooseView = () => {
        const M = pickMeth(meth);
        sec.innerHTML = `<p><b>${TT.esc(K.QUESTION)}</b></p>
          <div class="seg" role="group" aria-label="Sampling method">${K.METHODS.map(x => `<button type="button" data-meth="${x.id}" aria-pressed="${x.id === meth}">${TT.esc(x.name)}</button>`).join('')}</div>
          <p class="note" id="fw-how">${TT.esc(M.name)} (${TT.esc(M.type)}). ${TT.esc(M.how)}</p>
          ${isSpot(meth) ? `<p><b>Where do you stand?</b></p><div class="seg" role="group" aria-label="Where do you stand">${Object.keys(K.SPOTS).map(k => `<button type="button" data-spot="${k}" aria-pressed="${k === spot}">${TT.esc(K.SPOTS[k].name)}</button>`).join('')}</div>` : ''}
          <div id="fw-pic" class="jc-pic" role="group" aria-label="Town picture"></div>
          <div class="row"><button type="button" class="pri" id="fw-ask">Ask 10 people</button></div>
          <div id="fw-res" aria-live="polite"></div>
          <div class="row"><button type="button" id="fw-twenty">Do it 20 times</button></div>
          <div id="fw-twres" aria-live="polite"></div>`;
        const sp = isSpot(meth) ? spot : '';
        $('fw-res').innerHTML = ''; $('fw-twres').innerHTML = ''; $('fw-pic').innerHTML = K.crowd([], 0, sp);
        sec.querySelectorAll('[data-meth]').forEach(x => x.onclick = () => { stopAll(); meth = x.dataset.meth; chooseView(); focusOn(`[data-meth="${meth}"]`); });
        sec.querySelectorAll('[data-spot]').forEach(x => x.onclick = () => { stopAll(); spot = x.dataset.spot; chooseView(); focusOn(`[data-spot="${spot}"]`); });
        $('fw-ask').onclick = () => {
          if (busy) return;
          $('fw-res').innerHTML = ''; $('fw-twres').innerHTML = '';
          const ids = K.sample(meth, sp);
          run(3500, t => { $('fw-pic').innerHTML = K.crowd(ids, Math.round(t * 10), sp); }, () => {
            const r = K.result(ids), rows = Object.keys(K.GROUPS).map(g => `<tr><td>${TT.esc(K.GROUPS[g])}</td><td>${K.PEOPLE.filter(p => p.g === g).length}</td><td>${r.count[g]}</td></tr>`).join('');
            $('fw-res').innerHTML = `<table class="mx"><tr><th>Group</th><th>In the town</th><th>In the sample</th></tr>${rows}</table>
              <p>${TT.esc(r.say)}</p>${r.missing.length ? `<p><b>Missing: ${TT.esc(r.missing.join(', '))}.</b></p>` : ''}
              <p><b>Good:</b> ${TT.esc(M.good)}</p><p><b>Weak:</b> ${TT.esc(M.weak)}</p>`;
          });
        };
        $('fw-twenty').onclick = () => {
          if (busy) return;
          $('fw-res').innerHTML = ''; $('fw-twres').innerHTML = '';
          const list = [];
          run(20 * 350, t => {
            const want = Math.floor(t * 20);
            // spread() takes one percentage per sample: the share who said yes.
            while (list.length < want) list.push(K.result(K.sample(meth, sp)).yes);
            $('fw-pic').innerHTML = K.spread(list);
          }, () => {
            $('fw-twres').innerHTML = `<p>${TT.esc(K.FIELD_SAY.rep)}</p><p>${TT.esc(K.FIELD_SAY.prob)}</p><p class="note">${TT.esc(K.FIELD_SAY.made)}</p><p><b>Repeat:</b> ${TT.esc(M.repeat)}</p>`;
          });
        };
      };

      // How many from each group?
      const stratView = () => {
        sec.innerHTML = `<p>Groups are not always the same size. Share the sample in proportion.</p>
          <div class="row"><label for="fw-g1">Group 1 size</label><input id="fw-g1" inputmode="numeric" maxlength="4" autocomplete="off" value="300" style="width:6em"></div>
          <div class="row"><label for="fw-g2">Group 2 size</label><input id="fw-g2" inputmode="numeric" maxlength="4" autocomplete="off" value="200" style="width:6em"></div>
          <div class="row"><label for="fw-sn">Sample size</label><input id="fw-sn" inputmode="numeric" maxlength="3" autocomplete="off" value="50" style="width:6em"></div>
          <div class="row"><button type="button" class="pri" id="fw-go">Start</button></div>
          <p class="note" id="fw-smsg" aria-live="polite"></p>
          <div id="fw-sbox" hidden>
            <p><b>How many from group 1?</b></p>
            <div class="row"><label for="fw-ans">Number from group 1</label><input id="fw-ans" inputmode="numeric" maxlength="3" autocomplete="off" style="width:6em"><button type="button" id="fw-check">Check</button></div>
            <p id="fw-sr" aria-live="polite"></p>
            <div class="row"><button type="button" id="fw-next">Next step</button></div>
            <ol id="fw-steps"></ol><p class="note" id="fw-round" aria-live="polite"></p>
          </div>`;
        let st = null;
        // Any change to the numbers clears the old question and steps.
        const reset = () => { st = null; $('fw-sbox').hidden = true; $('fw-sr').textContent = ''; $('fw-ans').value = ''; $('fw-steps').innerHTML = ''; $('fw-round').textContent = ''; };
        ['fw-g1', 'fw-g2', 'fw-sn'].forEach(id => $(id).oninput = () => { reset(); $('fw-smsg').textContent = ''; });
        $('fw-go').onclick = () => {
          reset();
          const g1 = num($('fw-g1').value), g2 = num($('fw-g2').value), n = num($('fw-sn').value);
          if ([g1, g2, n].some(Number.isNaN)) { $('fw-smsg').textContent = 'Type a whole number in each box.'; return; }
          if (g1 < 10 || g1 > 1000 || g2 < 10 || g2 > 1000) { $('fw-smsg').textContent = 'Group sizes are from 10 to 1,000.'; return; }
          if (n < 10 || n > 200 || n > g1 + g2) { $('fw-smsg').textContent = 'The sample is from 10 to 200, and not more than the total.'; return; }
          $('fw-smsg').textContent = '';
          st = { sizes: [g1, g2], n, lines: K.stratSteps([g1, g2], n), shown: 0, exact: g1 * n / (g1 + g2) };
          $('fw-sbox').hidden = false;
          $('fw-ans').focus();
        };
        $('fw-check').onclick = () => {
          if (!st) { $('fw-sr').textContent = 'Press Start first.'; return; }
          const v = num($('fw-ans').value);
          if (Number.isNaN(v)) { $('fw-sr').textContent = 'Type a number first.'; return; }
          // A share ending in .5 can be rounded either way.
          $('fw-sr').textContent = Math.abs(v - st.exact) <= 0.5 ? 'Right.' : 'Not quite. Use: group 1 ÷ total × sample size.';
        };
        $('fw-next').onclick = () => {
          if (!st) { $('fw-sr').textContent = 'Press Start first.'; return; }
          if (st.shown < st.lines.length) st.shown++;
          $('fw-steps').innerHTML = st.lines.slice(0, st.shown).map(x => `<li>${TT.esc(x)}</li>`).join('');
          if (st.shown === st.lines.length) {
            const t = st.sizes[0] + st.sizes[1];
            $('fw-round').textContent = st.sizes.some(s => !Number.isInteger(s * st.n / t)) ? 'Round to the nearest whole person.' : '';
          }
        };
      };

      // Fix the question (DOCTOR) and Question or hypothesis (IDEA): one at a time, six questions.
      const runQuiz = (items, opts, answerOf, reasonOf, extraOf, title) => {
        const st = { order: shuffle(items.map((_, i) => i)), pos: 0, score: 0, done: false, answered: false, fb: '' };
        const draw = focusTo => {
          const box = sec.querySelector('#fx-box');
          if (st.done) {
            box.innerHTML = `<p><b>You got ${st.score} of ${items.length}.</b></p><div class="row"><button type="button" class="pri" id="fx-again">Try again</button></div>`;
            $('fx-again').onclick = () => { stopAll(); runQuiz(items, opts, answerOf, reasonOf, extraOf, title); };
            $('fx-again').focus(); return;
          }
          const it = items[st.order[st.pos]];
          box.innerHTML = `<p class="note">Question ${st.pos + 1} of ${items.length}. Score ${st.score}.</p>
            <p><b>${TT.esc(title(it))}</b></p>
            <div class="row" role="group" aria-label="Choices">${opts(it).map((o, i) => `<button type="button" data-ch="${i}" ${st.answered ? 'disabled' : ''}>${TT.esc(o)}</button>`).join('')}</div>
            <p id="fx-fb" aria-live="polite">${TT.esc(st.fb)}</p>
            ${st.answered ? extraOf(it) : ''}
            <div class="row"><button type="button" id="fx-next" ${st.answered ? '' : 'disabled'}>${st.pos + 1 < items.length ? 'Next question' : 'See the score'}</button></div>`;
          box.querySelectorAll('[data-ch]').forEach(x => x.onclick = () => {
            if (st.answered) return;
            st.answered = true;
            const right = +x.dataset.ch === answerOf(it);
            if (right) st.score++;
            st.fb = (right ? 'Right. ' : 'Not quite. ') + reasonOf(it);
            draw('next');
          });
          const nx = $('fx-next');
          nx.onclick = () => { if (!st.answered) return; st.pos++; st.answered = false; st.fb = ''; if (st.pos >= items.length) st.done = true; draw('first'); };
          const f = focusTo === 'next' ? nx : focusTo === 'first' ? box.querySelector('[data-ch]') : null;
          if (f) f.focus();
        };
        sec.innerHTML = '<div id="fx-box"></div>';
        draw(null);
      };
      const fixView = () => runQuiz(K.DOCTOR, () => K.FAULTS, it => it[1], it => it[3], it => `<p><b>Better question:</b> ${TT.esc(it[2])}</p>`, it => `Bad question: ${it[0]}`);
      const ideaView = () => runQuiz(K.IDEA, () => K.IDEAS, it => it[1], it => it[2], () => '', it => `Is this a research question, a hypothesis or neither? ${it[0]}`);

      // Spot or line?: both PLACES in shuffled order, one at a time, with a score.
      const placeView = () => {
        const order = shuffle(K.PLACES.map((_, i) => i));
        const st = { pos: 0, score: 0, done: false, answered: false, fb: '' };
        sec.innerHTML = '<div id="fx-box"></div>';
        const draw = focusTo => {
          const box = sec.querySelector('#fx-box');
          if (st.done) {
            box.innerHTML = `<p><b>You got ${st.score} of ${K.PLACES.length}.</b></p><div class="row"><button type="button" class="pri" id="fx-again">Try again</button></div>`;
            $('fx-again').onclick = () => { stopAll(); placeView(); };
            $('fx-again').focus(); return;
          }
          const p = K.PLACES[order[st.pos]];
          box.innerHTML = `<p class="note">Question ${st.pos + 1} of ${K.PLACES.length}. Score ${st.score}.</p>
            <p><b>${TT.esc(p.q)}</b></p><p>Spot sampling or transect sampling?</p>
            <div class="row" role="group" aria-label="Choices">${K.PLACES.map(x => `<button type="button" data-pl="${x.id}" ${st.answered ? 'disabled' : ''}>${TT.esc(x.name)}</button>`).join('')}</div>
            <div id="fw-ppic" class="jc-pic" role="group" aria-label="Sampling picture"></div>
            <p id="fx-fb" aria-live="polite">${TT.esc(st.fb)}</p>
            <div class="row"><button type="button" id="fx-next" ${st.answered ? '' : 'disabled'}>${st.pos + 1 < K.PLACES.length ? 'Next question' : 'See the score'}</button></div>`;
          box.querySelectorAll('[data-pl]').forEach(x => x.onclick = () => {
            if (st.answered) return;
            st.answered = true;
            const right = x.dataset.pl === p.id;
            if (right) st.score++;
            st.fb = right ? 'Right. ' + p.say : 'Not quite. ' + p.say + ' ' + p.other;
            draw('next');
            const n = p.id === 'spot' ? 2 : 6;
            run(2000, t => { $('fw-ppic').innerHTML = K.place(p.id, Math.max(1, Math.round(t * n))); }, () => {});
          });
          $('fx-next').onclick = () => { if (!st.answered) return; stopAll(); st.pos++; st.answered = false; st.fb = ''; if (st.pos >= K.PLACES.length) st.done = true; draw('first'); };
          const f = focusTo === 'next' ? $('fx-next') : focusTo === 'first' ? box.querySelector('[data-pl]') : null;
          if (f) f.focus();
        };
        draw(null);
      };

      const setMode = m => {
        stopAll();
        mode = m;
        el.querySelectorAll('[data-m]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.m === m)));
        if (m === 'choose') chooseView(); else if (m === 'strat') stratView(); else if (m === 'fix') fixView(); else if (m === 'idea') ideaView(); else placeView();
      };
      el.querySelectorAll('[data-m]').forEach(x => x.onclick = () => setMode(x.dataset.m));
      TT.geoQuiz(el, 'fw', 'fieldwork', K);
      setMode('choose');
    },
  };
})(globalThis.TT = globalThis.TT || {});
