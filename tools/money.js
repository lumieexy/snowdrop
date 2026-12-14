(TT => {
  // Singapore money in cents. Greedy change is exact for this set, and every amount must be a multiple of 5¢.
  const DEN = [10000, 5000, 1000, 500, 200, 100, 50, 20, 10, 5];
  TT.mn = {
    DEN,
    fmt: c => c < 100 ? c + '¢' : '$' + (c % 100 ? (c / 100).toFixed(2) : c / 100),
    dollars: c => '$' + (c / 100).toFixed(2),
    // Fewest coins and notes: [[den, count], ...], biggest first. null if not a multiple of 5¢.
    make(c) {
      if (c < 0 || c % 5) return null;
      const out = [];
      for (const d of DEN) if (c >= d) { out.push([d, Math.floor(c / d)]); c %= d; }
      return out;
    },
    total: items => items.reduce((a, d) => a + d, 0),
    change(cost, paid) { if (paid < cost) return null; const c = paid - cost; return { c, pieces: TT.mn.make(c) }; },
    // Count up from the cost to the amount paid, one friendly stop at a time: to the next 10¢, $1, $5, $10…
    countUp(cost, paid) {
      const stops = [10, 50, 100, 500, 1000, 5000, 10000], out = []; let at = cost;
      for (const s of stops) { const nx = Math.min(paid, Math.ceil(at / s) * s); if (nx > at) { out.push([at, nx]); at = nx; } }
      if (at < paid) out.push([at, paid]);
      return out;
    },
    // A task for mode k ('make' | 'count' | 'change') at lv 1 Easy, 2 Medium (today's), 3 Hard.
    // t = question; want = answer in cents; mat = coins to show (count). key = the typed answer that is accepted.
    makeQ(k, lv = 2) {
      const r = TT.rint, M = TT.mn, P = TT.pick;
      let q;
      if (lv === 3) { const i = r(0, M.hard[k].length - 1); q = { ...M.hard[k][i](), kind: i }; }
      else if (k === 'make') { q = { k, want: lv === 1 ? r(1, 20) * 50 : r(2, 400) * 5 }; q.t = `Put exactly ${M.dollars(q.want)} on the mat.`; }
      else if (k === 'count') { const n = lv === 1 ? r(2, 4) : r(3, 8), mat = Array.from({ length: n }, () => P(lv === 1 ? DEN.slice(2, -1) : DEN.slice(2))); q = { k, mat, want: M.total(mat), t: 'How much money is on the mat?' }; }
      else {
        const cost = lv === 1 ? r(1, 9) * 100 + P([0, 50]) : r(20, 1900) * 5, paid = lv === 1 ? 1000 : DEN.slice(0, 5).reverse().find(d => d > cost);
        q = { k, cost, paid, want: paid - cost, t: `A book costs ${M.dollars(cost)}. You pay with a ${M.fmt(paid)} note. Put the change on the mat.` };
      }
      q.key = (q.want / 100).toFixed(2);
      return q;
    },
    // Hard kinds from explicit cents; every answer is a multiple of 5¢.
    hardQ: {
      left: (has, spent) => ({ k: 'make', want: has - spent, t: `Ali has ${TT.mn.dollars(has)}. He buys a pen for ${TT.mn.dollars(spent)}. Put the money he has left on the mat.`, why: `${TT.mn.dollars(has)} − ${TT.mn.dollars(spent)} = ${TT.mn.dollars(has - spent)}` }),
      times: (n, each) => ({ k: 'make', want: n * each, t: `One pencil costs ${TT.mn.dollars(each)}. Put the cost of ${n} pencils on the mat.`, why: `${n} × ${TT.mn.dollars(each)} = ${TT.mn.dollars(n * each)}` }),
      share: (n, each) => ({ k: 'make', want: each, t: `${TT.mn.dollars(n * each)} is shared equally among ${n} children. Put one child's share on the mat.`, why: `${TT.mn.dollars(n * each)} ÷ ${n} = ${TT.mn.dollars(each)}` }),
      count: mat => ({ k: 'count', mat, want: TT.mn.total(mat), t: 'How much money is on the mat?' }),
      more: (mat, goal) => ({ k: 'count', mat, want: goal - TT.mn.total(mat), t: `How much more money is needed to make ${TT.mn.dollars(goal)}?`, why: `${TT.mn.dollars(goal)} − ${TT.mn.dollars(TT.mn.total(mat))} = ${TT.mn.dollars(goal - TT.mn.total(mat))}` }),
      multi: (n, each, pen, paid) => ({ k: 'change', want: paid - n * each - pen, t: `You buy ${n} books at ${TT.mn.dollars(each)} each and a pen at ${TT.mn.dollars(pen)}. You pay with a ${TT.mn.fmt(paid)} note. Put the change on the mat.`, why: `Cost ${n} × ${TT.mn.dollars(each)} + ${TT.mn.dollars(pen)} = ${TT.mn.dollars(n * each + pen)}; change ${TT.mn.dollars(paid)} − ${TT.mn.dollars(n * each + pen)} = ${TT.mn.dollars(paid - n * each - pen)}` }),
      price: (paid, change) => ({ k: 'change', want: paid - change, t: `Mei paid for a toy with a ${TT.mn.fmt(paid)} note and got ${TT.mn.dollars(change)} change. Put the price of the toy on the mat.`, why: `${TT.mn.dollars(paid)} − ${TT.mn.dollars(change)} = ${TT.mn.dollars(paid - change)}` })
    },
    // {ok, msg}: raw is the typed total (count), onMat the cents on the mat (make, change).
    checkQ(q, raw, onMat) {
      const M = TT.mn, why = q.why ? ` ${q.why}.` : '';
      if (q.k === 'count') {
        const v = Math.round(parseFloat(String(raw).replace(/[$,\s]/g, '')) * 100), ok = v === q.want;
        return { ok, msg: ok ? `Correct! ${M.dollars(q.want)}.` + why : q.why ? 'Not yet. Find the total on the mat first.' : 'Not yet. Add the notes, then the coins.' };
      }
      const t = onMat, ok = t === q.want;
      if (q.why) return { ok, msg: ok ? `Correct! ${M.dollars(t)}.` + why : `You have ${M.dollars(t)} on the mat. You need ${t < q.want ? 'more' : 'less'}.` };
      if (q.k === 'make') return { ok, msg: ok ? `Correct! That makes ${M.dollars(t)}.` : `You have ${M.dollars(t)}. You need ${t < q.want ? 'more' : 'less'}.` };
      const steps = M.countUp(q.cost, q.paid).map(([a, b]) => `${M.dollars(a)} → ${M.dollars(b)} (+${M.fmt(b - a)})`).join(', ');
      return { ok, msg: ok ? `Correct! ${M.dollars(q.paid)} − ${M.dollars(q.cost)} = ${M.dollars(q.want)}. Count up: ${steps}.` : `You gave ${M.dollars(t)}. Count up from the price: ${steps}.` };
    }
  };
  {
    const r = TT.rint, P = TT.pick, H = TT.mn.hardQ;
    TT.mn.hard = {
      make: [
        () => { const has = r(800, 2000) * 5, spent = r(60, has / 5 - 20) * 5; return H.left(has, spent); },
        () => H.times(r(3, 9), r(9, 60) * 5),
        () => H.share(P([3, 4, 5, 6]), r(30, 400) * 5)
      ],
      count: [
        () => H.count(Array.from({ length: r(8, 14) }, () => P(DEN))),
        () => { const mat = Array.from({ length: r(4, 7) }, () => P(DEN.slice(3))), t = TT.mn.total(mat); return H.more(mat, (Math.floor(t / 1000) + 1 + r(0, 2)) * 1000); }
      ],
      change: [
        () => { const n = r(2, 4), each = r(100, 400) * 5, pen = r(10, 99) * 5, paid = [5000, 10000].find(d => d > n * each + pen); return H.multi(n, each, pen, paid); },
        () => { const paid = P([1000, 5000, 10000]); return H.price(paid, r(1, paid / 5 - 1) * 5); }
      ]
    };
  }
  // Printable: the mat becomes a written list, "put ... on the mat" becomes a question, and plain "make" asks for the fewest notes and coins.
  TT.qmakers.money = {
    make(lv) {
      const M = TT.mn, q = M.makeQ(TT.pick(['make', 'count', 'change']), lv);
      const list = q.mat && q.mat.slice().sort((a, b) => b - a).map(M.fmt), and = l => l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1];
      if (q.mat) return { q: q.why ? `You have ${and(list)}. ${q.t}` : `Add up ${and(list)}. How much money is that?`, a: M.dollars(q.want) };
      if (q.k === 'make' && !q.why) return { q: `Make exactly ${M.dollars(q.want)} with the fewest notes and coins. Which ones do you use?`, a: M.make(q.want).flatMap(([d, n]) => Array(n).fill(M.fmt(d))).join(' + ') };
      const t = q.t.replace(' Put the change on the mat.', ' How much change do you get?').replace('Put the money he has left on the mat.', 'How much money does he have left?').replace(/Put (.+) on the mat\.$/, 'What is $1?');
      return { q: t, a: M.dollars(q.want) };
    }
  };
  const isNote = d => d >= 200;
  const pic = d => {
    const t = TT.mn.fmt(d);
    if (isNote(d)) {
      const c = { 200: '#8e5bc5', 500: '#2e9d5b', 1000: '#d9433b', 5000: '#3a74c9', 10000: '#e08a1e' }[d];
      return `<svg width="96" height="48" viewBox="0 0 96 48" aria-label="${t} note"><rect x="1" y="1" width="94" height="46" rx="5" fill="${c}" stroke="#14161f" stroke-width="2"/><rect x="6" y="6" width="84" height="36" rx="3" fill="none" stroke="#fff" stroke-opacity=".6"/><circle cx="72" cy="24" r="12" fill="#fff" fill-opacity=".35"/><text x="30" y="30" font-family="Fredoka,sans-serif" font-size="20" font-weight="600" fill="#fff" text-anchor="middle">${t}</text></svg>`;
    }
    const r = { 5: 15, 10: 17, 20: 20, 50: 23, 100: 22 }[d], gold = d === 100, s = 2 * r + 4;
    return `<svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" aria-label="${t} coin"><circle cx="${s / 2}" cy="${s / 2}" r="${r}" fill="${gold ? '#e3b23c' : '#c9ccd3'}" stroke="#14161f" stroke-width="2"/><circle cx="${s / 2}" cy="${s / 2}" r="${r - 4}" fill="none" stroke="#14161f" stroke-opacity=".35"/><text x="${s / 2}" y="${s / 2 + 5}" font-family="Fredoka,sans-serif" font-size="${r > 18 ? 14 : 12}" font-weight="600" fill="#14161f" text-anchor="middle">${t}</text></svg>`;
  };

  TT.tools.money = {
    name: 'Money', subject: 'Maths', level: 'P1–P4', blurb: 'Singapore coins and notes: make amounts, count money and give change.',
    mount(el) {
      let mat = [500, 200, 50, 20], task = null, drag = null;
      el.innerHTML = `
      <style>
        .mn-tray,.mn-mat{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:10px;border-radius:14px}
        .mn-tray{border:2px dashed var(--line)}
        .mn-mat{min-height:180px;background:var(--soft);border:2px solid var(--line);align-content:flex-start}
        .mn-mat.hot{border-color:var(--blue);border-style:dashed}
        .mn-tray [data-d],.mn-mat [data-i]{cursor:grab;touch-action:none;display:inline-flex}
        .mn-ghost{position:fixed;pointer-events:none;z-index:50;transform:translate(-50%,-50%);opacity:.85}
      </style>
      <div class="split">
        <div>
          <p class="note">Drag coins and notes onto the mat (or tap them). Drag one off the mat to take it back.</p>
          <div class="mn-tray" id="mn-tray" aria-label="Coins and notes">${DEN.slice().reverse().map(d => `<span data-d="${d}" role="button" tabindex="0">${pic(d)}</span>`).join('')}</div>
          <p><b>Mat</b></p>
          <div class="mn-mat" id="mn-mat" aria-label="Money mat"></div>
          <div class="row"><button id="mn-tidy">Swap for fewest pieces</button><button id="mn-clr">Clear mat</button></div>
        </div>
        <div class="panel">
          <div class="big" id="mn-t" aria-live="polite"></div>
          <ul class="facts" id="mn-f"></ul>
          <div class="card">
            <b>Challenge</b>
            <div class="seg" id="mn-k"><button data-k="make">Make an amount</button><button data-k="count">Count money</button><button data-k="change">Give change</button></div>
            <p id="mn-q">Pick a challenge.</p>
            <div class="row" id="mn-in" style="display:none"><label for="mn-a" style="margin:0">Total ($)</label><input id="mn-a" inputmode="decimal" placeholder="e.g. 7.85"></div>
            <div class="row"><button class="pri" id="mn-chk">Check</button>${TT.levelSel('mn')}</div>
            <p id="mn-r" aria-live="polite"></p>
          </div>
        </div>
      </div>`;
      const $ = id => el.querySelector('#' + id), M = TT.mn;
      const draw = () => {
        mat.sort((a, b) => b - a);
        $('mn-mat').innerHTML = mat.map((d, i) => `<span data-i="${i}">${pic(d)}</span>`).join('') || '<span class="note">Empty mat</span>';
        const t = M.total(mat), counted = []; let run = 0;
        mat.forEach(d => { run += d; counted.push(M.dollars(run)); });
        $('mn-t').textContent = task && task.k === 'count' ? 'Total: ?' : `Total: ${M.dollars(t)}`;
        const best = M.make(t) || [], nBest = best.reduce((a, x) => a + x[1], 0);
        $('mn-f').innerHTML = task && task.k === 'count' ? '<li>Count the notes first, then the coins, biggest to smallest.</li>' : [
          mat.length ? `Count on from the biggest: ${counted.slice(0, 12).join(', ')}${counted.length > 12 ? ' …' : ''}.` : 'Put some money on the mat.',
          `${M.dollars(t)} is ${Math.floor(t / 100)} dollar${Math.floor(t / 100) === 1 ? '' : 's'} and ${t % 100} cents. 100¢ = $1.`,
          nBest < mat.length ? `You could make this with only ${nBest} piece${nBest === 1 ? '' : 's'}: ${best.map(([d, n]) => `${n} × ${M.fmt(d)}`).join(', ')}.` : 'This is already the fewest pieces possible.'
        ].map(s => `<li>${s}</li>`).join('');
      };
      const add = d => { if (mat.length < 40) mat.push(d); draw(); };
      $('mn-tray').addEventListener('keydown', e => { const s = e.target.closest('[data-d]'); if (s && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); add(+s.dataset.d); } });
      // Pointer drag with a ghost; a short tap with no movement counts as a click.
      el.addEventListener('pointerdown', e => {
        const s = e.target.closest('[data-d],[data-i]'); if (!s || !el.contains(s)) return;
        e.preventDefault();
        const g = document.createElement('div'); g.className = 'mn-ghost'; g.innerHTML = s.innerHTML; el.appendChild(g);
        drag = { d: s.dataset.d ? +s.dataset.d : null, i: s.dataset.i ? +s.dataset.i : null, g, x: e.clientX, y: e.clientY, moved: false };
        mv(e);
      });
      const overMat = e => { const t = document.elementFromPoint(e.clientX, e.clientY); return !!(t && t.closest('#mn-mat')); };
      const mv = e => {
        if (!drag) return;
        if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 6) drag.moved = true;
        drag.g.style.left = e.clientX + 'px'; drag.g.style.top = e.clientY + 'px';
        $('mn-mat').classList.toggle('hot', overMat(e));
      };
      const up = e => {
        if (!el.isConnected) { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); return; }
        if (!drag) return;
        const { d, i, g, moved } = drag; g.remove(); drag = null; $('mn-mat').classList.remove('hot');
        if (d != null && (!moved || overMat(e))) add(d);
        else if (i != null && (!moved || !overMat(e))) { mat.splice(i, 1); draw(); }
      };
      window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
      $('mn-tidy').onclick = () => { mat = (M.make(M.total(mat)) || []).flatMap(([d, n]) => Array(n).fill(d)); draw(); };
      $('mn-clr').onclick = () => { mat = []; draw(); };
      el.querySelectorAll('#mn-k button').forEach(b => b.onclick = () => {
        const k = b.dataset.k;
        el.querySelectorAll('#mn-k button').forEach(x => x.setAttribute('aria-pressed', x === b));
        task = M.makeQ(k, TT.level('mn')); mat = task.mat ? [...task.mat] : [];
        $('mn-q').textContent = task.t;
        $('mn-in').style.display = k === 'count' ? '' : 'none'; $('mn-a').value = ''; $('mn-r').textContent = ''; draw();
      });
      $('mn-chk').onclick = () => {
        if (!task) return;
        const res = M.checkQ(task, $('mn-a').value, M.total(mat));
        $('mn-r').textContent = res.msg; $('mn-r').className = res.ok ? 'ok' : 'bad';
        if (res.ok && task.k === 'count') { task = null; draw(); }
      };
      draw();
    }
  };
})(globalThis.TT = globalThis.TT || {});
