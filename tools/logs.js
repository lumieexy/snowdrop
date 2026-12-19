(TT => {
  // ---- Pure logic (tested in checks/logs.js) ----
  // log base b of n = p means b^p = n. Laws: log A + log B = log AB, log A − log B = log (A/B).
  // Real superscripts and subscripts (Unicode), so the text reads as maths.
  const up = t => String(t).replace(/[0-9+\-nx]/g, c => ({ 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '+': '⁺', '-': '⁻', n: 'ⁿ', x: 'ˣ' })[c]);
  const dn = t => String(t).replace(/[0-9]/g, c => '₀₁₂₃₄₅₆₇₈₉'[c]);
  const nums = t => (String(t).replace(/−/g, '-').match(/-?\d+(\.\d+)?/g) || []).map(Number);
  const make = (rnd, lvl) => {
    const ri = (lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1));
    const b = [2, 3, 5, 10][ri(0, 3)];
    if (lvl === 'hard') {
      let n;
      do n = ri(5, 60); while (Number.isInteger(Math.log(n) / Math.log(b) + 1e-9));
      const x = Math.log(n) / Math.log(b);
      if (rnd() < 0.5) return { lvl, kind: 'eq', b, n, q: `Solve ${b}ˣ = ${n}. Give x to 2 decimal places.`, answer: [x], tol: 0.01,
        hint: `Take logs of both sides: x × log${dn(b)} = log ${n}.`,
        steps: [`Take logs of both sides: x × log ${b} = log ${n}.`, `x = log ${n} ÷ log${dn(b)} = ${x.toFixed(3)}, so x = ${x.toFixed(2)}.`] };
      const y = (x - 1) / 2;
      return { lvl, kind: 'eq', b, n, shape: 'lin', q: `Solve ${b}${up('2x+1')} = ${n}. Give x to 2 decimal places.`, answer: [y], tol: 0.01,
        hint: `Take logs first, then solve for 2x + 1, then for x.`,
        steps: [`Take logs: (2x + 1) × log${dn(b)} = log ${n}.`, `2x + 1 = log ${n} ÷ log${dn(b)} = ${x.toFixed(3)}.`, `So 2x = ${(x - 1).toFixed(3)} and x = ${y.toFixed(3)}, which is ${y.toFixed(2)}.`] };
    }
    if (lvl === 'medium') {
      const p = ri(1, b === 10 ? 3 : 4), r = ri(1, b === 10 ? 2 : 3), M = b ** p, N = b ** r;
      if (rnd() < 0.5) return { lvl, kind: 'law', b, q: `Without a calculator, evaluate log${dn(b)} ${M} + log${dn(b)} ${N}.`, answer: [p + r], tol: 0.001,
        hint: 'Add logs with the same base: log A + log B = log (AB).',
        steps: [`log${dn(b)} ${M} = ${p}, because ${b}${up(p)} = ${M}.`, `log${dn(b)} ${N} = ${r}, because ${b}^${r} = ${N}.`, `So the sum is ${p} + ${r} = ${p + r}.`, `The law gives log${dn(b)} ${M * N} = ${p + r}.`] };
      return { lvl, kind: 'law', b, q: `Without a calculator, evaluate log${dn(b)} ${M * N} − log${dn(b)} ${N}.`, answer: [p], tol: 0.001,
        hint: 'Subtract logs with the same base: log A − log B = log (A/B).',
        steps: [`The law gives log${dn(b)} ${M * N} − log${dn(b)} ${N} = log${dn(b)} ${(M * N) / N}.`, `${(M * N) / N} = ${b}${up(p)}, so the answer is ${p}.`] };
    }
    const p = ri(1, b === 10 ? 4 : b === 2 ? 9 : 5), n = b ** p;
    if (rnd() < 0.5) return { lvl, kind: 'log', b, n, q: `Find log${dn(b)} ${n}.`, answer: [p], tol: 0.001,
      hint: `Ask: ${b} to what power gives ${n}?`,
      steps: [`${b}${up(p)} = ${n}.`, `So log${dn(b)} ${n} = ${p}.`] };
    return { lvl, kind: 'solve', b, n, q: `Solve ${b}ˣ = ${n}.`, answer: [p], tol: 0.001,
      hint: `Write ${n} as a power of ${b}.`,
      steps: [`${n} = ${b}${up(p)}.`, `So x = ${p}.`] };
  };
  const check = (q, t) => {
    const v = nums(t);
    return v.length >= q.answer.length && q.answer.every((x, i) => Math.abs(v[i] - x) <= q.tol);
  };
  // Graph of y = b^x with a horizontal line at height n: where they meet gives x = log base b of n.
  const ticks = (X, Y) => {
    let t = '';
    for (let v = -1; v <= 4; v++) if (v !== 0) t += `<text x="${X(v)}" y="${Y(0) + 12}" text-anchor="middle" style="fill:currentColor;font-size:10px">${v}</text>`;
    for (let v = 10; v <= 60; v += 10) t += `<text x="${X(0) - 4}" y="${Y(v) + 3}" text-anchor="end" style="fill:currentColor;font-size:10px">${v}</text>`;
    return t + `<text x="${X(4.5)}" y="${Y(0) - 5}" text-anchor="end" style="fill:currentColor;font-size:11px">x</text>`
      + `<text x="${X(0) + 5}" y="${Y(60) + 4}" style="fill:currentColor;font-size:11px">y</text>`;
  };
  const graph = (b, n) => {
    const X = x => 30 + (x + 1) / 5.5 * 260, Y = y => 180 - y / 60 * 160;
    let d = '', pen = false;
    for (let i = 0; i <= 120; i++) {
      const x = -1 + 5.5 * i / 120, y = b ** x;
      if (y > 60) { pen = false; continue; }
      d += (pen ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(y).toFixed(1); pen = true;
    }
    const xl = Math.log(n) / Math.log(b);
    return `<line x1="${X(-1)}" y1="${Y(0)}" x2="${X(4.5)}" y2="${Y(0)}" style="stroke:currentColor;stroke-opacity:.4"/>`
      + `<line x1="${X(0)}" y1="${Y(0)}" x2="${X(0)}" y2="${Y(60)}" style="stroke:currentColor;stroke-opacity:.4"/>`
      + `<path d="${d}" style="fill:none;stroke:var(--ok);stroke-width:2"/>`
      + `<line x1="${X(-1)}" y1="${Y(n)}" x2="${X(4.5)}" y2="${Y(n)}" style="stroke:var(--bad);stroke-dasharray:4 3"/>`
      + `<line x1="${X(xl)}" y1="${Y(n)}" x2="${X(xl)}" y2="${Y(0)}" style="stroke:var(--bad);stroke-dasharray:4 3"/>`
      + `<circle cx="${X(xl)}" cy="${Y(n)}" r="4" style="fill:var(--bad)"/>`
      + ticks(X, Y);
  };
  TT.logs = { make, check, nums, graph };

  // ---- Interface ----
  TT.tools.logs = {
    name: 'Logs and exponentials', subject: 'Maths', level: 'Sec 3–4',
    blurb: 'Log base b of n means b to what power gives n. Move n on the graph to see where the log comes from, then use the laws of logs.',
    mount(el) {
      let lvl = 'easy', q, wrong = 0, n = 8;
      el.innerHTML = `<style>.lg-chip{min-height:40px;margin:2px}.lg-ok{color:var(--ok);font-weight:700}.lg-no{color:var(--bad);font-weight:700}</style>
        <div role="group" aria-label="Level" id="lg-lvl"></div>
        <section style="margin-top:10px;padding:10px;border-radius:14px;border:1px solid var(--line);background:var(--card)">
          <p><strong>Explore:</strong> move n. The red point is where the curve reaches height n. Read its x-value from the axis, then use the logs to find it exactly.</p>
          <label for="lg-n">n = <span id="lg-nv"></span></label>
          <input id="lg-n" type="range" min="1" max="60" step="1" value="8" style="width:100%;min-height:44px">
          <svg id="lg-pic" viewBox="0 0 300 200" role="img" aria-label="Graph of b to the x with a horizontal line at n" style="width:100%;max-width:420px;height:auto;color:inherit"></svg>
          <p id="lg-read" aria-live="polite"></p>
        </section>
        <h3 id="lg-q" style="margin-top:12px"></h3>
        <label for="lg-a" style="display:block;margin-top:8px">Your answer</label>
        <input id="lg-a" type="text" inputmode="decimal" autocomplete="off" style="width:100%;max-width:320px;min-height:44px">
        <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">
          <button id="lg-hint" type="button">Give me a hint</button>
          <button id="lg-chk" class="pri" type="button">Check</button>
          <button id="lg-show" type="button" hidden>Show steps</button>
          <button id="lg-new" type="button">Another one</button>
        </div>
        <p id="lg-hi" class="note" style="margin-top:8px"></p>
        <p id="lg-r" aria-live="polite" style="margin-top:10px"></p>
        <ol id="lg-steps" style="padding-left:1.4em" hidden></ol>`;
      const $ = id => el.querySelector('#' + id);
      const chips = () => {
        $('lg-lvl').innerHTML = ['easy', 'medium', 'hard'].map(l => `<button type="button" class="lg-chip" data-k="${l}" aria-pressed="${l === lvl}">${l[0].toUpperCase() + l.slice(1)}</button>`).join('');
        $('lg-lvl').querySelectorAll('button').forEach(b => b.onclick = () => { lvl = b.dataset.k; pick(); });
      };
      const pick = () => { q = TT.logs.make(Math.random, lvl); wrong = 0; draw(); chips(); };
      const draw = () => {
        $('lg-q').textContent = q.q; $('lg-a').value = ''; $('lg-r').textContent = ''; $('lg-r').className = '';
        $('lg-hi').textContent = ''; $('lg-hint').disabled = false; $('lg-show').hidden = true; $('lg-steps').hidden = true;
        $('lg-steps').innerHTML = q.steps.map(s => `<li>${s}</li>`).join('');
        drawPic();
      };
      const drawPic = () => {
        $('lg-nv').textContent = n;
        const b = q.b || 10;
        $('lg-pic').innerHTML = TT.logs.graph(b, n);
        $('lg-read').textContent = n === q.n
          ? `The curve is y = ${b}ˣ. The height ${n} is the number in your question, so find its x-value yourself. Try another height to explore.`
          : `The curve is y = ${b}ˣ. At height n = ${n}, x ≈ ${(Math.log(n) / Math.log(b)).toFixed(2)}.`;
      };
      $('lg-n').oninput = () => { n = +$('lg-n').value; drawPic(); };
      $('lg-hint').onclick = () => { $('lg-hi').textContent = q.hint; $('lg-hint').disabled = true; };
      $('lg-chk').onclick = () => {
        if (!$('lg-a').value.trim()) { $('lg-r').className = 'lg-no'; $('lg-r').textContent = 'Type an answer first.'; return; }
        if (TT.logs.check(q, $('lg-a').value)) { $('lg-r').className = 'lg-ok'; $('lg-r').textContent = 'Correct! The working is below.'; $('lg-steps').hidden = false; return; }
        wrong++; $('lg-r').className = 'lg-no'; $('lg-r').textContent = 'Not yet. Check the power and try again.';
        if (wrong >= 2) $('lg-show').hidden = false;
      };
      $('lg-show').onclick = () => { $('lg-steps').hidden = false; $('lg-r').className = 'lg-ok'; $('lg-r').textContent = `The answer is ${q.answer.map(v => +v.toFixed(3)).join(', ')}.`; };
      $('lg-new').onclick = pick;
      pick();
    }
  };
})(globalThis.TT = globalThis.TT || {});
