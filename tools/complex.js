(TT => {
  // ---- Pure logic (TT.cx), tested by checks/complex.js. A complex number is [re, im]. ----
  const cx = TT.cx = {
    add: ([a, b], [c, d]) => [a + c, b + d],
    mul: ([a, b], [c, d]) => [a * c - b * d, a * d + b * c],
    div: ([a, b], [c, d]) => { const m = c * c + d * d; return m ? [(a * c + b * d) / m, (b * c - a * d) / m] : null; },
    conj: ([a, b]) => [a, -b],
    mod: ([a, b]) => Math.hypot(a, b),
    // Principal argument in (−π, π]; +0 stops atan2(−0, −1) giving −π. null for z = 0.
    arg: ([a, b]) => a === 0 && b === 0 ? null : Math.atan2(b + 0, a),
    // n roots of zⁿ = a, each with its argument in (−π, π], sorted by argument.
    roots: (a, n) => {
      const r = Math.pow(cx.mod(a), 1 / n), t = cx.arg(a) ?? 0, out = [];
      for (let k = 0; k < n; k++) { let th = (t + 2 * Math.PI * k) / n; if (th > Math.PI + 1e-12) th -= 2 * Math.PI; out.push({ th, z: [r * Math.cos(th), r * Math.sin(th)] }); }
      return out.sort((p, q) => p.th - q.th);
    },
    // θ as a neat multiple of π ("−3π/4"), or null when it is not p/q·π with q ≤ 12.
    piFrac: th => {
      for (const q of [1, 2, 3, 4, 6, 12]) {
        const p = Math.round(th / Math.PI * q);
        if (Math.abs(th - p * Math.PI / q) < 1e-9) {
          if (p === 0) return '0';
          const g = gcd(Math.abs(p), q), P = p / g, Q = q / g;
          return (P < 0 ? '−' : '') + (Math.abs(P) === 1 ? '' : Math.abs(P)) + 'π' + (Q === 1 ? '' : '/' + Q);
        }
      }
      return null;
    },
    // |z| as √k when |z|² is a whole number that is not a square, else null.
    surd: z => { const s = cx.mod(z) ** 2, k = Math.round(s); return Math.abs(s - k) < 1e-9 && k > 0 && Math.round(Math.sqrt(k)) ** 2 !== k ? '√' + k : null; },
  };
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  const n3 = v => { const x = +(+v).toPrecision(3); return x === 0 ? '0' : (x < 0 ? '−' : '') + Math.abs(x); };
  cx.n3 = n3;
  cx.show = ([a, b]) => { const A = n3(a), B = n3(Math.abs(b)); return b === 0 || B === '0' ? A : (A === '0' ? '' : A + (b < 0 ? ' − ' : ' + ')) + (A === '0' && b < 0 ? '−' : '') + (B === '1' ? '' : B) + 'i'; };
  cx.argText = z => { const t = cx.arg(z); if (t === null) return 'undefined (z = 0)'; const p = cx.piFrac(t); return p ? `${p} (${n3(t)} rad)` : `${n3(t)} rad`; };
  cx.modText = z => { const s = cx.surd(z); return s ? `${s} = ${n3(cx.mod(z))}` : n3(cx.mod(z)); };
  const angle = t => cx.piFrac(t) ?? n3(t), ex = a => a.startsWith('−') ? `(${a})` : a;
  cx.polar = z => { const t = cx.arg(z); if (t === null) return '0'; const r = cx.surd(z) ?? n3(cx.mod(z)), a = angle(t); return `${r}(cos(${a}) + i sin(${a})) = ${r}e^(i${ex(a)})`; };

  // ---- Challenge questions: one number each (Re, Im, modulus or principal argument). tol: allowed error for exact answers ----
  const sh = cx.show, br = z => `(${sh(z)})`, cl = v => Math.round(v * 1e9) / 1e9, sg = v => (v < 0 ? '− ' : '+ ') + Math.abs(v);
  const pw = (z, n) => { let w = [1, 0]; for (let i = 0; i < n; i++) w = cx.mul(w, z); return w; };
  cx.pw = pw;
  // z for de Moivre questions: text, [re, im], modulus text, argument.
  const DM = [['1 + i', [1, 1], '√2', Math.PI / 4], ['1 + i√3', [1, Math.sqrt(3)], '2', Math.PI / 3], ['√3 + i', [Math.sqrt(3), 1], '2', Math.PI / 6], ['−1 + i', [-1, 1], '√2', 3 * Math.PI / 4], ['1 − i√3', [1, -Math.sqrt(3)], '2', -Math.PI / 3]];
  cx.hard = {
    // z + k i z* = d: compare real and imaginary parts, then |z|.
    conjEq: (x, y, k) => { const d = [x + k * y, y + k * x], m = Math.hypot(x, y); return { q: `Find |z| given that z + ${k}iz* = ${sh(d)}, to 3 s.f.`, ans: m,
      how: `Let z = x + iy: (x + ${k}y) + i(y + ${k}x) = ${sh(d)} ⇒ x + ${k}y = ${n3(d[0])}, ${k}x + y = ${n3(d[1])} ⇒ z = ${sh([x, y])}, |z| = ${cx.modText([x, y])}` }; },
    // Real cubic with roots p ± qi and r.
    realRoot: (p, q, r) => { const s = p * p + q * q, b = -2 * p - r, c = s + 2 * p * r, d = -r * s; const poly = [[b, 'z²'], [c, 'z'], [d, '']].filter(([v]) => v).map(([v, t]) => ` ${sg(v).replace(/ 1$/, t ? ' ' : ' 1')}${t}`.replace('  ', ' ')).join('');
      return { q: `The equation z³${poly} = 0 has a root ${sh([p, q])}. Find the real root.`, ans: r, tol: 1e-6,
      how: `Real coefficients, so ${sh([p, -q])} is also a root: (z − (${sh([p, q])}))(z − (${sh([p, -q])})) = z²${p ? ' ' + sg(-2 * p).replace(/ 1$/, ' ') + 'z' : ''} + ${s}. Dividing, or comparing the constant term: −${s}r = ${n3(d)}, so r = ${n3(r)}` }; },
    // de Moivre: Re(zⁿ).
    deMoivre: (i, n) => { const [t, z, m, th] = DM[i], w = pw(z, n), R = cl(w[0]); return { q: `z = ${t}. Use de Moivre's theorem to find Re(z${'⁰¹²³⁴⁵⁶⁷⁸⁹'[n]}), to 3 s.f. if not exact.`, ans: R, tol: 1e-6,
      how: `z = ${m}e^(i${ex(angle(th))}), so z^${n} = (${m})^${n} e^(i${ex(angle(n * th))}); Re = (${m})^${n} cos(${angle(n * th)}) = ${n3(R)}` }; },
    // Principal argument of zⁿ: n·arg z brought back into (−π, π].
    argPow: (a, b, n) => { const t = cx.arg([a, b]), w = pw([a, b], n), A = cx.arg(w); return { q: `z = ${sh([a, b])}. Find the principal argument of z${'⁰¹²³⁴⁵⁶⁷⁸⁹'[n]} in radians, to 3 s.f.`, ans: A,
      how: `arg z = ${n3(t)}, so arg z^${n} = ${n}(${n3(t)}) = ${n3(n * t)}; add or take away 2π until it is in (−π, π]: ${n3(A)}` }; },
  };
  cx.makeQ = level => {
    const r = () => TT.rint(-6, 6), nz = () => { let z; do z = [r(), r()]; while (!z[0] && !z[1]); return z; };
    if (level === 1) {
      const z = [TT.rint(1, 6), TT.rint(1, 6) * TT.pick([-1, 1])], w = [TT.rint(-4, 4), TT.rint(1, 4)];
      if (TT.rint(0, 1)) return { q: `Find |z| for z = ${sh(z)}, to 3 s.f. if not exact.`, ans: cx.mod(z), how: `|z| = √(${z[0]}² + ${z[1] < 0 ? '(' + sh([z[1], 0]) + ')' : z[1]}²) = ${cx.modText(z)}` };
      const p = cx.mul(z, w); return { q: `z = ${sh(z)} and w = ${sh(w)}. Find Re(zw).`, ans: p[0], tol: 1e-6, how: `zw = ${br(z)}${br(w)} = ${sh(p)} (remember i² = −1)` };
    }
    if (level === 3) {
      const H = cx.hard, k = TT.rint(0, 3);
      if (k === 0) { let x, y; do { x = r(); y = r(); } while (!x || !y); return H.conjEq(x, y, TT.pick([2, 3])); }
      if (k === 1) return H.realRoot(TT.rint(-3, 3), TT.rint(1, 4), TT.pick([-4, -3, -2, -1, 1, 2, 3, 4]));
      if (k === 2) return H.deMoivre(TT.rint(0, 4), TT.rint(3, 8));
      let a, b, n; do { a = TT.rint(-4, 4); b = TT.rint(-4, 4); n = TT.rint(2, 6); } while (!a || !b || Math.abs(Math.abs(cx.arg(pw([a, b], n))) - Math.PI) < 0.01); return H.argPow(a, b, n);
    }
    const z = nz(), w = nz();
    if (TT.rint(0, 1)) return { q: `Find the principal argument of z = ${sh(z)}, in radians to 3 s.f.`, ans: cx.arg(z), how: `Sketch z on the Argand diagram (quadrant matters), then arg z = ${cx.argText(z)}` };
    const d = cx.div(z, w); return { q: `z = ${sh(z)} and w = ${sh(w)}. Find Im(z/w), to 3 s.f. if not exact.`, ans: d[1], how: `Multiply top and bottom by w* = ${sh(cx.conj(w))}: z/w = (${sh(cx.mul(z, cx.conj(w)))}) ÷ ${w[0] ** 2 + w[1] ** 2} = ${sh(d)}` };
  };
  // The Check button's test: a decimal or fraction, exact (within tol) or to 3 s.f. or better.
  cx.accept = (ch, text) => {
    const t = String(text).replace(/[−–]/g, '-').replace(/\s/g, ''), m = t.match(/^(-?\d*\.?\d+)\/(\d*\.?\d+)$/), x = m ? m[1] / m[2] : /^-?\d*\.?\d+$/.test(t) ? +t : NaN;
    const near = y => Math.abs(x - y) <= Math.abs(ch.ans) * 0.002 + 1e-9; return isFinite(x) && (Math.abs(x - ch.ans) <= (ch.tol || 0) || near(+ch.ans.toPrecision(3)) || near(ch.ans));
  };

  const COL = { z: 'var(--blue)', w: 'var(--red)', res: 'var(--ok)' };
  const OPS = [['add', 'z + w'], ['mul', 'zw'], ['div', 'z / w'], ['conj', 'z*']];

  TT.tools.complex = {
    name: 'Complex numbers', subject: 'Maths', level: 'JC1–2',
    blurb: 'An Argand diagram for z and w: sum, product, quotient and conjugate, modulus and principal argument, polar and exponential form, and the n roots of zⁿ = a on a circle.',
    mount(el) {
      const s = { mode: 'ops', op: 'add', z: [3, 4], w: [1, -1], a: [8, 0], n: 3 };
      el.innerHTML = `<style>
        .cx-svg{width:100%;display:block;border:2px solid var(--line);border-radius:16px;background:var(--bg);color:var(--ink);aspect-ratio:1}
        .cx-svg .ax{stroke:currentColor;stroke-width:1.2;opacity:.5}.cx-svg .gr{stroke:currentColor;stroke-width:.5;opacity:.15}
        .cx-in{display:grid;grid-template-columns:auto 1fr auto 1fr auto;gap:6px;align-items:center;margin:6px 0}.cx-in input{font-size:20px;min-height:44px;width:100%}
        .cx-key{display:flex;gap:14px;flex-wrap:wrap;font-weight:700;font-size:14px;margin-top:6px}.cx-key i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:4px;vertical-align:-1px}
      </style>
      <div class="split"><div><svg id="cx-s" class="cx-svg" viewBox="0 0 400 400" role="img" aria-label="Argand diagram"></svg><div id="cx-k" class="cx-key"></div></div>
      <div class="panel">
        <div class="seg" role="group" aria-label="Mode">${[['ops', 'z and w'], ['roots', 'Roots of zⁿ = a']].map(([k, t]) => `<button data-m="${k}">${t}</button>`).join('')}</div>
        <div id="cx-ctl"></div><ol class="steps" id="cx-w"></ol>
        <div class="card"><b>Challenge</b><p id="cx-cq">Press New challenge.</p><label for="cx-ca">Answer</label><input id="cx-ca" inputmode="decimal" autocomplete="off">
          <div class="row"><button class="pri" id="cx-cnew">New challenge</button>${TT.levelSel('cx')}<button id="cx-cchk">Check</button></div><p id="cx-cr" aria-live="polite"></p><p class="note tt-teacher" id="cx-ct"></p></div>
      </div></div>`;
      const $ = id => el.querySelector('#' + id);
      const num = v => { const x = parseFloat(String(v).replace(/[−–]/g, '-')); return isFinite(x) ? Math.max(-1e6, Math.min(1e6, x)) : 0; };
      const pair = (k, label) => `<div class="cx-in"><b>${label} =</b><input id="cx-${k}0" inputmode="decimal" value="${n3(s[k][0])}" aria-label="Real part of ${label}"><b>+</b><input id="cx-${k}1" inputmode="decimal" value="${n3(s[k][1])}" aria-label="Imaginary part of ${label}"><b>i</b></div>`;
      const ctl = () => {
        el.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === s.mode));
        $('cx-ctl').innerHTML = s.mode === 'ops'
          ? pair('z', 'z') + pair('w', 'w') + `<div class="seg" role="group" aria-label="Operation">${OPS.map(([k, t]) => `<button data-o="${k}" aria-pressed="${k === s.op}">${t}</button>`).join('')}</div>`
          : pair('a', 'a') + `<label for="cx-n">n = <b id="cx-nv">${s.n}</b></label><input type="range" id="cx-n" min="2" max="8" step="1" value="${s.n}">`;
        ['z', 'w', 'a'].forEach(k => [0, 1].forEach(j => { const i = $(`cx-${k}${j}`); if (i) i.oninput = () => { const raw = parseFloat(i.value); if (Math.abs(raw) > 1e6) i.value = String(Math.sign(raw) * 1e6); s[k][j] = num(i.value); info(); }; }));
        el.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { s.op = b.dataset.o; ctl(); info(); });
        const n = $('cx-n'); if (n) n.oninput = () => { s.n = +n.value; $('cx-nv').textContent = s.n; info(); };
      };
      // Draw: pts = [{z, c, label, dash}] as vectors from O; extra = more SVG drawn under them.
      const draw = (pts, extra = () => '', circle = 0) => {
        const m = Math.max(1, circle, ...pts.map(p => Math.max(Math.abs(p.z[0]), Math.abs(p.z[1])))), step = m > 20 ? 10 * Math.max(1, Math.ceil(m / 200)) : m > 8 ? 5 : m > 4 ? 2 : m > 2 ? 1 : 0.5, L = Math.ceil(m * 1.15 / step) * step;
        const X = x => 200 + x / L * 180, Y = y => 200 - y / L * 180;
        let g = `<defs><marker id="cx-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker></defs>`;
        for (let v = -L; v <= L + 1e-9; v += step) g += `<line class="gr" x1="${X(v)}" x2="${X(v)}" y1="20" y2="380"/><line class="gr" y1="${Y(v)}" y2="${Y(v)}" x1="20" x2="380"/>`;
        g += `<line class="ax" x1="20" x2="380" y1="200" y2="200"/><line class="ax" x1="200" x2="200" y1="20" y2="380"/><text class="lbl" x="390" y="194" style="font-size:13px">Re</text><text class="lbl" x="186" y="30" style="font-size:13px">Im</text>`;
        g += `<text class="lbl" x="${X(L)}" y="214" style="font-size:11px">${n3(L)}</text><text class="lbl" x="214" y="${Y(L) + 4}" style="font-size:11px">${n3(L)}i</text>`;
        g += extra(X, Y, L);
        pts.forEach(p => {
          const [x, y] = p.z, far = Math.hypot(x, y) > 1e-9;
          if (far) g += `<line x1="200" y1="200" x2="${X(x)}" y2="${Y(y)}" style="stroke:${p.c};stroke-width:3;${p.dash ? 'stroke-dasharray:6 5' : ''}" marker-end="url(#cx-ah)"/>`;
          g += `<circle cx="${X(x)}" cy="${Y(y)}" r="5" style="fill:${p.c}"/><text class="lbl" x="${X(x) + (x >= 0 ? 16 : -16)}" y="${Y(y) + (y >= 0 ? -8 : 18)}" style="font-size:14px;fill:${p.c}">${TT.esc(p.label)}</text>`;
        });
        $('cx-s').innerHTML = g;
        $('cx-k').innerHTML = pts.filter(p => p.key).map(p => `<span><i style="background:${p.c}"></i>${TT.esc(p.key)}</span>`).join('');
      };
      const info = () => {
        const st = [];
        if (s.mode === 'ops') {
          const { z, w } = s, op = OPS.find(o => o[0] === s.op)[1];
          const r = s.op === 'add' ? cx.add(z, w) : s.op === 'mul' ? cx.mul(z, w) : s.op === 'div' ? cx.div(z, w) : cx.conj(z);
          st.push(['Modulus and principal argument of z', `z = ${cx.show(z)},  |z| = ${cx.modText(z)},  arg z = ${cx.argText(z)}`], ['Modulus and principal argument of w', `w = ${cx.show(w)},  |w| = ${cx.modText(w)},  arg w = ${cx.argText(w)}`]);
          if (!r) st.push(['z / w is undefined when w = 0', '']);
          else {
            const how = { add: 'Add the real parts and add the imaginary parts', mul: 'Multiply out and use i² = −1. Moduli multiply, arguments add', div: 'Multiply top and bottom by w*. Moduli divide, arguments subtract', conj: 'Change the sign of the imaginary part: a reflection in the real axis' }[s.op];
            st.push([how, `${op} = ${cx.show(r)}`], ['Modulus and principal argument, −π < θ ≤ π', `|${op}| = ${cx.modText(r)},  arg = ${cx.argText(r)}`], ['Polar and exponential form', cx.polar(r)]);
            if (s.op === 'mul' && cx.arg(r) !== null && cx.arg(z) !== null && cx.arg(w) !== null && Math.abs(cx.arg(z) + cx.arg(w) - cx.arg(r)) > 1e-9) st.push(['arg z + arg w is outside (−π, π], so add or take away 2π to get the principal argument', '']);
          }
          const pts = [{ z, c: COL.z, label: 'z', key: 'z' }, ...(s.op === 'conj' ? [] : [{ z: w, c: COL.w, label: 'w', key: 'w' }]), ...(r ? [{ z: r, c: COL.res, label: op, key: op }] : [])];
          draw(pts, (X, Y) => s.op === 'add' ? `<path d="M${X(z[0])} ${Y(z[1])}L${X(r[0])} ${Y(r[1])}L${X(w[0])} ${Y(w[1])}" style="fill:none;stroke:currentColor;opacity:.5;stroke-width:1.5;stroke-dasharray:5 5"/>`
            : s.op === 'conj' ? `<line x1="${X(z[0])}" x2="${X(z[0])}" y1="${Y(z[1])}" y2="${Y(-z[1])}" style="stroke:currentColor;opacity:.5;stroke-width:1.5;stroke-dasharray:5 5"/>` : '');
        } else {
          const { a, n } = s, R = cx.roots(a, n), r = cx.mod(a), t = cx.arg(a);
          if (t === null) { st.push(['a = 0, so the only root is z = 0', '']); draw([{ z: [0, 0], c: COL.res, label: '0' }]); }
          else {
            const rn = Math.pow(r, 1 / n), ta = angle(t);
            st.push(['Write a in exponential form', `a = ${cx.show(a)} = ${cx.polar(a).split(' = ').pop()}`]);
            st.push(['Add 2kπ to the argument (k is an integer), then take the nth root', `z = ${n3(rn)}e^(i(${ta} + 2kπ)/${n})`]);
            st.push([`The ${n} roots, with arguments in (−π, π]`, R.map(p => `${n3(rn)}e^(i${ex(angle(p.th))}) = ${cx.show(p.z)}`).join('\n')]);
            st.push([`All the roots lie on a circle of radius ${n3(rn)}, spaced 2π/${n} apart: a regular ${n === 2 ? 'pair (opposite ends of a diameter)' : n + '-sided polygon'}. They add up to 0.`, '']);
            draw(R.map((p, k) => ({ z: p.z, c: COL.res, label: 'z' + '₀₁₂₃₄₅₆₇₈'[k + 1] })), (X, Y, L) =>
              `<circle cx="200" cy="200" r="${rn / L * 180}" style="fill:none;stroke:currentColor;opacity:.4;stroke-width:1.5;stroke-dasharray:5 5"/>` +
              (n > 2 ? `<path d="M${R.map(p => X(p.z[0]).toFixed(1) + ' ' + Y(p.z[1]).toFixed(1)).join('L')}Z" style="fill:var(--ok);fill-opacity:.12;stroke:var(--ok);stroke-width:1.5"/>` : ''), rn);
          }
        }
        $('cx-w').innerHTML = st.map(([t, x]) => `<li>${TT.esc(t)}${x ? `<code style="white-space:pre-line">${TT.esc(x)}</code>` : ''}</li>`).join('');
      };
      el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { s.mode = b.dataset.m; ctl(); info(); });
      let ch = null;
      $('cx-cnew').onclick = () => { ch = cx.makeQ(TT.level('cx')); $('cx-cq').textContent = ch.q; $('cx-ca').value = ''; $('cx-cr').textContent = ''; $('cx-ct').textContent = 'Teacher: ' + ch.how; };
      $('cx-cchk').onclick = () => {
        if (!ch) return; const ok = cx.accept(ch, $('cx-ca').value);
        $('cx-cr').className = ok ? 'ok' : 'bad'; $('cx-cr').textContent = ok ? 'Correct! ' + ch.how : 'Not yet. Write z = x + iy and compare real and imaginary parts, or sketch it on the Argand diagram.';
      };
      ctl(); info();
    }
  };
  // Printable worksheet question: the Challenge question is already plain text; the answer key gets the value plus the teacher's working.
  TT.qmakers.complex = {
    make(level) {
      const c = TT.cx.makeQ(level), v = c.ans, r = +v.toPrecision(12);
      const s = /0.1°/.test(c.q) ? v.toFixed(1) + '°' : Number.isInteger(r) ? String(r) : !/s.f./.test(c.q) ? String(+v.toPrecision(6)) : Math.abs(v) < 1e-4 ? v.toExponential(2) : Math.abs(v) >= 1000 ? String(+v.toPrecision(3)) : v.toPrecision(3);
      return { q: c.q, a: s.replace(/-/g, '−') + ' — ' + c.how };
    }
  };
})(globalThis.TT = globalThis.TT || {});
