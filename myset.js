// "My questions": a teacher's own question set for any tool. Start from generated questions, then edit, swap for harder
// ones or write new ones; show them one at a time or print them. Saved in this browser only.
(TT => {
  const LV = ['Easy', 'Medium', 'Hard'], KEY = id => 'myset:' + id, MAX = 40;
  const str = v => v == null ? '' : String(v);
  // Pure parts, tested in checks/myset.js.
  TT.myset = {
    // One generated question not already in the set, or null.
    draw(id, level, have = []) {
      const qm = TT.qmakers[id], seen = new Set(have.map(x => x.q)); if (!qm) return null;
      for (let t = 0; t < 60; t++) {
        let r = null; try { r = qm.make(level); } catch { }
        if (r && str(r.q).trim() && str(r.a).trim() && !seen.has(str(r.q))) return { q: str(r.q), a: str(r.a), lv: level, ch: (r.choices || []).map(str), svg: TT.worksheet ? TT.worksheet.safeSvg(r.svg) : '' };
      }
      return null;
    },
    // A harder one keeps its place in the list; at Hard it draws another Hard question.
    harder(id, set, i) { const n = this.draw(id, Math.min(3, (set[i].lv || 1) + 1), set); return n ? set.map((x, j) => j === i ? n : x) : null; },
    // Ready to use: a question and an answer; choices only when the answer is one of them.
    usable: set => set.filter(x => x.q.trim() && x.a.trim()).map(x => { const ch = x.ch.map(c => c.trim()).filter(Boolean); return { q: x.q, a: x.a, svg: x.svg || '', choices: ch.length > 1 && ch.includes(x.a.trim()) ? ch : null }; }),
    load: id => { const s = TT.store.get(KEY(id), []); return Array.isArray(s) ? s.slice(0, MAX).map(x => ({ q: str(x?.q), a: str(x?.a), lv: +x?.lv || 3, ch: Array.isArray(x?.ch) ? x.ch.map(str) : [], svg: TT.worksheet ? TT.worksheet.safeSvg(x?.svg) : '' })) : []; },
    save: (id, set) => TT.store.set(KEY(id), set)
  };
  if (typeof document === 'undefined') return;
  const M = TT.myset;

  M.open = id => {
    document.getElementById('msdlg')?.remove();
    const d = document.createElement('dialog'), name = TT.tools[id].name, gen = !!TT.qmakers[id];
    let set = M.load(id);
    d.id = 'msdlg'; d.className = 'wsdlg msdlg'; d.setAttribute('aria-label', 'My questions for ' + name);
    const say = t => { d.querySelector('#ms-msg').textContent = t; };
    const keep = () => M.save(id, set);
    const row = (x, i) => `<li class="card" data-i="${i}"><div class="row"><b>${i + 1}.</b><span class="note">${x.lv > 3 ? 'My own' : LV[x.lv - 1]}</span></div>${x.svg}
      <label>Question<textarea data-k="q" rows="3">${TT.esc(x.q)}</textarea></label><label>Answer<textarea data-k="a" rows="1">${TT.esc(x.a)}</textarea></label>
      <details${x.ch.length ? ' open' : ''}><summary>Choices (optional)</summary><textarea data-k="ch" rows="4" aria-label="Choices, one on each line" placeholder="One choice on each line. Include the right answer.">${TT.esc(x.ch.join('\n'))}</textarea></details>
      <div class="row">${gen ? '<button type="button" data-a="hard">Swap for a harder one</button>' : ''}<button type="button" data-a="copy">Duplicate</button><button type="button" data-a="del">Delete</button></div></li>`;
    const edit = () => {
      d.innerHTML = `<div class="row"><h2 class="grow">My questions: ${TT.esc(name)}</h2><button type="button" data-a="close">Close</button></div>
        <p class="note">Change the wording, numbers and answers, make them harder, or write your own. If you change a question, change its answer too. Saved in this browser only.</p>
        <div class="row">${gen ? `<select id="ms-lv" aria-label="Level to add">${LV.map((l, i) => `<option value="${i + 1}"${i === 2 ? ' selected' : ''}>${l}</option>`).join('')}</select><button type="button" data-a="add5">Add 5 questions</button>` : ''}<button type="button" class="pri" data-a="own">Write my own</button></div>
        <ol class="mslist">${set.map(row).join('') || '<li class="note">No questions yet.</li>'}</ol><p id="ms-msg" aria-live="polite"></p>
        <div class="row"><button type="button" class="pri" data-a="show">Show to class</button><button type="button" data-a="print">Print</button>${set.length ? '<button type="button" data-a="clear">Delete all</button>' : ''}</div>`;
    };
    const ready = () => { const u = M.usable(set); if (!u.length) say('Add a question with an answer first.'); else if (u.length < set.length) say(`${set.length - u.length} unfinished left out.`); return u; };
    const show = (list, i = 0, open = false) => {
      const x = list[i];
      d.innerHTML = `<div class="row"><span class="grow note">${i + 1} of ${list.length}</span><button type="button" data-a="back">Back to my questions</button></div>
        <div class="msq"><span class="wst">${TT.esc(x.q)}</span>${x.svg}${x.choices ? `<ol type="A">${x.choices.map(c => `<li>${TT.esc(c)}</li>`).join('')}</ol>` : ''}</div>
        <p class="big" aria-live="polite">${open ? TT.esc(x.a) : ''}</p><div class="row"><button type="button" data-a="prev"${i ? '' : ' disabled'}>Previous</button><button type="button" class="pri" data-a="ans">${open ? 'Hide answer' : 'Show answer'}</button><button type="button" data-a="next"${i + 1 < list.length ? '' : ' disabled'}>Next</button></div>`;
      step = a => a === 'ans' ? show(list, i, !open) : show(list, i + (a === 'next' ? 1 : -1));
    };
    let step = null, sure = false;
    d.addEventListener('input', e => { const li = e.target.closest('[data-i]'), k = e.target.dataset.k; if (li && k) { set[li.dataset.i][k] = k === 'ch' ? e.target.value.split('\n') : e.target.value; keep(); } });
    d.addEventListener('click', e => {
      const a = e.target.closest('[data-a]')?.dataset.a, i = +e.target.closest('[data-i]')?.dataset.i; if (!a) return;
      if (a !== 'clear') sure = false;
      if (a === 'close') return d.close();
      if (['prev', 'next', 'ans'].includes(a)) return step(a);
      if (a === 'back') return edit();
      if (a === 'show') { const u = ready(); if (u.length) show(u); return; }
      if (a === 'print') { const u = ready(); if (u.length) { d.close(); TT.worksheet.printHtml(TT.worksheet.sheet(name, u, true)); } return; }
      if (a === 'clear' && !sure) { sure = true; e.target.textContent = 'Really delete all?'; return; }
      let msg = '';
      if (a === 'clear') { set = []; sure = false; }
      if ((a === 'own' || a === 'copy' || a === 'add5') && set.length >= MAX) { say(`A set holds up to ${MAX} questions.`); return; }
      if (a === 'own') set.push({ q: '', a: '', lv: 4, ch: [], svg: '' });
      if (a === 'add5') { const lv = +d.querySelector('#ms-lv').value; let n = 0; for (; n < 5 && set.length < MAX; n++) { const q = M.draw(id, lv, set); if (!q) break; set.push(q); } if (n < 5) msg = n ? `Only ${n} more different questions were found.` : 'No more different questions at that level.'; }
      if (a === 'copy') set.splice(i + 1, 0, { ...set[i], ch: set[i].ch.slice() });
      if (a === 'del') set.splice(i, 1);
      if (a === 'hard') { const n = M.harder(id, set, i); if (n) set = n; else msg = 'No harder question was found. Try editing this one.'; }
      keep(); edit(); say(msg);
      if (a === 'own') d.querySelector('.mslist li:last-child textarea').focus();
    });
    document.body.append(d); edit(); d.showModal();
  };
})(globalThis.TT = globalThis.TT || {});
