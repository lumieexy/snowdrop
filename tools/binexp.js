(TT => {
  // ---- Pure logic (tested in checks/binexp.js) ----
  // The term in x^k of (a + bx)^n is C(n, k) × a^(n−k) × b^k. A negative b gives alternating signs.
  const C = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); };
  const nums = t => (String(t).replace(/−/g, '-').match(/-?\d+/g) || []).map(Number);
  const term = (a, b, n, k) => C(n, k) * a ** (n - k) * b ** k;
  const up = t => String(t).replace(/[0-9+\-nx]/g, c => ({ 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '+': '⁺', '-': '⁻', n: 'ⁿ', x: 'ˣ' })[c]);
  const sign = v => (v < 0 ? '−' : '+');
  const make = (rnd, lvl) => {
    const ri = (lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1));
    const n = lvl === 'easy' ? ri(4, 6) : ri(4, 7), k = ri(1, Math.min(3, n - 1));
    let a, b;
    if (lvl === 'easy') { a = 1; b = ri(1, 4); }
    else if (lvl === 'medium') { a = ri(1, 3); b = ri(2, 4); }
    else { a = ri(1, 3); b = -ri(1, 3); }
    const ans = term(a, b, n, k);
    const bShow = b < 0 ? `(${b.toString().replace('-', '−')}x)` : `${b}x`;
    const aShow = a === 1 ? '1' : `${a}`;
    const bAbs = Math.abs(b) === 1 ? '' : Math.abs(b);
    const xp = k === 1 ? 'x' : `x${up(k)}`;
    const hint = `The ${xp} term is C(${n}, ${k}) × (${aShow})${up(n - k)} × (${bShow})${up(k)}. Work out C(${n}, ${k}) first.`;
    const steps = [
      `The ${xp} term comes from choosing x ${k} times: C(${n}, ${k}) = ${C(n, k)}.`,
      `Powers: ${aShow}${up(n - k)} = ${a ** (n - k)} and (${bShow})${up(k)} gives ${b ** k}${b < 0 && k % 2 === 1 ? ' (an odd power of a negative number is negative)' : ''}.`,
      `Coefficient = ${C(n, k)} × ${a ** (n - k)} × ${b ** k} = ${ans}.`
    ];
    return { lvl, n, k, a, b, q: `In the expansion of (${a === 1 ? '1' : a} ${sign(b)} ${bAbs}x)${up(n)}, find the coefficient of ${xp}.`,
      answer: [ans], tol: 0, hint, steps };
  };
  const check = (q, t) => { const v = nums(t); return v.length >= 1 && v[0] === q.answer[0]; };
  // Pascal's triangle rows 0..m, as arrays of coefficients.
  const pascal = m => Array.from({ length: m + 1 }, (_, r) => Array.from({ length: r + 1 }, (_, k) => C(r, k)));
  TT.binExp = { C, term, make, check, pascal };

  // ---- Interface ----
  TT.tools.binexp = {
    name: 'Binomial expansion', subject: 'Maths', level: 'Sec 3–4',
    blurb: 'Find a coefficient in (a + bx)ⁿ, including negative terms. Move k through Pascal’s triangle to see each power of x.',
    mount(el) {
      let lvl = 'easy', q, wrong = 0, k = 1;
      el.innerHTML = `<style>.be-chip{min-height:40px;margin:2px}.be-ok{color:var(--ok);font-weight:700}.be-no{color:var(--bad);font-weight:700}
        .be-cell{font:600 15px Nunito,sans-serif}</style>
        <div role="group" aria-label="Level" id="be-lvl"></div>
        <section style="margin-top:10px;padding:10px;border-radius:14px;border:1px solid var(--line);background:var(--card)">
          <p><strong>Explore:</strong> the row of Pascal’s triangle for the power n gives the binomial coefficients. Move k to pick a term; the highlighted number is C(n, k).</p>
          <label for="be-k">k = <span id="be-kv"></span></label>
          <input id="be-k" type="range" min="0" max="7" step="1" value="1" style="width:100%;min-height:44px">
          <svg id="be-pic" viewBox="0 0 300 190" role="img" aria-label="Pascal's triangle with the row for this power highlighted" style="width:100%;max-width:420px;height:auto;color:inherit"></svg>
          <p id="be-read" aria-live="polite"></p>
        </section>
        <h3 id="be-q" style="margin-top:12px"></h3>
        <label for="be-a" style="display:block;margin-top:8px">Your answer</label>
        <input id="be-a" type="text" inputmode="numeric" autocomplete="off" style="width:100%;max-width:320px;min-height:44px">
        <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">
          <button id="be-hint" type="button">Give me a hint</button>
          <button id="be-chk" class="pri" type="button">Check</button>
          <button id="be-show" type="button" hidden>Show steps</button>
          <button id="be-new" type="button">Another one</button>
        </div>
        <p id="be-hi" class="note" style="margin-top:8px"></p>
        <p id="be-r" aria-live="polite" style="margin-top:10px"></p>
        <ol id="be-steps" style="padding-left:1.4em" hidden></ol>`;
      const $ = id => el.querySelector('#' + id);
      const chips = () => {
        $('be-lvl').innerHTML = ['easy', 'medium', 'hard'].map(l => `<button type="button" class="be-chip" data-k="${l}" aria-pressed="${l === lvl}">${l[0].toUpperCase() + l.slice(1)}</button>`).join('');
        $('be-lvl').querySelectorAll('button').forEach(b => b.onclick = () => { lvl = b.dataset.k; pick(); });
      };
      const pick = () => { q = TT.binExp.make(Math.random, lvl); wrong = 0; k = Math.min(1, q.n); $('be-k').max = q.n; $('be-k').value = k; draw(); chips(); };
      const draw = () => {
        $('be-q').textContent = q.q; $('be-a').value = ''; $('be-r').textContent = ''; $('be-r').className = '';
        $('be-hi').textContent = ''; $('be-hint').disabled = false; $('be-show').hidden = true; $('be-steps').hidden = true;
        $('be-steps').innerHTML = q.steps.map(s => `<li>${s}</li>`).join('');
        drawPic();
      };
      const drawPic = () => {
        $('be-kv').textContent = k;
        const rows = TT.binExp.pascal(q.n), m = q.n;
        let g = '';
        rows.forEach((row, r) => row.forEach((c, j) => {
          const x = 150 + (j - r / 2) * 34, y = 22 + r * 20;
          const hi = r === m, pick = hi && j === k;
          g += `<text class="be-cell" x="${x}" y="${y}" text-anchor="middle" style="fill:${pick ? 'var(--bad)' : hi ? 'var(--ok)' : 'currentColor'};${hi ? 'font-weight:700' : 'opacity:.55'}">${c}</text>`;
        }));
        $('be-pic').innerHTML = g;
        const c = TT.binExp.C(m, k);
        $('be-read').textContent = `Row ${m} of Pascal’s triangle. The ${k === 1 ? 'x' : 'x' + up(k)} term has coefficient C(${m}, ${k}) = ${c} times the powers of a and b.`;
      };
      $('be-k').oninput = () => { k = +$('be-k').value; drawPic(); };
      $('be-hint').onclick = () => { $('be-hi').textContent = q.hint; $('be-hint').disabled = true; };
      $('be-chk').onclick = () => {
        if (!$('be-a').value.trim()) { $('be-r').className = 'be-no'; $('be-r').textContent = 'Type an answer first.'; return; }
        if (TT.binExp.check(q, $('be-a').value)) { $('be-r').className = 'be-ok'; $('be-r').textContent = 'Correct! The working is below.'; $('be-steps').hidden = false; return; }
        wrong++; $('be-r').className = 'be-no'; $('be-r').textContent = 'Not yet. Check the sign and the powers, then try again.';
        if (wrong >= 2) $('be-show').hidden = false;
      };
      $('be-show').onclick = () => { $('be-steps').hidden = false; $('be-r').className = 'be-ok'; $('be-r').textContent = `The answer is ${q.answer[0]}.`; };
      $('be-new').onclick = pick;
      pick();
    }
  };
})(globalThis.TT = globalThis.TT || {});
