(TT => {
  // ---- Pure logic (tested in checks/linearlaw.js) ----
  // y = k xⁿ  →  lg y = n lg x + lg k: a straight line of gradient n and intercept lg k on lg–lg axes.
  // y = a bˣ  →  lg y = x lg b + lg a: a straight line of gradient lg b and intercept lg a on lg y against x.
  const lg = v => Math.log10(v);
  const nums = t => (String(t).replace(/−/g, '-').match(/-?\d+(\.\d+)?/g) || []).map(Number);
  const make = (rnd, lvl) => {
    const ri = (lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1));
    if (lvl === 'hard') {
      const a = ri(1, 5), b = [2, 3, 4][ri(0, 2)], xs = [0, 1, 2, 3];
      const pts = xs.map(x => ({ x, y: +(a * b ** x).toFixed(2) })), yrg = [Math.min(...pts.map(p => lg(p.y))) - 0.3, Math.max(...pts.map(p => lg(p.y))) + 0.3];
      return { lvl, kind: 'exp', pts, xs, a, b, X: [-0.2, 3.2], Y: yrg,
        q: 'The table shows points on y = a bˣ. Plot lg y against x, draw the straight line, and read its gradient and intercept. Give b (from the gradient, lg b) and then a (from the intercept, lg a), separated by a comma.',
        answer: [b, a], tol: [0.05, 0.1],
        hint: 'Take logs: lg y = x lg b + lg a. The gradient is lg b, so b is 10 to the power of the gradient.',
        steps: [`Take logs: lg y = x × lg b + lg a. This is a straight line with gradient lg b and intercept lg a.`,
          `Gradient = lg b = ${lg(b).toFixed(3)}, so b = ${b}.`, `Intercept = lg a = ${lg(a).toFixed(3)}, so a = ${a}.`] };
    }
    const n = [-2, -1, 0.5, 2, 3][ri(0, 4)], k = ri(2, 5), xs = [1, 2, 4, 8];
    const pts = xs.map(x => ({ x, y: +(k * x ** n).toFixed(3) }));
    const lgk = lg(k);
    const yr = ps => { const v = ps.map(p => lg(p.y)); return [Math.min(...v) - 0.3, Math.max(...v) + 0.3]; };
    if (lvl === 'medium') return { lvl, kind: 'pow2', pts, xs, n, k, X: [-0.2, 1.1], Y: yr(pts), q: `The table shows points on y = kxⁿ. Plot lg y against lg x, draw the straight line, and read its gradient n and intercept lg k. Give n to 1 decimal place and k to 1 decimal place, separated by a comma.`,
      answer: [n, k], tol: [0.05, 0.1], hint: 'Take logs: lg y = n lg x + lg k. The gradient is n, and k is 10 to the power of the intercept.',
      steps: [`Take logs: lg y = n × lg x + lg k. This is a straight line with gradient n and intercept lg k.`,
        `Gradient = n = ${n}.`, `Intercept = lg k = ${lgk.toFixed(3)}, so k = ${k}.`] };
    return { lvl, kind: 'pow', pts, xs, n, k, X: [-0.2, 1.1], Y: yr(pts), q: `The table shows points on y = kxⁿ. Plot lg y against lg x, draw the straight line, and read its gradient. Give the gradient n to 1 decimal place.`,
      answer: [n], tol: [0.05], hint: 'Take logs: lg y = n lg x + lg k. The gradient of the line is n.',
      steps: [`Take logs: lg y = n × lg x + lg k. This is a straight line with gradient n.`, `Gradient = n = ${n}.`] };
  };
  const check = (q, t) => {
    const v = nums(t);
    return v.length >= q.answer.length && q.answer.every((x, i) => Math.abs(v[i] - x) <= q.tol[i]);
  };
  // Plot the data (as lg y against lg x, or lg y against x) and the reader's line with gradient m and intercept c.
  const plot = (q, m, c) => {
    const X = v => 40 + (v - q.X[0]) / (q.X[1] - q.X[0]) * 240, Y = v => 180 - (v - q.Y[0]) / (q.Y[1] - q.Y[0]) * 160;
    const px = p => (q.kind === 'exp' ? p.x : lg(p.x)), py = p => lg(p.y);
    const x0 = q.X[0], x1 = q.X[1];
    let g = `<line x1="${X(x0)}" y1="${Y(0)}" x2="${X(x1)}" y2="${Y(0)}" style="stroke:currentColor;stroke-opacity:.4"/>`
      + `<line x1="${X(0)}" y1="${Y(q.Y[0])}" x2="${X(0)}" y2="${Y(q.Y[1])}" style="stroke:currentColor;stroke-opacity:.4"/>`
      + `<line x1="${X(x0)}" y1="${Y(m * x0 + c)}" x2="${X(x1)}" y2="${Y(m * x1 + c)}" style="stroke:var(--bad);stroke-dasharray:5 3;stroke-width:1.5"/>`;
    // Axis numbers: lg values at steps of 0.5 (whole numbers for x in the exponential form), whole numbers for lg y.
    const xs = q.kind === 'exp' ? [0, 1, 2, 3] : [0, 0.5, 1];
    xs.forEach(v => { g += `<text x="${X(v)}" y="${Y(0) + 12}" text-anchor="middle" style="fill:currentColor;font-size:10px">${v}</text>`; });
    for (let v = Math.ceil(q.Y[0]); v <= q.Y[1]; v++) g += `<text x="${X(0) - 4}" y="${Y(v) + 3}" text-anchor="end" style="fill:currentColor;font-size:10px">${v}</text>`;
    g += `<text x="${X(x1) - 4}" y="${Y(0) - 6}" text-anchor="end" style="fill:currentColor;font-size:11px">${q.kind === 'exp' ? 'x' : 'lg x'}</text>`
      + `<text x="${X(0) + 5}" y="${Y(q.Y[1]) + 10}" style="fill:currentColor;font-size:11px">${q.kind === 'exp' ? 'lg y' : 'lg y'}</text>`;
    q.pts.forEach(p => { g += `<circle cx="${X(px(p))}" cy="${Y(py(p))}" r="4.5" style="fill:var(--ok)"/>`; });
    return g;
  };
  TT.linearLaw = { make, check, plot, nums, lg };

  // ---- Interface ----
  TT.tools.linearlaw = {
    name: 'Linear law', subject: 'Maths', level: 'Sec 3–4',
    blurb: 'Draw the straight line for a power or exponential law on the graph, then read its gradient and intercept to find n, k, a or b.',
    mount(el) {
      let lvl = 'easy', q, wrong = 0, m = 1, c = 0;
      el.innerHTML = `<style>.lw-chip{min-height:40px;margin:2px}.lw-ok{color:var(--ok);font-weight:700}.lw-no{color:var(--bad);font-weight:700}</style>
        <div role="group" aria-label="Level" id="lw-lvl"></div>
        <section style="margin-top:10px;padding:10px;border-radius:14px;border:1px solid var(--line);background:var(--card)">
          <p><strong>Draw the line:</strong> the green dots are the table points. Move the gradient and intercept until the red dashed line goes through them.</p>
          <label for="lw-m">Gradient m = <span id="lw-mv"></span></label>
          <input id="lw-m" type="range" min="-3" max="4" step="0.05" value="1" style="width:100%;min-height:44px">
          <label for="lw-c">Intercept c = <span id="lw-cv"></span></label>
          <input id="lw-c" type="range" min="-3" max="3" step="0.05" value="0" style="width:100%;min-height:44px">
          <svg id="lw-pic" viewBox="0 0 300 200" role="img" aria-label="Points of lg y against lg x or x, with a line you can move" style="width:100%;max-width:420px;height:auto;color:inherit"></svg>
          <p id="lw-read" aria-live="polite"></p>
        </section>
        <h3 id="lw-q" style="margin-top:12px"></h3>
        <table id="lw-t" style="margin:6px 0;border-collapse:collapse"></table>
        <label for="lw-a" style="display:block;margin-top:8px">Your answer</label>
        <input id="lw-a" type="text" inputmode="decimal" autocomplete="off" style="width:100%;max-width:360px;min-height:44px">
        <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">
          <button id="lw-hint" type="button">Give me a hint</button>
          <button id="lw-chk" class="pri" type="button">Check</button>
          <button id="lw-show" type="button" hidden>Show steps</button>
          <button id="lw-new" type="button">Another one</button>
        </div>
        <p id="lw-hi" class="note" style="margin-top:8px"></p>
        <p id="lw-r" aria-live="polite" style="margin-top:10px"></p>
        <ol id="lw-steps" style="padding-left:1.4em" hidden></ol>`;
      const $ = id => el.querySelector('#' + id);
      const chips = () => {
        $('lw-lvl').innerHTML = ['easy', 'medium', 'hard'].map(l => `<button type="button" class="lw-chip" data-k="${l}" aria-pressed="${l === lvl}">${l[0].toUpperCase() + l.slice(1)}</button>`).join('');
        $('lw-lvl').querySelectorAll('button').forEach(b => b.onclick = () => { lvl = b.dataset.k; pick(); });
      };
      const pick = () => { q = TT.linearLaw.make(Math.random, lvl); wrong = 0; draw(); chips(); };
      const draw = () => {
        $('lw-q').textContent = q.q; $('lw-a').value = ''; $('lw-r').textContent = ''; $('lw-r').className = '';
        $('lw-hi').textContent = ''; $('lw-hint').disabled = false; $('lw-show').hidden = true; $('lw-steps').hidden = true;
        $('lw-steps').innerHTML = q.steps.map(s => `<li>${s}</li>`).join('');
        $('lw-t').innerHTML = `<tr><th style="padding:2px 10px">x</th>${q.pts.map(p => `<td style="padding:2px 10px">${p.x}</td>`).join('')}</tr>`
          + `<tr><th style="padding:2px 10px">y</th>${q.pts.map(p => `<td style="padding:2px 10px">${p.y}</td>`).join('')}</tr>`;
        drawPic();
      };
      const drawPic = () => {
        $('lw-mv').textContent = m.toFixed(2); $('lw-cv').textContent = c.toFixed(2);
        $('lw-pic').innerHTML = TT.linearLaw.plot(q, m, c);
        const axes = q.kind === 'exp' ? 'lg y against x' : 'lg y against lg x';
        $('lw-read').textContent = `Your line: ${axes}: gradient ${m.toFixed(2)}, intercept ${c.toFixed(2)}. Then k or a is 10 to the power of the intercept, and the gradient is n or lg b.`;
      };
      $('lw-m').oninput = () => { m = +$('lw-m').value; drawPic(); };
      $('lw-c').oninput = () => { c = +$('lw-c').value; drawPic(); };
      $('lw-hint').onclick = () => { $('lw-hi').textContent = q.hint; $('lw-hint').disabled = true; };
      $('lw-chk').onclick = () => {
        if (!$('lw-a').value.trim()) { $('lw-r').className = 'lw-no'; $('lw-r').textContent = 'Type an answer first.'; return; }
        if (TT.linearLaw.check(q, $('lw-a').value)) { $('lw-r').className = 'lw-ok'; $('lw-r').textContent = 'Correct! The working is below.'; $('lw-steps').hidden = false; return; }
        wrong++; $('lw-r').className = 'lw-no'; $('lw-r').textContent = 'Not yet. Read the gradient from two points on your line, then try again.';
        if (wrong >= 2) $('lw-show').hidden = false;
      };
      $('lw-show').onclick = () => { $('lw-steps').hidden = false; $('lw-r').className = 'lw-ok'; $('lw-r').textContent = `The answer is ${q.answer.join(', ')}.`; };
      $('lw-new').onclick = pick;
      pick();
    }
  };
})(globalThis.TT = globalThis.TT || {});
