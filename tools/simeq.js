(TT => {
  // ---- Pure logic for ax + by = c pairs, written [a, b, c]. Uses TT.F (exact fractions from equation.js).
  const fs = f => TT.F.fs(f).replace('-', '−');
  const Fr = (n, d = 1) => TT.F.F(n, d);
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  // "2x − 3y = 12", any coefficients being fractions {n, d} or numbers.
  const side = terms => {
    const out = [];
    terms.forEach(([k, v]) => {
      const f = typeof k === 'number' ? Fr(k) : k;
      if (!f.n) return;
      const abs = { n: Math.abs(f.n), d: f.d }, body = (abs.n === abs.d && v ? '' : abs.d !== 1 && v ? `(${fs(abs)})` : fs(abs)) + v;
      out.push(out.length ? (f.n < 0 ? ' − ' : ' + ') + body : (f.n < 0 ? '−' : '') + body);
    });
    return out.join('') || '0';
  };
  const eqStr = ([a, b, c]) => `${side([[a, 'x'], [b, 'y']])} = ${fs(typeof c === 'number' ? Fr(c) : c)}`;
  const valid = e => e.length === 3 && e.every(Number.isInteger) && (e[0] || e[1]);

  TT.se = {
    eqStr, side,
    // {kind: 'one', x, y} with exact fractions, {kind: 'none'} (parallel), {kind: 'many'} (same line), or {error}.
    solve(e1, e2) {
      if (!valid(e1) || !valid(e2)) return { error: 'Each equation needs whole-number coefficients, and x or y must appear in it.' };
      const [a1, b1, c1] = e1, [a2, b2, c2] = e2, det = a1 * b2 - a2 * b1;
      if (det) return { kind: 'one', x: Fr(c1 * b2 - c2 * b1, det), y: Fr(a1 * c2 - a2 * c1, det) };
      return a1 * c2 === a2 * c1 && b1 * c2 === b2 * c1 ? { kind: 'many' } : { kind: 'none' };
    },
    // Gradient and y-intercept of ax + by = c; vertical lines have b = 0.
    line: ([a, b, c]) => b ? { m: Fr(-a, b), k: Fr(c, b) } : { vertical: Fr(c, a) },

    // Worked elimination: [{text, show}].
    elim(e1, e2) {
      const F = TT.F, r = TT.se.solve(e1, e2);
      if (r.error) return [{ text: r.error, show: '' }];
      const [a1, b1, c1] = e1, [a2, b2, c2] = e2, S = [{ text: 'Label the equations.', show: `${eqStr(e1)}   (1)\n${eqStr(e2)}   (2)` }];
      // One equation already has only one letter.
      const lone = [[e1, 1], [e2, 2]].find(([e]) => !e[0] || !e[1]);
      if (lone) {
        const [e, n] = lone, other = n === 1 ? e2 : e1, v = e[0] ? 'x' : 'y', k = e[0] || e[1], val = Fr(e[2], k);
        S.push({ text: `Equation (${n}) has no ${v === 'x' ? 'y' : 'x'} in it, so there is nothing to eliminate: solve it straight away.`, show: `${v} = ${fs(val)}` });
        return S.concat(TT.se._back(other, v, val, n === 1 ? 2 : 1, r));
      }
      const useY = Math.abs(b1) === Math.abs(b2) || Math.abs(a1) !== Math.abs(a2), v = useY ? 'y' : 'x', w = useY ? 'x' : 'y';
      const k1 = useY ? b1 : a1, k2 = useY ? b2 : a2, L = Math.abs(k1) / gcd(k1, k2) * Math.abs(k2), m1 = L / Math.abs(k1), m2 = L / Math.abs(k2);
      const E1 = e1.map(t => t * m1), E2 = e2.map(t => t * m2);
      let n1 = '(1)', n2 = '(2)';
      if (m1 !== 1 || m2 !== 1) S.push({ text: `Make the ${v} coefficients the same size (${L}): ${[m1 !== 1 && `multiply (1) by ${m1}`, m2 !== 1 && `multiply (2) by ${m2}`].filter(Boolean).join(' and ')}.`, show: `${m1 !== 1 ? eqStr(E1) + '   (3)' : ''}${m1 !== 1 && m2 !== 1 ? '\n' : ''}${m2 !== 1 ? eqStr(E2) + '   (' + (m1 !== 1 ? 4 : 3) + ')' : ''}` });
      if (m1 !== 1) n1 = '(3)';
      if (m2 !== 1) n2 = m1 !== 1 ? '(4)' : '(3)';
      const kk1 = k1 * m1, kk2 = k2 * m2, add = kk1 === -kk2, Cm = E1.map((t, i) => add ? t + E2[i] : t - E2[i]);
      const K = useY ? Cm[0] : Cm[1], R = Cm[2];
      S.push({ text: add ? `The ${v} terms have opposite signs (${side([[kk1, v]])} and ${side([[kk2, v]])}), so add ${n1} and ${n2} to eliminate ${v}.` : `The ${v} terms are the same (${side([[kk1, v]])}), so subtract ${n2} from ${n1} to eliminate ${v}.`, show: `${side([[K, w]])} = ${fs(Fr(R))}` });
      if (!K) return S.concat(TT.se._end(r, R));
      const val = Fr(R, K);
      if (K !== 1) S.push({ text: `Divide both sides by ${fs(Fr(K))}.`, show: `${w} = ${fs(val)}` });
      return S.concat(TT.se._back(e1, w, val, 1, r));
    },

    // Worked substitution: [{text, show}].
    subst(e1, e2) {
      const F = TT.F, r = TT.se.solve(e1, e2);
      if (r.error) return [{ text: r.error, show: '' }];
      const S = [{ text: 'Label the equations.', show: `${eqStr(e1)}   (1)\n${eqStr(e2)}   (2)` }];
      // Pick a letter with coefficient ±1 if there is one, so there are no fractions.
      const opts = [[0, 1], [0, 0], [1, 1], [1, 0]].map(([i, j]) => ({ i, j, k: [e1, e2][i][j] })).filter(o => o.k);
      const o = opts.find(o => Math.abs(o.k) === 1) || opts[0];
      const E = [e1, e2][o.i], O = [e1, e2][1 - o.i], v = o.j ? 'y' : 'x', w = o.j ? 'x' : 'y', k = o.k, ow = E[1 - o.j];
      // v = q + p·w
      const q = Fr(E[2], k), p = Fr(-ow, k);
      const ex = side([[p, w], [q, '']]);
      S.push({ text: `Make ${v} the subject of (${o.i + 1})${Math.abs(k) === 1 ? '' : ` (divide by ${k})`}.`, show: `${v} = ${ex}   (3)` });
      const kv = O[o.j], kw = O[1 - o.j], n = o.i ? 1 : 2;
      if (!kv) S.push({ text: `Equation (${n}) has no ${v}, so it gives ${w} straight away.`, show: eqStr(O) });
      else {
        const vt = `${kv === 1 ? '' : kv === -1 ? '−' : String(kv).replace('-', '−')}(${ex})`, wt = kw ? side([[kw, w]]) : '';
        const both = !wt ? vt : v === 'x' ? vt + (wt[0] === '−' ? ' − ' + wt.slice(1) : ' + ' + wt) : wt + (vt[0] === '−' ? ' − ' + vt.slice(1) : ' + ' + vt);
        S.push({ text: `Substitute (3) into (${n}): replace ${v} with (${ex}).`, show: `${both} = ${fs(Fr(O[2]))}` });
      }
      // (kw + kv·p) w = c − kv·q
      const K = F.add(Fr(kw), F.mul(Fr(kv), p)), R = F.sub(Fr(O[2]), F.mul(Fr(kv), q));
      if (kv) S.push({ text: 'Expand the bracket and collect the terms in ' + w + '.', show: `${side([[K, w]])} = ${fs(R)}` });
      if (!K.n) return S.concat(TT.se._end(r, R.n));
      const val = F.div(R, K);
      if (!(K.n === 1 && K.d === 1)) S.push({ text: `Divide both sides by ${fs(K)}.`, show: `${w} = ${fs(val)}` });
      const vv = F.add(q, F.mul(p, val));
      S.push({ text: `Put ${w} = ${fs(val)} into (3).`, show: `${v} = ${fs(vv)}` });
      return S.concat(TT.se._check(r, e1, e2));
    },
    // Found one letter: substitute into equation e (number n) to find the other, then check.
    _back(e, v, val, n, r) {
      const F = TT.F, [a, b, c] = e, kv = v === 'x' ? a : b, ko = v === 'x' ? b : a, o = v === 'x' ? 'y' : 'x', S = [];
      const rest = F.sub(Fr(c), F.mul(Fr(kv), val));
      if (r.kind !== 'one') {
        // Only happens when both equations lack the same letter: two parallel (or identical) lines.
        const lhs = fs(F.mul(Fr(kv), val));
        return [{ text: r.kind === 'many' ? `Substituting gives ${lhs} = ${fs(Fr(c))}, which is always true. Both equations are the same line, so there are infinitely many solutions.` : `Substituting gives ${lhs} = ${fs(Fr(c))}, which is impossible. The lines are parallel, so there is no solution.`, show: `${lhs} = ${fs(Fr(c))}` }];
      }
      S.push({ text: `Substitute ${v} = ${fs(val)} into (${n}).`, show: `${side([[F.mul(Fr(kv), val), ''], [ko, o]])} = ${c < 0 ? '−' + -c : c}`.replace(/^0 \+ /, '') });
      S.push({ text: `Solve for ${o}.`, show: `${o} = ${fs(F.div(rest, Fr(ko)))}` });
      return S.concat(TT.se._check(r));
    },
    _check(r, e1, e2) {
      return [{ text: `Check: x = ${fs(r.x)} and y = ${fs(r.y)} make both equations true. The lines cross at this point.`, show: `(${fs(r.x)}, ${fs(r.y)})` }];
    },
    _end(r, R) {
      return r.kind === 'many'
        ? [{ text: 'Both letters vanish and 0 = 0 is always true. The two equations are the same line (one is a multiple of the other), so there are infinitely many solutions.', show: '0 = 0' }]
        : [{ text: `Both letters vanish, leaving 0 = ${fs(Fr(R))}, which is impossible. The lines are parallel (same gradient, different intercepts), so there is no solution.`, show: `0 = ${fs(Fr(R))}` }];
    }
  };
  const SE = TT.se;
  const val = f => f.n / f.d;

  // ---- Challenge questions, whole-number answers. lvl 1 Easy, 2 Medium (the original set), 3 Hard.
  // { text, e: [[a,b,c],[a,b,c]] in x, y (or q.v names), x, y, why?, kind? }
  const nz = (lo, hi) => { let v = 0; while (!v) v = TT.rint(lo, hi); return v; };
  const pair = (lo, hi, x, y) => { let e1, e2;
    do { e1 = [nz(lo, hi), nz(lo, hi)]; e2 = [nz(lo, hi), nz(lo, hi)]; } while (e1[0] * e2[1] === e2[0] * e1[1]);
    e1.push(e1[0] * x + e1[1] * y); e2.push(e2[0] * x + e2[1] * y); return [e1, e2]; };
  TT.se.makeQ = lvl => {
    if (lvl === 1) {
      const x = TT.rint(1, 9), y = TT.rint(1, 9);
      if (Math.random() < .5 && x !== y) { const e = [[1, 1, x + y], [1, -1, x - y]];
        return { text: `Solve:  ${eqStr(e[0])}  and  ${eqStr(e[1])}.  (Tip: add the two equations to get rid of y.)`, e, x, y }; }
      const k = TT.rint(2, 4), X = TT.rint(1, 5), e = [[k, -1, 0], [1, 1, X + k * X]];
      return { text: `Solve:  y = ${k}x  and  ${eqStr(e[1])}.  (Tip: put ${k}x in place of y.)`, e, x: X, y: k * X };
    }
    if (lvl !== 3) {
      const x = TT.rint(-5, 5), y = TT.rint(-5, 5), e = pair(-5, 5, x, y);
      return { text: `Solve:  ${eqStr(e[0])}  and  ${eqStr(e[1])}.`, e, x, y };
    }
    const kind = TT.pick(['big', 'rearranged', 'fractions', 'tickets', 'line']);
    if (kind === 'big') { const x = TT.rint(-10, 10), y = TT.rint(-10, 10), e = pair(-9, 9, x, y);
      return { kind, text: `Solve:  ${eqStr(e[0])}  and  ${eqStr(e[1])}.`, e, x, y }; }
    if (kind === 'rearranged') {   // shown as ax = c − by and by = c − ax
      const x = TT.rint(-6, 6), y = TT.rint(-6, 6), e = pair(-7, 7, x, y), [a1, b1, c1] = e[0], [a2, b2, c2] = e[1];
      const t1 = `${side([[a1, 'x']])} = ${side([[c1, ''], [-b1, 'y']])}`, t2 = `${side([[b2, 'y']])} = ${side([[c2, ''], [-a2, 'x']])}`;
      return { kind, text: `Solve:  ${t1}  and  ${t2}.`, e, x, y, why: 'First move the x and y terms to one side of each equation, then eliminate.' };
    }
    if (kind === 'fractions') {   // x/p + y/r = c: x a multiple of p, y of r
      const p = TT.pick([2, 3, 4, 5]), r = TT.pick([2, 3, 4, 5, 6].filter(v => v !== p)), x = p * TT.rint(-3, 4), y = r * TT.rint(-3, 4);
      const a2 = nz(-4, 4), b2 = nz(-4, 4);
      const e1 = [r, p, r * x + p * y], e2 = [a2, b2, a2 * x + b2 * y];
      if (e1[0] * e2[1] === e2[0] * e1[1]) return TT.se.makeQ(3);
      const c1 = x / p + y / r; if (!Number.isInteger(c1)) return TT.se.makeQ(3);
      return { kind, text: `Solve:  x/${p} + y/${r} = ${fs(Fr(c1))}  and  ${eqStr(e2)}.`, e: [e1, e2], x, y, why: `Multiply the first equation by ${p * r} to clear the fractions: ${eqStr(e1)}.` };
    }
    if (kind === 'tickets') {   // word problem
      const pl = (k, w) => `${k} ${w}${k === 1 ? '' : 's'}`;
      const x = TT.rint(8, 25), y = TT.rint(3, x - 2), e = pair(1, 6, x, y);
      if (e.some(r => r[0] < 1 || r[1] < 1)) return TT.se.makeQ(3);
      const [[a1, b1, c1], [a2, b2, c2]] = e;
      return { kind, v: ['x', 'y'], text: `${pl(a1, 'adult ticket')} and ${pl(b1, 'child ticket')} cost $${c1}. ${pl(a2, 'adult ticket')} and ${pl(b2, 'child ticket')} cost $${c2}. An adult ticket costs $x and a child ticket $y. Find x and y.`, e, x, y,
        why: `Equations: ${eqStr(e[0])} and ${eqStr(e[1])}.` };
    }
    // the line y = mx + c passes through two points: unknowns m and c
    const m = nz(-5, 5), c = TT.rint(-8, 8), x1 = TT.rint(-4, 4); let x2 = TT.rint(-4, 3); if (x2 >= x1) x2++;
    const y1 = m * x1 + c, y2 = m * x2 + c, e = [[x1, 1, y1], [x2, 1, y2]];
    return { kind, v: ['m', 'c'], text: `The line y = mx + c passes through (${x1}, ${y1}) and (${x2}, ${y2}). Find m and c.`.replace(/-/g, '−'), e, x: m, y: c,
      why: `Put each point into y = mx + c: ${side([[x1, 'm'], [1, 'c']])} = ${fs(Fr(y1))} and ${side([[x2, 'm'], [1, 'c']])} = ${fs(Fr(y2))}.` };
  };
  // The two values typed, as [first, second] (by name, or in order), or null.
  TT.se.read = (q, raw) => {
    raw = String(raw).replace(/[−–]/g, '-'); const [u, v] = q.v || ['x', 'y'];
    const mx = raw.match(new RegExp(u + '\\s*=\\s*(-?\\d+)', 'i')), my = raw.match(new RegExp(v + '\\s*=\\s*(-?\\d+)', 'i')), ns = raw.match(/-?\d+/g) || [];
    const gx = mx ? +mx[1] : +ns[0], gy = my ? +my[1] : +ns[1];
    return raw.trim() && Number.isFinite(gx) && Number.isFinite(gy) ? [gx, gy] : null;
  };
  TT.se.isRight = (q, raw) => { const g = TT.se.read(q, raw); return !!g && g[0] === q.x && g[1] === q.y; };

  TT.tools.simeq = {
    name: 'Simultaneous equations', subject: 'Maths', level: 'Sec 2–3',
    blurb: 'Graph two lines with sliders, watch where they cross, and solve by elimination or substitution, including parallel and identical lines.',
    mount(el) {
      const st = { e: [[2, 3, 12], [1, -1, 1]], how: 'elim', cur: null, raf: 0 };
      let q = null;
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const N = ['a', 'b', 'c'];
      el.innerHTML = `
      <style>
        .se-box{background:#fff;border:1px solid var(--line);border-radius:16px;padding:8px;box-shadow:0 6px 18px rgba(22,24,31,.07)}
        .se-box svg{width:100%;display:block;max-height:520px}
        .se-eq{display:grid;grid-template-columns:auto 1fr auto;gap:2px 10px;align-items:center;margin:8px 0;padding:8px 12px;border-radius:12px;background:var(--soft)}
        .se-eq h4{grid-column:1/-1;margin:2px 0 4px;font:600 18px Fredoka,sans-serif}
        .se-eq label{margin:0;font-size:15px;min-width:22px}
        .se-eq input[type=range]{width:100%;min-height:44px;touch-action:pan-y}
        .se-eq output{font:600 18px Fredoka,sans-serif;min-width:34px;text-align:right}
        .se-steps li{margin-bottom:10px}.se-steps code{display:block;white-space:pre-wrap;font-size:20px;margin-top:4px;padding:8px 12px;background:var(--soft);border-radius:8px}
        .se-pulse{animation:se-pulse 1.8s ease-out infinite;transform-box:fill-box;transform-origin:center}
        @keyframes se-pulse{0%{opacity:.7;transform:scale(.6)}100%{opacity:0;transform:scale(2.4)}}
        .se-g{stroke-dasharray:4 4}
        @media (prefers-reduced-motion:reduce){.se-pulse{animation:none;opacity:.35}}
      </style>
      <div class="split">
        <div>
          <div class="se-box"><div id="se-pic" role="img" aria-label="Graph of the two lines"></div></div>
          <div class="chips row" id="se-ch" style="margin-top:10px"></div>
        </div>
        <div class="panel">
          <div class="big" id="se-big" aria-live="polite"></div>
          ${[0, 1].map(i => `<div class="se-eq" style="border-left:6px solid ${i ? '#d6336c' : '#3653d4'}"><h4 id="se-h${i}"></h4>${N.map(k => `<label for="se-${k}${i}">${k}</label><input type="range" id="se-${k}${i}" min="${k === 'c' ? -60 : -10}" max="${k === 'c' ? 60 : 10}" step="1"><output id="se-o${k}${i}"></output>`).join('')}</div>`).join('')}
          <ul class="facts" id="se-f"></ul>
          <div class="seg" id="se-how" role="group" aria-label="Method"><button data-h="elim">Elimination</button><button data-h="subst">Substitution</button></div>
          <ol class="steps se-steps" id="se-s"></ol>
          <div class="card">
            <b>Challenge</b>
            <p id="se-q">Press New question.</p>
            <div class="row"><label for="se-ans" style="margin:0">Answer</label><input id="se-ans" placeholder="e.g. x = 3, y = -2" style="width:170px"><button id="se-chk">Check</button><button class="pri" id="se-new">New question</button>${TT.levelSel('se')}</div>
            <p id="se-r" aria-live="polite"></p>
          </div>
        </div>
      </div>`;
      const $ = id => el.querySelector('#' + id);
      // Graph: −10..10 both ways.
      const S = 22, O = 240, P = v => O + v * S, Qy = v => O - v * S, R = 10.9;
      let g = `<defs><clipPath id="se-clip"><rect x="${P(-R)}" y="${Qy(R)}" width="${2 * R * S}" height="${2 * R * S}"/></clipPath>
        <radialGradient id="se-pt" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#2fbf7f"/><stop offset="1" stop-color="#0b7a4b"/></radialGradient>
        <filter id="se-sh" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="0" dy="1.5" stdDeviation="1.6" flood-color="#16181f" flood-opacity=".3"/></filter></defs>
        <rect x="${P(-R)}" y="${Qy(R)}" width="${2 * R * S}" height="${2 * R * S}" rx="8" fill="#fbfcfe" stroke="#e3e6ee"/>`;
      for (let i = -10; i <= 10; i++) g += `<line x1="${P(i)}" y1="${Qy(-R)}" x2="${P(i)}" y2="${Qy(R)}" stroke="${i % 5 ? '#eef0f5' : '#dde1ea'}"/><line x1="${P(-R)}" y1="${Qy(i)}" x2="${P(R)}" y2="${Qy(i)}" stroke="${i % 5 ? '#eef0f5' : '#dde1ea'}"/>`;
      g += `<line x1="${P(-R)}" y1="${O}" x2="${P(R)}" y2="${O}" stroke="#16181f" stroke-width="1.8"/><line x1="${O}" y1="${Qy(-R)}" x2="${O}" y2="${Qy(R)}" stroke="#16181f" stroke-width="1.8"/>
        <text x="${P(R) - 4}" y="${O - 8}" text-anchor="end" font-size="15" font-style="italic" font-weight="700" fill="#16181f">x</text><text x="${O + 8}" y="${Qy(R) + 14}" font-size="15" font-style="italic" font-weight="700" fill="#16181f">y</text>`;
      for (let i = -10; i <= 10; i += 2) if (i) g += `<text x="${P(i)}" y="${O + 16}" text-anchor="middle" font-size="11" fill="#4b5163">${i < 0 ? '−' + -i : i}</text><text x="${O - 6}" y="${Qy(i) + 4}" text-anchor="end" font-size="11" fill="#4b5163">${i < 0 ? '−' + -i : i}</text>`;
      g += `<g clip-path="url(#se-clip)"><line id="se-l0" stroke="#3653d4" stroke-width="4" stroke-linecap="round"/><line id="se-l1" stroke="#d6336c" stroke-width="4" stroke-linecap="round"/></g>
        <g id="se-pg" opacity="0"><line id="se-gx" class="se-g" stroke="#0b7a4b" stroke-width="1.6"/><line id="se-gy" class="se-g" stroke="#0b7a4b" stroke-width="1.6"/>
          <circle id="se-ring" class="se-pulse" r="10" fill="#0b7a4b"/><circle id="se-dot" r="8" fill="url(#se-pt)" stroke="#fff" stroke-width="2.5" filter="url(#se-sh)"/>
          <g id="se-lab"><rect id="se-lbg" height="26" rx="8" fill="#fff" stroke="#0b7a4b" stroke-width="1.5" filter="url(#se-sh)"/><text id="se-lt" font-size="15" font-weight="700" fill="#0b7a4b" font-family="Fredoka,system-ui,sans-serif"></text></g></g>
        <text id="se-msg" x="${O}" y="${Qy(R) + 22}" text-anchor="middle" font-size="15" font-weight="700" fill="#5f3dc4"></text>`;
      $('se-pic').innerHTML = `<svg viewBox="0 0 480 480">${g}</svg>`;

      // Ends of ax + by = c across the box (maths coordinates).
      const ends = ([a, b, c]) => {
        if (!a && !b) return [0, 0, 0, 0];
        if (!b) return [c / a, -14, c / a, 14];
        const X = 14 * Math.max(1, Math.abs(a / b) > 1 ? 1 / Math.abs(a / b) : 1);
        return [-X, (c + a * X) / b, X, (c - a * X) / b];
      };
      const paint = s => {
        s.l.forEach((L, i) => { const e = $('se-l' + i); e.setAttribute('x1', P(L[0])); e.setAttribute('y1', Qy(L[1])); e.setAttribute('x2', P(L[2])); e.setAttribute('y2', Qy(L[3])); });
        const pg = $('se-pg');
        if (!s.p) { pg.setAttribute('opacity', 0); return; }
        const [x, y] = s.p, inBox = Math.abs(x) <= 10.5 && Math.abs(y) <= 10.5;
        pg.setAttribute('opacity', inBox ? s.op : 0);
        [['se-dot', 'cx', P(x)], ['se-dot', 'cy', Qy(y)], ['se-ring', 'cx', P(x)], ['se-ring', 'cy', Qy(y)]].forEach(([id, a, v]) => $(id).setAttribute(a, v));
        const gx = $('se-gx'), gy = $('se-gy');
        gx.setAttribute('x1', P(x)); gx.setAttribute('y1', Qy(y)); gx.setAttribute('x2', P(x)); gx.setAttribute('y2', O);
        gy.setAttribute('x1', P(x)); gy.setAttribute('y1', Qy(y)); gy.setAttribute('x2', O); gy.setAttribute('y2', Qy(y));
        const lt = $('se-lt'), w = lt.textContent.length * 8.4 + 16, lx = Math.min(P(x) + 14, 470 - w), ly = Math.max(Qy(y) - 40, 10);
        lt.setAttribute('x', lx + 8); lt.setAttribute('y', ly + 18); $('se-lbg').setAttribute('x', lx); $('se-lbg').setAttribute('y', ly); $('se-lbg').setAttribute('width', w);
      };
      // Glide from the last picture to the new one.
      const animate = to => {
        cancelAnimationFrame(st.raf);
        const from = st.cur;
        if (!from || still) { st.cur = to; paint({ ...to, op: 1 }); return; }
        const t0 = performance.now(), D = 420;
        const lerp = (a, b, t) => a + (b - a) * t;
        const step = now => {
          if (!el.isConnected) return;
          const t = Math.min(1, (now - t0) / D), e = 1 - (1 - t) ** 3;
          const s = { l: to.l.map((L, i) => L.map((v, j) => lerp(from.l[i][j], v, e))), p: to.p && (from.p ? to.p.map((v, j) => lerp(from.p[j], v, e)) : to.p), op: to.p ? (from.p ? 1 : e) : 0 };
          paint(s);
          if (t < 1) st.raf = requestAnimationFrame(step); else st.cur = to;
        };
        st.raf = requestAnimationFrame(step);
      };

      const PRE = [['Crossing', [[2, 3, 12], [1, -1, 1]]], ['Fraction answer', [[3, 2, 7], [1, -4, 2]]], ['Parallel', [[2, -1, 3], [4, -2, -2]]], ['Same line', [[1, 2, 4], [2, 4, 8]]], ['Vertical line', [[1, 0, 3], [2, 1, 4]]], ['Negative answer', [[5, 2, -4], [3, -4, 8]]]];
      $('se-ch').innerHTML = PRE.map(([n], i) => `<button class="chip" data-i="${i}">${n}</button>`).join('');
      $('se-ch').querySelectorAll('button').forEach(b => b.onclick = () => { st.e = PRE[+b.dataset.i][1].map(e => e.slice()); sync(); draw(); });
      const sync = () => [0, 1].forEach(i => N.forEach((k, j) => { $(`se-${k}${i}`).value = st.e[i][j]; }));
      [0, 1].forEach(i => N.forEach((k, j) => $(`se-${k}${i}`).oninput = e => { st.e[i][j] = +e.target.value; draw(); }));
      el.querySelectorAll('#se-how button').forEach(b => b.onclick = () => { st.how = b.dataset.h; draw(); });

      const draw = () => {
        const [e1, e2] = st.e, r = SE.solve(e1, e2);
        [0, 1].forEach(i => { $('se-h' + i).textContent = `Line ${i + 1}:  ${st.e[i][0] || st.e[i][1] ? eqStr(st.e[i]) : '0 = ' + st.e[i][2]}`; N.forEach((k, j) => { $(`se-o${k}${i}`).textContent = String(st.e[i][j]).replace('-', '−'); }); });
        el.querySelectorAll('#se-how button').forEach(b => b.setAttribute('aria-pressed', b.dataset.h === st.how));
        let msg = '';
        if (r.error) { $('se-big').textContent = 'Not a line'; msg = 'a and b cannot both be 0'; }
        else if (r.kind === 'one') { $('se-big').textContent = `x = ${fs(r.x)},  y = ${fs(r.y)}`; $('se-lt').textContent = `(${fs(r.x)}, ${fs(r.y)})`; if (Math.abs(val(r.x)) > 10.5 || Math.abs(val(r.y)) > 10.5) msg = 'They cross outside this window'; }
        else { $('se-big').textContent = r.kind === 'none' ? 'No solution: parallel lines' : 'Infinitely many: the same line'; msg = r.kind === 'none' ? 'Parallel: they never meet' : 'Same line: every point is shared'; }
        $('se-msg').textContent = msg;
        $('se-l1').setAttribute('stroke-dasharray', r.kind === 'many' ? '10 8' : 'none');
        animate({ l: [ends(e1), ends(e2)], p: r.kind === 'one' ? [val(r.x), val(r.y)] : null });
        const facts = r.error ? [] : st.e.map((e, i) => { const L = SE.line(e); return `Line ${i + 1}: ${L.vertical ? `vertical, x = ${fs(L.vertical)} (no gradient)` : `gradient ${fs(L.m)}, crosses the y-axis at ${fs(L.k)}`}`; });
        if (r.kind === 'none') facts.push('Same gradient, different y-intercepts: the lines are parallel, so no pair (x, y) fits both.');
        if (r.kind === 'many') facts.push('One equation is a multiple of the other, so they draw the same line: every point on it is a solution.');
        if (r.kind === 'one') facts.push('Different gradients, so the lines cross at exactly one point: that point solves both equations.');
        $('se-f').innerHTML = facts.map(f => `<li>${TT.esc(f)}</li>`).join('');
        const steps = SE[st.how](e1, e2);
        $('se-s').innerHTML = steps.map(s => `<li>${TT.esc(s.text)}${s.show ? `<code>${TT.esc(s.show)}</code>` : ''}</li>`).join('');
      };

      // ---- Challenge: whole-number answers.
      $('se-new').onclick = () => {
        q = TT.se.makeQ(TT.level('se'));
        $('se-q').textContent = q.text; $('se-ans').value = ''; $('se-r').textContent = '';
      };
      $('se-chk').onclick = () => {
        if (!q) return;
        const out = (ok, m) => { $('se-r').className = ok ? 'ok' : 'bad'; $('se-r').textContent = m; };
        const g = TT.se.read(q, $('se-ans').value), [u, v] = q.v || ['x', 'y'];
        if (!g) return out(false, `Type both values, like ${u} = 3, ${v} = -2.`);
        if (TT.se.isRight(q, $('se-ans').value)) return out(true, (q.v ? `Correct! ${u} = ${q.x}, ${v} = ${q.y}.` : `Correct! The lines cross at (${q.x}, ${q.y}).`).replace(/-/g, '−') + (q.why ? ' ' + q.why : ''));
        const fits = q.e.map(([a, b, c]) => a * g[0] + b * g[1] === c);
        out(false, (fits[0] || fits[1] ? `Those fit equation (${fits[0] ? 1 : 2}) but not (${fits[0] ? 2 : 1}).` : 'Not yet.') + (q.why ? ' ' + q.why : '') + ' The graph and working are on the board now' + (q.v ? ` (with ${u} as x and ${v} as y).` : '.'));
        st.e = q.e.map(e => e.slice()); sync(); draw();
      };
      sync(); draw();
    }
  };
  // Printable worksheet: the challenge questions, answer written as "x = …, y = …".
  TT.qmakers.simeq = {
    make(level) {
      const q = TT.se.makeQ(level), [u, v] = q.v || ['x', 'y'], m = n => String(n).replace('-', '−');
      return { q: q.text.replace(/ {2,}/g, ' '), a: `${u} = ${m(q.x)}, ${v} = ${m(q.y)}` + (q.why ? ' — ' + q.why : '') };
    }
  };
})(globalThis.TT = globalThis.TT || {});
