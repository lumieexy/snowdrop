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
            <div class="row"><button class="pri" id="mn-chk">Check</button></div>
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
      const r = TT.rint;
      el.querySelectorAll('#mn-k button').forEach(b => b.onclick = () => {
        const k = b.dataset.k;
        el.querySelectorAll('#mn-k button').forEach(x => x.setAttribute('aria-pressed', x === b));
        if (k === 'make') { task = { k, want: r(2, 400) * 5 }; mat = []; $('mn-q').textContent = `Put exactly ${M.dollars(task.want)} on the mat.`; }
        if (k === 'count') { const n = r(3, 8); mat = Array.from({ length: n }, () => TT.pick(DEN.slice(2))); task = { k, want: M.total(mat) }; $('mn-q').textContent = 'How much money is on the mat?'; }
        if (k === 'change') {
          const cost = r(20, 1900) * 5, paid = DEN.slice(0, 5).reverse().find(d => d > cost);
          task = { k, cost, paid, want: paid - cost }; mat = [];
          $('mn-q').textContent = `A book costs ${M.dollars(cost)}. You pay with a ${M.fmt(paid)} note. Put the change on the mat.`;
        }
        $('mn-in').style.display = k === 'count' ? '' : 'none'; $('mn-a').value = ''; $('mn-r').textContent = ''; draw();
      });
      $('mn-chk').onclick = () => {
        if (!task) return;
        const out = (ok, m) => { $('mn-r').textContent = m; $('mn-r').className = ok ? 'ok' : 'bad'; };
        if (task.k === 'count') {
          const v = Math.round(parseFloat($('mn-a').value.replace(/[$,\s]/g, '')) * 100);
          const ok = v === task.want;
          out(ok, ok ? `Correct! ${M.dollars(task.want)}.` : 'Not yet. Add the notes, then the coins.');
          if (ok) { task = null; draw(); }
          return;
        }
        const t = M.total(mat), ok = t === task.want;
        if (task.k === 'make') return out(ok, ok ? `Correct! That makes ${M.dollars(t)}.` : `You have ${M.dollars(t)}. You need ${t < task.want ? 'more' : 'less'}.`);
        const steps = M.countUp(task.cost, task.paid).map(([a, b]) => `${M.dollars(a)} → ${M.dollars(b)} (+${M.fmt(b - a)})`).join(', ');
        out(ok, ok ? `Correct! ${M.dollars(task.paid)} − ${M.dollars(task.cost)} = ${M.dollars(task.want)}. Count up: ${steps}.` : `You gave ${M.dollars(t)}. Count up from the price: ${steps}.`);
      };
      draw();
    }
  };
})(globalThis.TT = globalThis.TT || {});
