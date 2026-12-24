(TT => {
  // ---- Pure logic (tested in checks/polydiv.js) ----
  // Divide p(x) by (x − r) with synthetic division; the last number is the remainder p(r) (remainder theorem).
  // Partial fractions: (px + q)/((x − a)(x − c)) = A/(x − a) + B/(x − c), A = (pa + q)/(a − c), B = (pc + q)/(c − a).
  const sgn = k => (k < 0 ? '−' : '+');
  const fmt = ([a, b, c, d]) => {
    const t = [[a, 'x³'], [b, 'x²'], [c, 'x'], [d, '']].filter(([k]) => k !== 0);
    if (!t.length) return '0';
    return t.map(([k, v], i) => {
      const m = Math.abs(k);
      return (i === 0 ? (k < 0 ? '−' : '') : (k < 0 ? ' − ' : ' + ')) + (m === 1 && v ? '' : m) + v;
    }).join('');
  };
  // A quadratic written cleanly: x² − 3, 2x, x² + x − 5.
  const qfmt = ([a, b, c]) => {
    const t = [[a, 'x²'], [b, 'x'], [c, '']].filter(([k]) => k !== 0);
    if (!t.length) return '0';
    return t.map(([k, v], i) => { const m = Math.abs(k); return (i === 0 ? (k < 0 ? '−' : '') : (k < 0 ? ' − ' : ' + ')) + (m === 1 && v ? '' : m) + v; }).join('');
  };
  // A linear factor written so the signs read correctly: (x − 2), (x + 3), x.
  const lin = r => (r === 0 ? 'x' : r < 0 ? `(x + ${-r})` : `(x − ${r})`);
  const cx = p => (p === 1 ? 'x' : `${p}x`);
  const numStr = (p, q) => (q === 0 ? cx(p) : `${cx(p)} ${sgn(q)} ${Math.abs(q)}`);
  // A linear factor for a value that may not be a whole number, e.g. (x − 1.5), (x + 2.0), or x.
  const linTxt = r => (Math.abs(r) < 1e-9 ? 'x' : r < 0 ? `(x + ${(-r).toFixed(1)})` : `(x − ${r.toFixed(1)})`);
  const rem = (co, r) => co[0] * r ** 3 + co[1] * r ** 2 + co[2] * r + co[3];
  // Synthetic division by (x − r): returns the quotient (x², x, constant), the remainder and the working lines.
  const divide = (co, r) => {
    const b2 = co[0], b1 = co[1] + r * b2, b0 = co[2] + r * b1, R = co[3] + r * b0;
    return {
      quot: [b2, b1, b0], rem: R,
      lines: [
        `Write down the coefficients ${co.join(', ')} and the root ${r}.`,
        `Bring down ${b2}.`,
        `${r} × ${b2} = ${r * b2}; add to ${co[1]}: ${b1}.`,
        `${r} × ${b1} = ${r * b1}; add to ${co[2]}: ${b0}.`,
        `${r} × ${b0} = ${r * b0}; add to ${co[3]}: ${R}.`,
        `Quotient ${qfmt([b2, b1, b0])}. Remainder ${R} = p(${r}), the remainder theorem.`
      ]
    };
  };
  const make = (rnd, mode) => {
    const ri = (lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1));
    const nz = (lo, hi) => { let v; do v = ri(lo, hi); while (v === 0); return v; };
    if (mode === 'div' || (!mode && rnd() < 0.5)) {
      const co = [ri(1, 3), ri(-4, 4), ri(-6, 6), ri(-8, 8)], r = nz(-2, 2);
      const d = divide(co, r);
      return { kind: 'div', co, r, q: `Divide p(x) = ${fmt(co)} by ${lin(r)}. Enter the coefficients of x², x and the constant of the quotient, then the remainder, separated by commas.`,
        answer: [...d.quot, d.rem], hint: `Use synthetic division with the root ${r}.`, steps: d.lines };
    }
    let a, c, A, B, p, qq;
    do {
      a = ri(-3, 3); c = ri(-3, 3); if (a === c) continue;
      p = ri(1, 3); qq = ri(-5, 5);
      A = (p * a + qq) / (a - c); B = (p * c + qq) / (c - a);
    } while (a === c || Math.abs(A) < 1e-9 || Math.abs(B) < 1e-9);
    const f = v => +v.toFixed(3);
    return { kind: 'pf', a, c, p, qq, q: `Split (${numStr(p, qq)})/(${lin(a)}${lin(c)}) into partial fractions A/${lin(a)} + B/${lin(c)}. Enter A and B, separated by a comma.`,
      answer: [A, B], hint: `Cover up one factor and put the value that makes it zero into the rest.`,
      steps: [
        `For A, cover up ${lin(a)} and put x = ${a} into what is left: A = (${p}×${a} ${sgn(qq)} ${Math.abs(qq)})/(${a} − ${c}) = ${f(A)}.`,
        `For B, cover up ${lin(c)} and put x = ${c} into what is left: B = (${p}×${c} ${sgn(qq)} ${Math.abs(qq)})/(${c} − ${a}) = ${f(B)}.`,
        `Check: A/${lin(a)} + B/${lin(c)} combines back to (${numStr(p, qq)})/(${lin(a)}${lin(c)}).`
      ] };
  };
  const nums = t => (String(t).replace(/−/g, '-').match(/-?\d+(\.\d+)?(\/\d+)?/g) || []).map(s => (s.includes('/') ? s.split('/').reduce((x, y) => x / y) : +s));
  const check = (q, t) => {
    const v = nums(t);
    return v.length >= q.answer.length && q.answer.every((x, i) => Math.abs(v[i] - x) < 0.01);
  };
  // Axis numbers (whole numbers, thinned on tall ranges) and axis names.
  const axes = (X, Y, x0, x1, y0, y1) => {
    let t = '';
    for (let v = Math.ceil(x0); v <= x1; v++) if (v !== 0) t += `<text x="${X(v)}" y="${Y(0) + 12}" text-anchor="middle" style="fill:currentColor;font-size:10px">${v}</text>`;
    const st = Math.max(1, Math.ceil((y1 - y0) / 10));
    for (let v = Math.ceil(y0); v <= y1; v++) if (v !== 0 && v % st === 0) t += `<text x="${X(0) - 4}" y="${Y(v) + 3}" text-anchor="end" style="fill:currentColor;font-size:10px">${v}</text>`;
    return t + `<text x="${X(x1) - 2}" y="${Y(0) - 5}" text-anchor="end" style="fill:currentColor;font-size:11px">x</text>`
      + `<text x="${X(0) + 5}" y="${Y(y1) + 10}" style="fill:currentColor;font-size:11px">y</text>`;
  };
  // Graph helpers: x from x0 to x1, y clipped to [y0, y1]. Returns SVG markup.
  const graph = (fn, x0, x1, y0, y1, extra = '') => {
    const X = x => 30 + (x - x0) / (x1 - x0) * 260, Y = y => 190 - (y - y0) / (y1 - y0) * 170;
    let d = '', pen = false;
    for (let i = 0; i <= 200; i++) {
      const x = x0 + (x1 - x0) * i / 200, y = fn(x);
      if (!Number.isFinite(y) || y < y0 || y > y1) { pen = false; continue; }
      d += (pen ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(y).toFixed(1); pen = true;
    }
    return `<line x1="${X(x0)}" y1="${Y(0)}" x2="${X(x1)}" y2="${Y(0)}" style="stroke:currentColor;stroke-opacity:.4"/>`
      + `<line x1="${X(0)}" y1="${Y(y0)}" x2="${X(0)}" y2="${Y(y1)}" style="stroke:currentColor;stroke-opacity:.4"/>`
      + `<path d="${d}" style="fill:none;stroke:var(--ok);stroke-width:2"/>` + extra(X, Y) + axes(X, Y, x0, x1, y0, y1);
  };
  TT.polyDiv = { make, check, fmt, rem, divide, lin, graph, nums };

  // ---- Interface ----
  TT.tools.polydiv = {
    name: 'Polynomial division and partial fractions', subject: 'Maths', level: 'Sec 3–4',
    blurb: 'Divide a polynomial by (x − r) with synthetic division, and split a fraction into partial fractions. Move the slider to see the remainder on the graph.',
    mount(el) {
      let mode = 'div', q, wrong = 0, hintShown = false, x = 0;
      // The explore panel uses demo numbers, so it never shows the question's own answer.
      const demoCo = () => (q.kind === 'div' && q.co.join() === '2,-1,0,3' ? [1, 0, -2, 1] : [2, -1, 0, 3]);
      const demoPf = () => (q.kind === 'pf' && q.a === -1 && q.c === 2 && q.p === 2 && q.qq === 1 ? { a: 0, c: 3, p: 1, qq: 2 } : { a: -1, c: 2, p: 2, qq: 1 });
      el.innerHTML = `<style>.pd-chip{min-height:40px;margin:2px}.pd-ok{color:var(--ok);font-weight:700}.pd-no{color:var(--bad);font-weight:700}</style>
        <div role="group" aria-label="Mode" id="pd-mode"></div>
        <section style="margin-top:10px;padding:10px;border-radius:14px;border:1px solid var(--line);background:var(--card)">
          <p><strong>Explore:</strong> move x. The height of the curve at x = r is the remainder when you divide by (x − r).</p>
          <label for="pd-x">x = <span id="pd-xv"></span></label>
          <input id="pd-x" type="range" min="-3" max="3" step="0.1" value="0" style="width:100%;min-height:44px">
          <svg id="pd-pic" viewBox="0 0 300 200" role="img" aria-label="Graph of the polynomial or fraction with the slider point marked" style="width:100%;max-width:420px;height:auto;color:inherit"></svg>
          <p id="pd-read" aria-live="polite"></p>
        </section>
        <h3 id="pd-q" style="margin-top:12px"></h3>
        <label for="pd-a" style="display:block;margin-top:8px">Your answer</label>
        <input id="pd-a" type="text" autocomplete="off" style="width:100%;max-width:360px;min-height:44px">
        <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">
          <button id="pd-hint" type="button">Give me a hint</button>
          <button id="pd-chk" class="pri" type="button">Check</button>
          <button id="pd-show" type="button" hidden>Show steps</button>
          <button id="pd-new" type="button">Another one</button>
        </div>
        <p id="pd-hi" class="note" style="margin-top:8px"></p>
        <p id="pd-r" aria-live="polite" style="margin-top:10px"></p>
        <ol id="pd-steps" style="padding-left:1.4em" hidden></ol>`;
      const $ = id => el.querySelector('#' + id);
      const chips = () => {
        $('pd-mode').innerHTML = [['div', 'Divide and remainder'], ['pf', 'Partial fractions']].map(([k, l]) => `<button type="button" class="pd-chip" data-k="${k}" aria-pressed="${k === mode}">${l}</button>`).join('');
        $('pd-mode').querySelectorAll('button').forEach(b => b.onclick = () => { mode = b.dataset.k; pick(); });
      };
      const pick = () => { q = TT.polyDiv.make(Math.random, mode); wrong = 0; hintShown = false; draw(); chips(); };
      const draw = () => {
        $('pd-q').textContent = q.q; $('pd-a').value = ''; $('pd-r').textContent = ''; $('pd-r').className = '';
        $('pd-hi').textContent = ''; $('pd-steps').hidden = true; $('pd-show').hidden = true;
        $('pd-steps').innerHTML = q.steps.map(s => `<li>${s}</li>`).join('');
        drawPic();
      };
      const drawPic = () => {
        $('pd-xv').textContent = x.toFixed(1);
        if (q.kind === 'div') {
          // Graph of the polynomial used in the question; its height at x is p(x).
          const co = demoCo(), p = t => TT.polyDiv.rem(co, t);
          const marker = (X, Y) => `<line x1="${X(x)}" y1="${Y(0)}" x2="${X(x)}" y2="${Y(p(x))}" style="stroke:var(--bad);stroke-dasharray:4 3"/><circle cx="${X(x)}" cy="${Y(p(x))}" r="5" style="fill:var(--bad)"/>`;
          $('pd-pic').innerHTML = TT.polyDiv.graph(p, -3, 3, -10, 10, marker);
          $('pd-read').textContent = `Demo: p(x) = ${fmt(co)}. The remainder when p(x) is divided by ${linTxt(x)} is p(${x.toFixed(1)}) = ${+p(x).toFixed(2)}.`;
        } else {
          // Graph of the fraction, with its two asymptotes; the partial fractions give the same value.
          const d = demoPf(), f = t => (d.p * t + d.qq) / ((t - d.a) * (t - d.c));
          const A = (d.p * d.a + d.qq) / (d.a - d.c), B = (d.p * d.c + d.qq) / (d.c - d.a);
          const asym = (X, Y) => `<line x1="${X(d.a)}" y1="${Y(-10)}" x2="${X(d.a)}" y2="${Y(10)}" style="stroke:currentColor;stroke-dasharray:3 3;stroke-opacity:.5"/><line x1="${X(d.c)}" y1="${Y(-10)}" x2="${X(d.c)}" y2="${Y(10)}" style="stroke:currentColor;stroke-dasharray:3 3;stroke-opacity:.5"/>${isFinite(f(x)) ? `<circle cx="${X(x)}" cy="${Y(f(x))}" r="5" style="fill:var(--bad)"/>` : ''}`;
          $('pd-pic').innerHTML = TT.polyDiv.graph(f, -4, 4, -10, 10, asym);
          const pf = Math.abs(x - d.a) < 1e-9 || Math.abs(x - d.c) < 1e-9 ? NaN : A / (x - d.a) + B / (x - d.c);
          $('pd-read').textContent = Number.isFinite(pf)
            ? `Demo: (${numStr(d.p, d.qq)})/(${linTxt(d.a)}${linTxt(d.c)}) at x = ${x.toFixed(1)} is ${+f(x).toFixed(2)}. Its partial fractions give ${+pf.toFixed(2)}. They match.`
            : `At x = ${x.toFixed(1)} the demo fraction is undefined (a dashed line marks an asymptote).`;
        }
      };
      $('pd-x').oninput = () => { x = +$('pd-x').value; drawPic(); };
      $('pd-hint').onclick = () => { hintShown = true; $('pd-hi').textContent = q.hint; $('pd-hint').disabled = true; };
      $('pd-chk').onclick = () => {
        const typed = $('pd-a').value;
        if (!typed.trim()) { $('pd-r').className = 'pd-no'; $('pd-r').textContent = 'Type an answer first.'; return; }
        if (TT.polyDiv.check(q, typed)) { $('pd-r').className = 'pd-ok'; $('pd-r').textContent = 'Correct! The working is below.'; $('pd-steps').hidden = false; return; }
        wrong++;
        $('pd-r').className = 'pd-no';
        $('pd-r').textContent = 'Not yet. Check each step and try again.';
        if (wrong >= 2) $('pd-show').hidden = false;
      };
      $('pd-show').onclick = () => { $('pd-steps').hidden = false; $('pd-r').className = 'pd-ok'; $('pd-r').textContent = `The answer is ${q.answer.map(v => +v.toFixed(3)).join(', ')}.`; };
      $('pd-new').onclick = pick;
      pick();
    }
  };
})(globalThis.TT = globalThis.TT || {});
