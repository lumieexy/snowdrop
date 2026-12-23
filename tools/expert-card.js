// Expert questions card: one card below each tool that has questions in expert-questions.json.
// The bank is fetched once, the first time any tool opens, so the first page load does not grow.
(TT => {
  // Only <b>, <sub> and <sup> pass through; every other character is escaped.
  TT.expertSafe = s => String(s).split(/(<\/?(?:b|sub|sup)>)/i).map((p, i) => i % 2 ? p.toLowerCase() : TT.esc(p)).join('');
  const plain = s => String(s).replace(/<[^>]*>/g, '');

  // Four options in a mixed order; ok marks the right one. rnd is injectable so tests are repeatable.
  TT.expertOptions = (q, rnd = Math.random) => {
    const all = [{ t: q.right, ok: true }, ...q.wrong.map(t => ({ t, ok: false }))];
    for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
    return all;
  };
  // Tapping option k: right or wrong, and the right answer to show.
  TT.expertJudge = (opts, k) => ({ ok: !!opts[k].ok, right: opts.find(o => o.ok).t });

  let bankP = null;
  TT.expertBank = () => bankP ||= fetch('expert-questions.json').then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json(); }).catch(() => ({}));

  TT.expertCard = (host, id) => TT.expertBank().then(bank => {
    const qs = bank[id];
    if (!qs || !qs.length || !host.isConnected || host.nextElementSibling?.classList.contains('expert-card')) return;
    const N = qs.length, card = document.createElement('div');
    card.className = 'card expert-card';
    let i = 0, score = 0, opts = null, answered = false;
    const esc = TT.esc, safe = TT.expertSafe;

    const draw = () => {
      if (i >= N) {
        card.innerHTML = `<b>Expert questions</b><p class="note">Sec 3 and 4 work. Use the tool above to find the answer.</p>
          <p class="ex-meta"><span>${N} of ${N}</span><span>Score ${score}</span></p>
          <p class="ex-end">You have been round all ${N} questions. Score: ${score} of ${N}.</p>
          <div class="row"><button type="button" class="pri ex-again">Go round again</button></div>`;
        return;
      }
      const q = qs[i];
      if (!opts) opts = TT.expertOptions(q);
      card.innerHTML = `<b>Expert questions</b><p class="note">Sec 3 and 4 work. Use the tool above to find the answer.</p>
        <p class="ex-meta"><span>${i + 1} of ${N}</span><span>Score ${score}</span></p>
        <p class="ex-topic">Topic: ${esc(q.topic)}</p>
        <p class="ex-q">${safe(q.q)}</p>
        <div class="ex-opts" role="group" aria-label="Answers">${opts.map((o, k) => {
          const tag = !answered ? '' : o.ok ? '<span class="ex-tag">Right answer</span>' : o.picked ? '<span class="ex-tag">Your answer</span>' : '';
          const cls = !answered ? '' : o.ok ? ' ok' : o.picked ? ' bad' : '';
          return `<button type="button" class="ex-opt${cls}" data-k="${k}"${answered ? ' disabled' : ''}>${safe(o.t)}${tag}</button>`;
        }).join('')}</div>
        <div class="ex-why" aria-live="polite">${answered ? feedback(q) : ''}</div>
        <div class="row"><button type="button" class="pri ex-next"${answered ? '' : ' disabled'}>Next question</button></div>`;
      if (answered) card.querySelector('.ex-next').focus();
    };
    const feedback = q => {
      const picked = opts.findIndex(o => o.picked);
      const right = opts.find(o => o.ok).t;
      return opts[picked].ok ? `<p><b>Right.</b> ${safe(q.why)}</p>` : `<p><b>Wrong.</b> The right answer is: ${safe(right)}.</p><p>${safe(q.why)}</p>`;
    };

    card.addEventListener('click', e => {
      const o = e.target.closest('.ex-opt'), next = e.target.closest('.ex-next'), again = e.target.closest('.ex-again');
      if (o && !answered) {
        const k = +o.dataset.k, r = TT.expertJudge(opts, k);
        opts[k].picked = true; answered = true; if (r.ok) score++;
        draw();
      } else if (next && answered) {
        i++; opts = null; answered = false; draw();
      } else if (again) {
        i = 0; score = 0; opts = null; answered = false; draw();
      }
    });
    draw();
    // Placed after the tool, not inside it, so the Draw layer over the tool does not cover its buttons.
    (host.parentElement?.classList.contains('ex-grid') ? host.parentElement : host).after(card);
  });
  // Used by the check: the plain text of an option, to test that the four options are really different.
  TT.expertPlain = plain;
})(globalThis.TT = globalThis.TT || {});
