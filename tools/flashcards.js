(TT => {
  // Pure logic first, so checks/flashcards.js can test it in node.
  // One card per line: "front | back", or "front: back" when there is no " | ".
  TT.flashParse = text => String(text || '').split('\n').map(line => {
    const bar = line.indexOf('|'), sep = bar >= 0 ? bar : line.indexOf(':');
    if (sep < 0) return null;
    const front = line.slice(0, sep).trim(), back = line.slice(sep + 1).trim();
    return front && back ? { front, back, tag: '' } : null;
  }).filter(Boolean);

  // Fisher–Yates with an injectable rng (0 ≤ r < 1).
  TT.flashShuffle = (cards, rng = Math.random) => {
    const a = cards.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };

  // Study queue: "got" retires the card, "again" puts it back a few places later.
  TT.flashStart = cards => ({ queue: cards.map((_, i) => i), known: [], again: 0, total: cards.length });
  TT.flashAnswer = (state, result, gap = 3) => {
    const [cur, ...rest] = state.queue;
    if (cur === undefined) return state;
    if (result === 'got') return { ...state, queue: rest, known: [...state.known, cur] };
    const at = Math.min(gap, rest.length);
    return { ...state, queue: [...rest.slice(0, at), cur, ...rest.slice(at)], again: state.again + 1 };
  };

  const SAMPLE = [
    'evaporation | a liquid changing into a gas at its surface, at any temperature',
    'condensation | a gas cooling and changing back into a liquid',
    'photosynthesis | plants using light energy to make glucose from carbon dioxide and water',
    'conductor | a material that lets electricity or heat pass through easily',
    'numerator | the top number of a fraction: how many parts we have',
    'perimeter | the total distance around the outside of a shape',
  ].join('\n');

  TT.tools.flashcards = {
    name: 'Flashcards', subject: 'All subjects', level: 'All levels',
    blurb: 'Flip, shuffle and sort cards: type your own, or (signed in) build decks from lessons, lesson plans and your question bank.',
    mount(el) {
      el.innerHTML = `
<style>
.fc-wrap{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:24px;align-items:start}
@media(max-width:820px){.fc-wrap{grid-template-columns:1fr}}
.fc-stage{perspective:1400px}
.fc-card{position:relative;height:clamp(230px,34vw,330px);cursor:pointer;transform-style:preserve-3d;transition:transform .65s cubic-bezier(.2,.75,.25,1)}
.fc-card.fc-flip{transform:rotateY(180deg)}
.fc-face{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:24px;padding:28px 30px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;overflow:auto;box-shadow:0 18px 40px rgba(22,24,31,.16),0 2px 6px rgba(22,24,31,.08)}
.fc-front{background:radial-gradient(120% 90% at 10% 0%,#eef2ff 0%,#ffffff 55%),#fff;border:1.5px solid #d5dcf5}
.fc-back{transform:rotateY(180deg);background:radial-gradient(120% 90% at 90% 100%,#e9f7f0 0%,#ffffff 60%),#fff;border:1.5px solid #c9e8d8}
.fc-face b{font-size:clamp(24px,3.4vw,38px);line-height:1.15;color:#16181f;font-family:var(--display,Georgia,serif);font-weight:500}
.fc-face p{font-size:clamp(17px,2vw,22px);line-height:1.45;color:#22252e;margin:0}
.fc-side{position:absolute;top:14px;left:18px;font:600 11px/1 var(--mono,monospace);letter-spacing:.12em;text-transform:uppercase;color:#5f3dc4}
.fc-back .fc-side{color:#0b7a4b}
.fc-tag{position:absolute;bottom:14px;left:0;right:0;font-size:12px;color:#4b5163;padding:0 16px}
.fc-hint{position:absolute;bottom:14px;right:18px;font-size:12px;color:#7a8091}
.fc-in{animation:fc-in .45s cubic-bezier(.2,.75,.25,1)}
@keyframes fc-in{from{opacity:0;transform:translateY(14px) scale(.97)}to{opacity:1;transform:none}}
.fc-bar{height:10px;border-radius:6px;background:#e7eaf2;overflow:hidden;margin:16px 0 6px}
.fc-bar i{display:block;height:100%;background:linear-gradient(90deg,#3653d4,#5f3dc4);border-radius:6px;transition:width .5s ease}
.fc-count{display:flex;justify-content:space-between;font-size:14px;color:#4b5163}
.fc-go{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}
.fc-again{border-color:#d6336c!important;color:#b8235a!important}
.fc-got{background:#0b7a4b!important;border-color:#0b7a4b!important;color:#fff!important}
.fc-done{text-align:center;padding:30px 10px}
.fc-done b{font-size:28px;display:block;margin-bottom:6px}
.fc-topics{max-height:220px;overflow:auto;border:1px solid var(--line);border-radius:12px;padding:6px 10px;margin-top:8px}
.fc-topics label{font-weight:500;margin:4px 0;display:flex}
.fc-src{display:flex;flex-wrap:wrap;gap:6px}
.fc-rows{list-style:none;padding:0;margin:8px 0;display:grid;gap:8px;max-height:360px;overflow:auto}
.fc-r{display:grid;grid-template-columns:28px 1fr 44px;grid-template-rows:auto auto;gap:6px 8px;align-items:end;padding:8px;border:1px solid var(--line);border-radius:12px;background:var(--soft)}
.fc-r label{font-size:12px;font-weight:600;color:var(--muted);margin:0}
.fc-r input{width:100%;margin-top:4px}
.fc-n{font:700 14px/44px var(--mono,monospace);color:#5f3dc4;text-align:center;grid-row:1/3;align-self:center}
.fc-r label{grid-column:2}
.fc-r button{grid-column:3;grid-row:1/3;align-self:center}
.fc-r button{min-width:44px;padding:0}
.fc-paste{margin-top:10px}
.fc-paste summary{cursor:pointer;font-weight:600;min-height:32px}
.tt-present .fc-wrap{grid-template-columns:1fr}
.tt-present .fc-card{height:clamp(260px,52vh,560px)}
.tt-present .fc-face b{font-size:clamp(30px,5vw,60px)}
.tt-present .fc-face p{font-size:clamp(20px,2.8vw,34px)}
.tt-mini .fc-card{height:220px}.tt-mini .fc-face b{font-size:30px}.tt-mini .fc-face p{font-size:19px}.tt-mini .fc-bar{margin-top:10px}
@media (prefers-reduced-motion: reduce){.fc-card{transition:none}.fc-in{animation:none}.fc-bar i{transition:none}}
</style>
<div class="fc-wrap">
  <div>
    <div class="fc-stage"><div class="fc-card" id="fc-card" tabindex="0" role="button" aria-label="Flashcard. Press space to flip."></div></div>
    <div class="fc-bar"><i id="fc-bar"></i></div>
    <div class="fc-count"><span id="fc-left"></span><span id="fc-known"></span></div>
    <div class="fc-go" id="fc-go">
      <button type="button" class="fc-again" id="fc-again">Again</button>
      <button type="button" class="fc-got" id="fc-got">Got it</button>
    </div>
    <div class="row"><button type="button" id="fc-flip">Flip</button><button type="button" id="fc-shuffle">Shuffle</button><button type="button" id="fc-restart">Start again</button>
    <label class="chk"><input type="checkbox" id="fc-backfirst"> Show the back first</label></div>
    <p class="note">Space flips the card. Right arrow: got it. Left arrow: again.</p>
  </div>
  <div class="panel tt-teacher">
    <h3 style="margin-top:0">Make a deck</h3>
    <div class="fc-src" id="fc-src" role="group" aria-label="Where the cards come from"></div>
    <div id="fc-form"></div>
    <p class="note" id="fc-msg" role="status"></p>
  </div>
</div>`;
      const $ = id => el.querySelector('#' + id);
      let cards = TT.flashParse(SAMPLE), state = TT.flashStart(cards), flipped = false, src = 'own', rows = TT.flashParse(SAMPLE).map(c => ({ front: c.front, back: c.back }));

      const draw = (animate) => {
        const n = state.queue[0], card = $('fc-card');
        const back = $('fc-backfirst').checked;
        $('fc-bar').style.width = (state.total ? 100 * state.known.length / state.total : 0) + '%';
        $('fc-left').textContent = `${state.queue.length} left`;
        $('fc-known').textContent = `${state.known.length} of ${state.total} known` + (state.again ? ` · ${state.again} to go again` : '');
        $('fc-go').hidden = n === undefined;
        card.classList.remove('fc-flip');
        if (n === undefined) {
          card.innerHTML = `<div class="fc-face fc-front fc-done"><div><b>${state.total ? 'Deck done' : 'No cards yet'}</b><p>${state.total ? `All ${state.total} cards known. Press Start again or Shuffle.` : 'Make a deck on the right.'}</p></div></div>`;
          return;
        }
        const c = cards[n], f = back ? c.back : c.front, b = back ? c.front : c.back;
        const tag = c.tag ? `<span class="fc-tag">${TT.esc(c.tag)}</span>` : '';
        card.innerHTML = `<div class="fc-face fc-front"><span class="fc-side">${back ? 'Meaning' : 'Term'}</span>${(back ? `<p>${TT.esc(f)}</p>` : `<b>${TT.esc(f)}</b>`)}${tag}<span class="fc-hint">tap to flip</span></div>
          <div class="fc-face fc-back"><span class="fc-side">${back ? 'Term' : 'Meaning'}</span>${(back ? `<b>${TT.esc(b)}</b>` : `<p>${TT.esc(b)}</p>`)}${tag}</div>`;
        flipped = false;
        if (animate) { card.classList.remove('fc-in'); void card.offsetWidth; card.classList.add('fc-in'); }
      };
      const flip = () => { if (state.queue.length) { flipped = !flipped; $('fc-card').classList.toggle('fc-flip', flipped); } };
      const answer = r => { if (!state.queue.length) return; state = TT.flashAnswer(state, r); draw(true); };
      const load = (list, msg) => {
        cards = list; state = TT.flashStart(cards); draw(true);
        $('fc-msg').textContent = msg || `${cards.length} card${cards.length === 1 ? '' : 's'} ready.`;
      };

      $('fc-card').onclick = flip;
      $('fc-flip').onclick = flip;
      $('fc-again').onclick = () => answer('again');
      $('fc-got').onclick = () => answer('got');
      $('fc-shuffle').onclick = () => load(TT.flashShuffle(cards), 'Shuffled.');
      $('fc-restart').onclick = () => load(cards, 'Starting the deck again.');
      $('fc-backfirst').onchange = () => draw(false);
      el.addEventListener('keydown', e => {
        if (e.target.closest('input,textarea,select')) return;
        if (e.key === ' ') { e.preventDefault(); flip(); }
        else if (e.key === 'ArrowRight') answer('got');
        else if (e.key === 'ArrowLeft') answer('again');
      });

      // Sources: anyone can type cards; signed-in tutors and the owner also get their lessons, plans and question bank.
      const cs = () => TT.cardSource;
      const SRC = [['own', 'Type my own'], ['course', 'Pre-made lessons'], ['plan', 'My lesson plans'], ['bank', 'My question bank']];
      const fail = e => { $('fc-msg').textContent = 'Could not load: ' + (e && e.message ? e.message.replace(/^.*Uncaught Error:\s*/, '').split('\n')[0] : 'try again'); };

      const form = async () => {
        const live = !!cs();
        if (!live && src !== 'own') src = 'own';
        $('fc-src').innerHTML = SRC.filter(([k]) => k === 'own' || live)
          .map(([k, label]) => `<button type="button" data-src="${k}" aria-pressed="${k === src}">${label}</button>`).join('')
          + (live ? '' : '');
        const f = $('fc-form');
        if (src === 'own') {
          f.innerHTML = `<p class="note">Fill in each card: the front is the question or word, the back is the answer. Press Enter for the next box.</p>
            <ol class="fc-rows" id="fc-rows"></ol>
            <div class="row"><button type="button" id="fc-add">+ Add card</button><button type="button" id="fc-clear">Clear all</button><button type="button" class="pri" id="fc-use">Use these cards</button></div>
            <details class="fc-paste"><summary>Paste a list instead</summary>
              <label for="fc-text">One card per line: front | back</label>
              <textarea id="fc-text" rows="5" placeholder="evaporation | liquid turning into gas"></textarea>
              <div class="row"><button type="button" id="fc-import">Add these cards</button></div></details>
            <p class="note">Presenting to the class? Use Classroom mode, Mini player or Pop out: this panel is hidden there so students only see the card.</p>
            ${live ? '' : '<p class="note">Tutors: sign in to make decks from the lessons, your lesson plans and your question bank.</p>'}`;
          const drawRows = () => {
            $('fc-rows').innerHTML = rows.map((r, i) => `<li class="fc-r"><span class="fc-n">${i + 1}</span>
              <label>Front (question)<input data-i="${i}" data-k="front" value="${TT.esc(r.front)}" placeholder="e.g. evaporation" aria-label="Card ${i + 1} front"></label>
              <label>Back (answer)<input data-i="${i}" data-k="back" value="${TT.esc(r.back)}" placeholder="e.g. liquid turning into gas" aria-label="Card ${i + 1} back"></label>
              <button type="button" data-del="${i}" aria-label="Delete card ${i + 1}">✕</button></li>`).join('');
          };
          const focus = (i, k) => el.querySelector(`#fc-rows input[data-i="${i}"][data-k="${k}"]`)?.focus();
          const addRow = () => { rows.push({ front: '', back: '' }); drawRows(); focus(rows.length - 1, 'front'); };
          drawRows();
          $('fc-rows').oninput = e => { const d = e.target.dataset; if (d.k) rows[+d.i][d.k] = e.target.value; };
          $('fc-rows').onclick = e => { const d = e.target.closest('[data-del]')?.dataset.del; if (d != null) { rows.splice(+d, 1); if (!rows.length) rows.push({ front: '', back: '' }); drawRows(); } };
          $('fc-rows').onkeydown = e => {
            if (e.key !== 'Enter') return;
            e.preventDefault();
            const d = e.target.dataset, i = +d.i;
            if (d.k === 'front') focus(i, 'back'); else if (i === rows.length - 1) addRow(); else focus(i + 1, 'front');
          };
          $('fc-add').onclick = addRow;
          $('fc-clear').onclick = () => { rows = [{ front: '', back: '' }]; drawRows(); focus(0, 'front'); };
          $('fc-import').onclick = () => {
            const list = TT.flashParse($('fc-text').value);
            if (!list.length) { $('fc-msg').textContent = 'Nothing to add: write each line as front | back.'; return; }
            rows = rows.filter(r => r.front.trim() || r.back.trim()).concat(list.map(c => ({ front: c.front, back: c.back })));
            $('fc-text').value = ''; drawRows(); $('fc-msg').textContent = `Added ${list.length} card${list.length === 1 ? '' : 's'}.`;
          };
          $('fc-use').onclick = () => {
            const list = rows.map(r => ({ front: r.front.trim(), back: r.back.trim(), tag: '' })).filter(c => c.front && c.back);
            const half = rows.filter(r => !r.front.trim() !== !r.back.trim()).length;
            load(list, list.length ? `${list.length} card${list.length === 1 ? '' : 's'} ready.` + (half ? ` ${half} card${half > 1 ? 's' : ''} missing a front or back were left out.` : '') : 'No cards yet: fill in a front and a back.');
          };
          return;
        }
        f.innerHTML = '<p class="note">Loading…</p>';
        let s;
        try { s = await cs().sources(); } catch (e) { f.innerHTML = ''; fail(e); return; }
        if (!el.isConnected) return;
        if (src === 'course') {
          if (!s.courses.length) { f.innerHTML = '<p class="note">No lessons have been shared with you yet.</p>'; return; }
          f.innerHTML = `<label for="fc-course">Course</label><select id="fc-course">${s.courses.map(c => `<option value="${TT.esc(c.key)}">${TT.esc(c.label)}</option>`).join('')}</select>
            <div class="row seg" role="group" aria-label="Card type"><button type="button" id="fc-k-words" aria-pressed="true">Key words</button><button type="button" id="fc-k-qs" aria-pressed="false">Questions</button></div>
            <div class="row between"><b>Topics</b><span><button type="button" id="fc-all">All</button> <button type="button" id="fc-none">None</button></span></div>
            <div class="fc-topics" id="fc-topics"><p class="note">Loading topics…</p></div>
            <div class="row"><button type="button" class="pri" id="fc-make">Make deck</button></div>`;
          let kind = 'words';
          const setKind = k => { kind = k; $('fc-k-words').setAttribute('aria-pressed', k === 'words'); $('fc-k-qs').setAttribute('aria-pressed', k === 'questions'); };
          $('fc-k-words').onclick = () => setKind('words');
          $('fc-k-qs').onclick = () => setKind('questions');
          const topics = async () => {
            $('fc-topics').innerHTML = '<p class="note">Loading topics…</p>';
            try {
              const list = await cs().topics($('fc-course').value);
              if (!el.isConnected) return;
              $('fc-topics').innerHTML = list.map(t => `<label class="chk"><input type="checkbox" value="${TT.esc(t.id)}" checked> ${TT.esc(t.title)}</label>`).join('');
            } catch (e) { fail(e); }
          };
          const tick = on => el.querySelectorAll('#fc-topics input').forEach(i => { i.checked = on; });
          $('fc-all').onclick = () => tick(true);
          $('fc-none').onclick = () => tick(false);
          $('fc-course').onchange = topics;
          topics();
          $('fc-make').onclick = async () => {
            const ids = [...el.querySelectorAll('#fc-topics input:checked')].map(i => i.value);
            if (!ids.length) { $('fc-msg').textContent = 'Tick at least one topic.'; return; }
            $('fc-msg').textContent = 'Making the deck…';
            try {
              const list = await cs().deck({ source: 'course', courseKey: $('fc-course').value, topicIds: ids, kind });
              load(list, list.length ? `${list.length} cards from ${ids.length} topic${ids.length > 1 ? 's' : ''}.` : (kind === 'words' ? 'Those topics have no key words. Try Questions.' : 'Those topics have no questions.'));
            } catch (e) { fail(e); }
          };
        } else if (src === 'plan') {
          if (!s.plans.length) { f.innerHTML = '<p class="note">No lesson plans yet. Write one in the Lesson plans tab and add key words.</p>'; return; }
          f.innerHTML = `<label for="fc-plan">Lesson plan</label><select id="fc-plan">${s.plans.map(p => `<option value="${TT.esc(p.id)}">${TT.esc(p.title)} (${p.words} key word${p.words === 1 ? '' : 's'})</option>`).join('')}</select>
            <p class="note">Cards come from the plan's key words. Add them in the Lesson plans tab as term: meaning.</p>
            <div class="row"><button type="button" class="pri" id="fc-make">Make deck</button></div>`;
          $('fc-make').onclick = async () => {
            try {
              const list = await cs().deck({ source: 'plan', planId: $('fc-plan').value });
              load(list, list.length ? `${list.length} cards from the plan.` : 'This plan has no key words yet.');
            } catch (e) { fail(e); }
          };
        } else {
          f.innerHTML = `<p>${s.bankCount} question${s.bankCount === 1 ? '' : 's'} in your bank. Each card shows the question; flip for the answer.</p>
            <div class="row"><button type="button" class="pri" id="fc-make">Make deck</button></div>`;
          $('fc-make').onclick = async () => {
            try {
              const list = await cs().deck({ source: 'bank' });
              load(list, list.length ? `${list.length} cards from your question bank.` : 'Your question bank is empty.');
            } catch (e) { fail(e); }
          };
        }
      };
      $('fc-src').onclick = e => { const b = e.target.closest('[data-src]'); if (b) { src = b.dataset.src; $('fc-msg').textContent = ''; form(); } };
      const onSource = () => { if (!el.isConnected) { removeEventListener('tt-cardsource', onSource); return; } form(); };
      addEventListener('tt-cardsource', onSource);
      form();
      draw(false);
    }
  };
})(globalThis.TT = globalThis.TT || {});
