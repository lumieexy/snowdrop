(TT => {
  // ---- Pure logic (tested in checks/graphs-geometry-tools.js) ----
  // Show a number as a whole number or simple fraction when it is one (denominator ≤ 24), else 3 d.p. trimmed.
  TT.qdFrac = x => {
    if (!isFinite(x)) return String(x);
    if (Math.abs(x) < 1e-12) return '0';
    for (let d = 1; d <= 24; d++) {
      const n = Math.round(x * d);
      if (Math.abs(n / d - x) < 1e-9) return (n < 0 ? '−' : '') + Math.abs(n) + (d === 1 ? '' : '/' + d);
    }
    return String(+x.toFixed(3)).replace('-', '−');
  };
  // Everything about y = ax² + bx + c. a must not be 0 (that is a straight line).
  TT.qdInfo = (a, b, c) => {
    if (!a) throw new Error('a cannot be 0: y = bx + c is a straight line, not a quadratic');
    let D = b * b - 4 * a * c;
    if (Math.abs(D) < 1e-12) D = 0;
    const h = -b / (2 * a), k = c - b * b / (4 * a), r = Math.sqrt(Math.max(D, 0));
    const roots = D > 0 ? [(-b - r) / (2 * a), (-b + r) / (2 * a)].sort((p, q) => p - q) : D === 0 ? [h] : [];
    return { a, b, c, D, nRoots: roots.length, roots, vertex: { x: h, y: k }, axis: h, yInt: c, opens: a > 0 ? 'up' : 'down', kind: a > 0 ? 'minimum' : 'maximum' };
  };
  // Signed term helpers for tidy algebra text: sgn(3) → '+ 3', sgn(-3) → '− 3'.
  const sgn = (v, f = TT.qdFrac) => (v < 0 ? '− ' : '+ ') + f(Math.abs(v));
  const cf = v => { const t = TT.qdFrac(v); return t.includes('/') ? `(${t})` : t; }; // (1/2)x², not 1/2x²
  // 'x² − 2x − 3' style text; zero terms dropped, coefficient 1 hidden.
  TT.qdExpr = (a, b, c) => [[a, 'x²'], [b, 'x'], [c, '']].filter(t => t[0]).map(([v, x], i) =>
    (i ? (v < 0 ? ' − ' : ' + ') : v < 0 ? '−' : '') + (x && Math.abs(v) === 1 ? '' : x ? cf(Math.abs(v)) : TT.qdFrac(Math.abs(v))) + x).join('') || '0';
  // Completed-square form a(x − h)² + k with the working, step by step.
  TT.qdSquare = (a, b, c) => {
    const { vertex: { x: h, y: k } } = TT.qdInfo(a, b, c), F = TT.qdFrac, half = b / (2 * a);
    const sq = h === 0 ? 'x²' : `(x ${sgn(-h)})²`;
    const text = `y = ${a === 1 ? '' : a === -1 ? '−' : cf(a)}${sq}${k ? ' ' + sgn(k) : ''}`;
    const steps = [];
    const inner = b / a, A = cf(a);
    if (!b) steps.push(`There is no x term, so y = ${TT.qdExpr(a, b, c)} is already in the form a(x − h)² + k with h = 0.`);
    else {
      steps.push(a === 1 ? `Start with y = ${TT.qdExpr(a, b, c)}.` : `Take out the factor a = ${F(a)} from the x terms: y = ${A}[${TT.qdExpr(1, inner, 0)}]${c ? ' ' + sgn(c) : ''}`);
      steps.push(`Halve the coefficient of x: ${F(inner)} ÷ 2 = ${F(half)}. So ${TT.qdExpr(1, inner, 0)} = (x ${sgn(half)})² − (${F(half)})² = (x ${sgn(half)})² − ${F(half * half)}`);
      steps.push(a === 1 ? `y = (x ${sgn(half)})² − ${F(half * half)}${c ? ' ' + sgn(c) : ''}`
        : `y = ${A}[(x ${sgn(half)})² − ${F(half * half)}]${c ? ' ' + sgn(c) : ''} = ${A}(x ${sgn(half)})² ${sgn(-a * half * half)}${c ? ' ' + sgn(c) : ''}`);
    }
    steps.push(`Tidy the constants: ${text}`);
    steps.push(`So the turning point is (${F(h)}, ${F(k)}), a ${a > 0 ? 'minimum' : 'maximum'} because a ${a > 0 ? '> 0' : '< 0'}, and the axis of symmetry is x = ${F(h)}.`);
    return { a, h, k, text, steps };
  };

  // Challenge questions: lvl 1 Easy, 2 Medium, 3 Hard. One numeric answer each (a fraction like 25/4 is accepted).
  const rootFrac = x => TT.qdFrac(x).replace('−', '-');
  TT.qdQ = {
    make(lvl) {
      const R = TT.rint, P = TT.pick, E = TT.qdExpr, F = TT.qdFrac;
      for (;;) {
        if (lvl === 1) {
          const kind = P(['factored', 'yint', 'axis']);
          if (kind === 'factored') { const p = R(-6, 6), q = R(-6, 6); if (p === q) continue;
            const f = v => v ? `(x ${v > 0 ? '−' : '+'} ${Math.abs(v)})` : 'x';
            return { kind, p: { p, q }, a: Math.max(p, q), tol: 1e-9, text: `Solve ${f(p)}${f(q)} = 0. Give the larger value of x.`,
              hint: 'If two brackets multiply to 0, one of them is 0. Set each bracket to 0.', work: `x = ${F(p)} or x = ${F(q)}, so the larger is ${F(Math.max(p, q))}.` }; }
          const b = R(-5, 5) * 2, c = R(-9, 9);
          if (kind === 'yint') return { kind, p: { b, c }, a: c, tol: 1e-9, text: `Where does y = ${E(1, b, c)} cross the y-axis? Give the y-coordinate.`, hint: 'On the y-axis x = 0. Put x = 0 in.', work: `y = 0 + 0 ${c < 0 ? '−' : '+'} ${Math.abs(c)} = ${F(c)}.` };
          return { kind, p: { b, c }, a: -b / 2, tol: 1e-9, text: `Find the axis of symmetry of y = ${E(1, b, c)}. Give the value of x.`, hint: 'The axis of symmetry is x = −b ÷ 2a. Here a = 1.', work: `x = −(${F(b)}) ÷ 2 = ${F(-b / 2)}.` };
        }
        if (lvl !== 3) {
          const kind = P(['solve', 'tp', 'axis']);
          if (kind === 'solve') { const p = R(-7, 7), q = R(-7, 7); if (p === q || !p || !q) continue; const b = -(p + q), c = p * q;
            return { kind, p: { b, c }, a: Math.max(p, q), tol: 1e-9, text: `Solve ${E(1, b, c)} = 0 by factorising. Give the larger root.`,
              hint: `Find two numbers that multiply to ${F(c)} and add to ${F(b)}.`, work: `${E(1, b, c)} = (x ${p > 0 ? '−' : '+'} ${Math.abs(p)})(x ${q > 0 ? '−' : '+'} ${Math.abs(q)}), so x = ${F(Math.min(p, q))} or ${F(Math.max(p, q))}.` }; }
          const b = R(-5, 5) * 2, c = R(-9, 9), cs = TT.qdSquare(1, b, c);
          if (kind === 'tp') return { kind, p: { a: 1, b, c }, a: cs.k, tol: 1e-9, text: `Complete the square for y = ${E(1, b, c)}. What is the y-coordinate of the turning point?`, hint: 'Halve the x coefficient: y = (x + b/2)² − (b/2)² + c.', work: `${cs.text}, so the turning point is (${F(cs.h)}, ${F(cs.k)}).` };
          const a = P([1, 2, -1, -2]), bb = R(-8, 8); if (!bb) continue;
          return { kind, p: { a, b: bb }, a: -bb / (2 * a), tol: 1e-9, text: `Find the axis of symmetry of y = ${E(a, bb, c)}. Give x as a number or fraction.`, hint: 'x = −b ÷ 2a.', work: `x = ${F(-bb)} ÷ ${F(2 * a)} = ${F(-bb / (2 * a))}.` };
        }
        const kind = P(['formula', 'equal', 'tp', 'area', 'reverse']);
        if (kind === 'formula') {   // does not factorise: answer to 2 d.p.
          const a = P([1, 2, 3, -2]), b = R(-9, 9), c = R(-9, 9), D = b * b - 4 * a * c;
          if (D <= 0 || Number.isInteger(Math.sqrt(D))) continue;
          const x = TT.qdInfo(a, b, c).roots[1];
          return { kind, p: { a, b, c }, a: x, tol: 0.0051, text: `Solve ${E(a, b, c)} = 0, giving the larger root correct to 2 decimal places.`,
            hint: 'It does not factorise. Use x = (−b ± √(b² − 4ac)) ÷ 2a.', work: `x = (${F(-b)} ± √${D}) ÷ ${F(2 * a)}, so the larger root is ${x.toFixed(2)}.` };
        }
        if (kind === 'equal') {   // x² + bx + k = 0 has equal roots → b² − 4k = 0
          const b = P([-1, 1]) * R(2, 11), k = b * b / 4;
          return { kind, p: { b }, a: k, tol: 1e-9, text: `The equation x² ${b < 0 ? '−' : '+'} ${Math.abs(b)}x + k = 0 has two equal real roots. Find the value of k.`,
            hint: 'Equal roots means the discriminant b² − 4ac = 0.', work: `(${F(b)})² − 4(1)(k) = 0, so k = ${b * b} ÷ 4 = ${F(k)}.` };
        }
        if (kind === 'tp') {   // a ≠ 1, completing the square
          const a = P([2, 3, -2, -1]), b = R(-8, 8), c = R(-9, 9); if (!b) continue;
          const cs = TT.qdSquare(a, b, c);
          return { kind, p: { a, b, c }, a: cs.k, tol: 0.0051, text: `Express y = ${E(a, b, c)} in the form a(x − h)² + k and state the y-coordinate of its turning point (exact, or to 2 d.p.).`,
            hint: `Take out ${F(a)} from the x terms first, then complete the square inside the bracket.`, work: `${cs.text}, so the turning point is (${F(cs.h)}, ${F(cs.k)}).` };
        }
        if (kind === 'area') {   // x(x + p) = A, take the positive root
          const x = R(3, 15), p = R(2, 9), A = x * (x + p);
          return { kind, p: { p, A }, a: x, tol: 1e-9, text: `A rectangle is x cm wide and ${p} cm longer than it is wide. Its area is ${A} cm². Form a quadratic equation and find x.`,
            hint: `x(x + ${p}) = ${A}, so x² + ${p}x − ${A} = 0. Solve it and reject the negative answer.`, work: `x² + ${p}x − ${A} = (x − ${x})(x + ${x + p}) = 0, so x = ${x} (a width cannot be −${x + p}).` };
        }
        // reverse: turning point given, find c in y = x² + bx + c
        const h = R(-6, 6), k = R(-9, 9), b = -2 * h, c = h * h + k;
        return { kind: 'reverse', p: { h, k }, a: c, tol: 1e-9, text: `The curve y = x² ${b < 0 ? '−' : '+'} ${Math.abs(b)}x + c has its turning point at (${F(h)}, ${F(k)}). Find c.`.replace(/ [+−] 0x/, ''),
          hint: 'With a = 1 the curve is y = (x − h)² + k. Expand it and read off the constant.', work: `y = (x ${h > 0 ? '−' : '+'} ${Math.abs(h)})² ${k < 0 ? '−' : '+'} ${Math.abs(k)} = ${E(1, b, c)}, so c = ${F(c)}.` };
      }
    },
    isRight(q, s) {
      s = String(s).replace(/−/g, '-').replace(/\s+/g, '');
      const m = s.match(/^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/), x = m ? m[1] / m[2] : s === '' ? NaN : +s;
      return Number.isFinite(x) && Math.abs(x - q.a) <= q.tol;
    }
  };

  TT.tools.quadratic = {
    name: 'Quadratic explorer', subject: 'Maths', level: 'Sec 3–4',
    blurb: 'Slide a, b and c to reshape y = ax² + bx + c, see the roots, turning point and axis, complete the square and read the discriminant.',
    mount(el) {
      const still = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const W = 480, H = 400, X0 = -8, X1 = 8, Y0 = -12, Y1 = 12;
      const sx = x => (x - X0) / (X1 - X0) * W, sy = y => H - (y - Y0) / (Y1 - Y0) * H;
      let grid = '';
      for (let x = X0; x <= X1; x++) grid += `<line x1="${sx(x)}" y1="0" x2="${sx(x)}" y2="${H}" class="${x ? 'qd-g' : 'qd-ax'}"/>`;
      for (let y = Y0; y <= Y1; y += 2) grid += `<line x1="0" y1="${sy(y)}" x2="${W}" y2="${sy(y)}" class="${y ? 'qd-g' : 'qd-ax'}"/>`;
      for (let x = X0 + 2; x < X1; x += 2) if (x) grid += `<text x="${sx(x)}" y="${sy(0) + 16}" class="qd-tk">${x < 0 ? '−' + -x : x}</text>`;
      for (let y = Y0 + 4; y < Y1; y += 4) if (y) grid += `<text x="${sx(0) - 6}" y="${sy(y) + 4}" class="qd-tk" style="text-anchor:end">${y < 0 ? '−' + -y : y}</text>`;
      const sl = (id, lab, min, max, step) => `<label class="qd-sl" for="${id}"><b>${lab}</b><input type="range" id="${id}" min="${min}" max="${max}" step="${step}"><output id="${id}-o"></output></label>`;
      const PRE = [[1, -2, -3, 'Two roots'], [1, -4, 4, 'One root'], [1, 2, 5, 'No real roots'], [-1, 4, 1, 'a < 0'], [2, -6, 1, 'a = 2']];
      el.innerHTML = `<style>
        .qd-svg{width:100%;display:block;border:1px solid var(--line);border-radius:18px;background:#fff;box-shadow:0 6px 24px rgba(22,24,31,.08)}
        .qd-g{stroke:#e8ebf3;stroke-width:1}.qd-ax{stroke:#9aa0b4;stroke-width:1.6}
        .qd-tk{font:600 11px Nunito,sans-serif;fill:#6b7186;text-anchor:middle}
        .qd-curve{fill:none;stroke:url(#qd-grad);stroke-width:4;stroke-linecap:round;filter:url(#qd-sh)}
        .qd-axis{stroke:#5f3dc4;stroke-width:2;stroke-dasharray:7 6}
        .qd-lab{font:700 13px Nunito,sans-serif;paint-order:stroke;stroke:#fff;stroke-width:4px;stroke-linejoin:round}
        .qd-sl{display:grid;grid-template-columns:1.6em 1fr 3.2em;align-items:center;gap:10px;margin:8px 0;font-size:20px}
        .qd-sl input{width:100%;min-height:44px;accent-color:#3653d4}.qd-sl output{font:700 20px Nunito,sans-serif;text-align:right}
        .qd-eq{font:700 clamp(22px,3vw,30px)/1.2 Nunito,sans-serif;color:#16181f}
        .qd-key{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:14px;margin-top:8px}.qd-key i{display:inline-block;width:12px;height:12px;border-radius:50%;margin-right:5px;vertical-align:-1px}
        .qd-chips .chip{min-height:44px}.qd-d{border-radius:12px;padding:10px 12px;margin-top:10px;background:var(--soft)}
      </style>
      <div class="split">
        <div><svg id="qd-s" class="qd-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Graph of the quadratic with its roots, turning point and axis of symmetry">
          <defs><linearGradient id="qd-grad" x1="0" x2="1"><stop offset="0" stop-color="#3653d4"/><stop offset="1" stop-color="#5f3dc4"/></linearGradient>
          <filter id="qd-sh" x="-5%" y="-5%" width="110%" height="110%"><feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#3653d4" flood-opacity=".25"/></filter>
          <radialGradient id="qd-dot"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="currentColor"/><stop offset="1" stop-color="currentColor"/></radialGradient></defs>
          ${grid}<g id="qd-p"></g></svg>
          <div class="qd-key"><span><i style="background:#d6336c"></i>roots</span><span><i style="background:#0b7a4b"></i>turning point</span><span><i style="background:#5f3dc4"></i>axis of symmetry</span><span><i style="background:#f2a900"></i>y-intercept</span></div></div>
        <div class="panel">
          <div class="qd-eq" id="qd-eq" aria-live="polite"></div>
          ${sl('qd-a', 'a', -3, 3, 0.5)}${sl('qd-b', 'b', -10, 10, 1)}${sl('qd-c', 'c', -10, 10, 1)}
          <div class="chips qd-chips" role="group" aria-label="Examples">${PRE.map((p, i) => `<button class="chip" data-i="${i}">${p[3]}</button>`).join('')}</div>
          <ul class="facts" id="qd-f"></ul>
          <div class="qd-d" id="qd-d"></div>
          <div class="card"><b>Completing the square</b><ol class="steps" id="qd-cs"></ol></div>
          <div class="card"><b>Challenge</b><p id="qd-q">Press New challenge.</p>
            <div class="row"><input id="qd-ans" aria-label="Your answer" placeholder="Your answer" autocomplete="off"><button id="qd-chk">Check</button></div>
            <div class="row"><button class="pri" id="qd-new">New challenge</button>${TT.levelSel('qd')}</div><p id="qd-r" aria-live="polite"></p></div>
        </div></div>`;
      const $ = id => el.querySelector('#' + id), P = $('qd-p');
      const s = { a: 1, b: -2, c: -3 }, shown = { ...s };
      const dot = (x, y, col, lab, dx = 10, dy = -10, anchor = 'start') => (x < X0 || x > X1 || y < Y0 || y > Y1) ? '' :
        `<circle cx="${sx(x)}" cy="${sy(y)}" r="7" fill="url(#qd-dot)" stroke="#fff" stroke-width="2" style="color:${col}"/><text x="${sx(x) + dx}" y="${sy(y) + dy}" class="qd-lab" fill="${col}" text-anchor="${anchor}">${lab}</text>`;
      const F = TT.qdFrac, r2 = v => +v.toFixed(2);
      const draw = () => {
        const { a, b, c } = shown, q = TT.qdInfo(a, b, c);
        let d = '';
        for (let i = 0; i <= 160; i++) { const x = X0 + (X1 - X0) * i / 160, y = Math.max(Y0 - 40, Math.min(Y1 + 40, a * x * x + b * x + c)); d += (i ? 'L' : 'M') + sx(x).toFixed(1) + ' ' + sy(y).toFixed(1); }
        const v = q.vertex;
        P.innerHTML = `<defs><clipPath id="qd-clip"><rect width="${W}" height="${H}"/></clipPath></defs><g clip-path="url(#qd-clip)">
          ${v.x >= X0 && v.x <= X1 ? `<line x1="${sx(v.x)}" y1="0" x2="${sx(v.x)}" y2="${H}" class="qd-axis"/><text x="${sx(v.x) + 6}" y="16" class="qd-lab" fill="#5f3dc4">x = ${r2(v.x)}</text>` : ''}
          <path d="${d}" class="qd-curve"/>
          ${dot(0, c, '#f2a900', `(0, ${r2(c)})`, -10, a > 0 ? 18 : -10, 'end')}
          ${dot(v.x, v.y, '#0b7a4b', `(${r2(v.x)}, ${r2(v.y)})`, 10, a > 0 ? 22 : -12)}
          ${q.roots.map((x, i) => dot(x, 0, '#d6336c', `x = ${r2(x)}`, q.nRoots === 2 && i === 0 ? -10 : 10, -12, q.nRoots === 2 && i === 0 ? 'end' : 'start')).join('')}</g>`;
      };
      const text = () => {
        const { a, b, c } = s, q = TT.qdInfo(a, b, c), cs = TT.qdSquare(a, b, c), sqD = Math.sqrt(Math.abs(q.D));
        $('qd-eq').textContent = 'y = ' + TT.qdExpr(a, b, c);
        ['a', 'b', 'c'].forEach(k => { $('qd-' + k).value = s[k]; $('qd-' + k + '-o').textContent = s[k]; });
        const exact = Number.isInteger(sqD) || Number.isInteger(+sqD.toFixed(9));
        $('qd-f').innerHTML = `<li><b style="color:#d6336c">Roots</b> (where y = 0): ${q.nRoots ? q.roots.map(x => 'x = ' + (exact ? F(x) : r2(x))).join(', ') + (exact ? '' : ' (2 d.p.)') : 'none — the curve never meets the x-axis'}</li>
          <li><b style="color:#0b7a4b">Turning point</b>: (${F(q.vertex.x)}, ${F(q.vertex.y)}), a ${q.kind} point because the curve opens ${q.opens} (a ${a > 0 ? '> 0' : '< 0'})</li>
          <li><b style="color:#5f3dc4">Axis of symmetry</b>: x = −b ÷ 2a = ${F(-b)} ÷ ${F(2 * a)} = ${F(q.axis)}</li>
          <li><b style="color:#b07a00">y-intercept</b>: put x = 0, so y = c = ${F(c)}</li>`;
        const words = q.D > 0 ? ['two different real roots', 'crosses the x-axis twice', 'ok'] : q.D === 0 ? ['one repeated real root (two equal roots)', 'touches the x-axis at the turning point', 'ok'] : ['no real roots', 'stays entirely ' + (a > 0 ? 'above' : 'below') + ' the x-axis', 'bad'];
        $('qd-d').innerHTML = `<b>Discriminant</b> b² − 4ac = (${F(b)})² − 4 × ${F(a)} × ${F(c)} = <b>${F(q.D)}</b>, which is ${q.D > 0 ? 'greater than 0' : q.D === 0 ? 'equal to 0' : 'less than 0'}.<br>
          <span class="${words[2]}">So there ${q.D > 0 ? 'are' : 'is'} ${words[0]}: the curve ${words[1]}.</span>${q.nRoots ? `<br><span class="note">Formula: x = (−b ± √(b² − 4ac)) ÷ 2a = (${F(-b)} ± √${F(q.D)}) ÷ ${F(2 * a)}</span>` : ''}`;
        $('qd-cs').innerHTML = cs.steps.map(t => `<li>${TT.esc(t)}</li>`).join('');
      };
      let run = 0;
      const animate = () => {
        const tok = ++run, from = { ...shown }, t0 = performance.now(), dur = still ? 0 : 450;
        const go = now => {
          if (!el.isConnected || tok !== run) return;
          const t = dur ? Math.min(1, (now - t0) / dur) : 1, e = 1 - Math.pow(1 - t, 3);
          ['a', 'b', 'c'].forEach(k => shown[k] = from[k] + (s[k] - from[k]) * e);
          if (Math.abs(shown.a) < 0.02) shown.a = shown.a < 0 || (s.a < 0 && !shown.a) ? -0.02 : 0.02; // the tween can pass through a = 0
          draw(); if (t < 1) requestAnimationFrame(go);
        };
        requestAnimationFrame(go);
      };
      const set = (k, v) => { if (k === 'a' && !v) v = s.a > 0 ? -0.5 : 0.5; s[k] = v; text(); animate(); };
      ['a', 'b', 'c'].forEach(k => $('qd-' + k).oninput = e => set(k, +e.target.value));
      el.querySelectorAll('[data-i]').forEach(btn => btn.onclick = () => { const p = PRE[+btn.dataset.i]; s.a = p[0]; s.b = p[1]; s.c = p[2]; text(); animate(); });
      let ch = null;
      $('qd-new').onclick = () => { ch = TT.qdQ.make(TT.level('qd')); $('qd-q').textContent = ch.text; $('qd-ans').value = ''; $('qd-r').textContent = ''; };
      $('qd-chk').onclick = () => {
        if (!ch) return; const ok = TT.qdQ.isRight(ch, $('qd-ans').value);
        $('qd-r').className = ok ? 'ok' : 'bad'; $('qd-r').textContent = ok ? 'Correct! ' + ch.work : 'Not yet. ' + ch.hint;
      };
      text(); draw();
    }
  };
  // Printable worksheet: the challenge questions, with the working as the answer key.
  TT.qmakers.quadratic = {
    make(level) {
      const q = TT.qdQ.make(level), n = q.kind === 'formula' ? q.a.toFixed(2).replace('-', '−') : TT.qdFrac(q.a);
      return { q: q.text, a: `${n} — ${q.work}` };
    }
  };
})(globalThis.TT = globalThis.TT || {});
