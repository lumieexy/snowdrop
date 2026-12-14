(TT => {
  // ---- Pure logic on TT.mr (tested by checks/mathrules.js). Exact fractions come from TT.F (equation.js).
  const RAD = Math.PI / 180;
  const Fr = () => TT.F;
  const M = s => String(s).replace(/-/g, '−');
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const big = (...v) => { if (v.some(z => !(Math.abs(z) <= 9e15))) throw new Error('The numbers get too big for this board.'); };
  // A fraction as a pupil would write it: whole number, short decimal (3.5), or n/d.
  const numStr = v => {
    const { n, d } = v;
    if (d === 1) return M(n);
    let t = d; while (t % 2 === 0) t /= 2; while (t % 5 === 0) t /= 5;
    return t === 1 && d <= 1e6 ? M(+(n / d).toFixed(6)) : M(n + '/' + d);
  };
  const SYM = { '+': '+', '-': '−', '*': '×', '/': '÷', '^': '^' };

  // -- Order of operations: a hand-written parser (no eval) that reduces one operation per step.
  const tokens = src => {
    const s = String(src).replace(/[×xX*·]/g, '*').replace(/[÷:]/g, '/').replace(/[−–—]/g, '-')
      .replace(/[[{]/g, '(').replace(/[\]}]/g, ')').replace(/²/g, '^2').replace(/³/g, '^3');
    if (!s.trim()) return { error: 'Type a calculation, e.g. 3 + 4 × 2.' };
    if (s.length > 80) return { error: 'That is too long. Keep it under 80 characters.' };
    const out = [];
    for (let i = 0; i < s.length;) {
      if (/\s/.test(s[i])) { i++; continue; }
      const m = s.slice(i).match(/^(\d+\.?\d*|\.\d+)/);
      if (m) {
        if (m[1].replace('.', '').length > 12) return { error: 'That number is too long for this board.' };
        const [w, f = ''] = m[1].split('.');
        out.push({ t: 'num', v: Fr().F(Number((w || '0') + f), 10 ** f.length) }); i += m[1].length; continue;
      }
      if ('+-*/^()'.includes(s[i])) { out.push({ t: s[i] }); i++; continue; }
      return { error: `I can't read "${s[i]}". Use numbers, + − × ÷, ^ and brackets.` };
    }
    const t2 = []; // 2(3 + 4) and (1 + 2)(3) mean multiply
    out.forEach(k => { const p = t2[t2.length - 1]; if (p && (p.t === 'num' || p.t === ')') && (k.t === '(' || (k.t === 'num' && p.t === ')'))) t2.push({ t: '*' }); t2.push(k); });
    return { toks: t2 };
  };
  const parse = src => {
    const r = tokens(src); if (r.error) return r;
    const T = r.toks; let i = 0;
    const peek = () => T[i] && T[i].t, fail = m => { throw new Error(m); };
    const expr = () => { let a = term(); while (peek() === '+' || peek() === '-') { const op = T[i++].t; a = { t: 'op', op, a, b: term() }; } return a; };
    const term = () => { let a = unary(); while (peek() === '*' || peek() === '/') { const op = T[i++].t; a = { t: 'op', op, a, b: unary() }; } return a; };
    // −3² = −(3²) = −9, as in maths: the power is done before the minus sign.
    const unary = () => {
      if (peek() === '+') { i++; return unary(); }
      if (peek() === '-') { i++; const a = unary(); return a.t === 'num' ? { t: 'num', v: Fr().F(-a.v.n, a.v.d) } : { t: 'neg', a }; }
      return power();
    };
    const power = () => { const a = atom(); if (peek() === '^') { i++; return { t: 'op', op: '^', a, b: unary() }; } return a; };
    const atom = () => {
      const k = T[i];
      if (!k) fail('The calculation ends too soon.');
      if (k.t === 'num') { i++; return { t: 'num', v: k.v }; }
      if (k.t === '(') { i++; if (peek() === ')') fail('There is nothing inside a pair of brackets.'); const e = expr(); if (peek() !== ')') fail('A bracket is not closed.'); i++; if (e.t !== 'num') e.br = (e.br || 0) + 1; return e; }
      fail(k.t === ')' ? 'There is a ) with no ( before it.' : `"${SYM[k.t]}" needs a number before it.`);
    };
    try {
      const e = expr();
      if (i < T.length) fail(T[i].t === ')' ? 'There is a ) with no ( before it.' : 'Something is missing between two numbers.');
      return { tree: e };
    } catch (e) { return { error: e.message }; }
  };
  const powF = (x, y) => {
    const F = Fr();
    if (y.d !== 1) throw new Error('Powers must be whole numbers here.');
    if (Math.abs(y.n) > 60) throw new Error('The numbers get too big for this board.');
    if (!x.n && y.n < 0) throw new Error('You cannot divide by zero, so this has no answer.');
    if (!x.n && !y.n) throw new Error('0⁰ has no agreed value.');
    let r = F.F(1);
    for (let j = 0; j < Math.abs(y.n); j++) { big(r.n * x.n, r.d * x.d); r = F.mul(r, x); }
    return y.n < 0 ? F.div(F.F(1), r) : r;
  };
  const apply = n => {
    const F = Fr();
    if (n.t === 'neg') return F.F(-n.a.v.n, n.a.v.d);
    const x = n.a.v, y = n.b.v;
    if (n.op === '+' || n.op === '-') { big(x.n * y.d, y.n * x.d, x.d * y.d); return n.op === '+' ? F.add(x, y) : F.sub(x, y); }
    if (n.op === '*') { big(x.n * y.n, x.d * y.d); return F.mul(x, y); }
    if (n.op === '/') { if (!y.n) throw new Error('You cannot divide by zero, so this has no answer.'); big(x.n * y.d, x.d * y.n); return F.div(x, y); }
    return powF(x, y);
  };
  // Expression as text (html: marks the target and writes powers as superscripts).
  const render = (root, target, html, bare) => {
    const r = (n, ctx, top) => {
      let s;
      if (n.t === 'num') {
        s = numStr(n.v);
        if (ctx && ((n.v.n < 0 && /^(b|base|neg)$/.test(ctx)) || s.includes('/'))) s = '(' + s + ')';
      } else if (n.t === 'neg') s = '−' + r(n.a, 'neg');
      else if (n.op === '^') s = html ? `${r(n.a, 'base')}<sup>${r(n.b, 'exp')}</sup>` : `${r(n.a, 'base')}^${r(n.b, 'exp')}`;
      else s = `${r(n.a, 'a')} ${SYM[n.op]} ${r(n.b, 'b')}`;
      if (n.br && !top) s = '('.repeat(n.br) + s + ')'.repeat(n.br);
      if (n === target) s = html ? `<mark class="mr-hl">${s}</mark>` : `[${s}]`;
      return s;
    };
    return r(root, null, bare);
  };
  const prio = n => n.t === 'neg' ? 2.5 : { '^': 3, '*': 2, '/': 2, '+': 1, '-': 1 }[n.op];
  // Steps: [{letter: B|O|DM|AS|N, html, text, calc}] — one operation each, in BODMAS order.
  const evaluate = src => {
    const p = parse(src); if (p.error) return { steps: [], error: p.error };
    let root = p.tree; const steps = [];
    try {
      while (root.t !== 'num') {
        const cand = []; let idx = 0;
        const walk = (n, depth, parent, key) => {
          const d = depth + (n.br || 0);
          if (n.t === 'op') walk(n.a, d, n, 'a');
          const me = idx++;
          if (n.t === 'neg') walk(n.a, d, n, 'a');
          if (n.t === 'op') walk(n.b, d, n, 'b');
          if ((n.t === 'op' && n.a.t === 'num' && n.b.t === 'num') || (n.t === 'neg' && n.a.t === 'num')) cand.push({ n, d, p: prio(n), i: me, parent, key });
        };
        walk(root, 0, null, null);
        cand.sort((x, y) => y.d - x.d || y.p - x.p || x.i - y.i);
        const c = cand[0], letter = c.d ? 'B' : c.n.t === 'neg' ? 'N' : c.n.op === '^' ? 'O' : '*/'.includes(c.n.op) ? 'DM' : 'AS';
        const step = { letter, html: render(root, c.n, true), text: render(root, c.n, false), calc: render(c.n, null, true, true) };
        steps.push(step);
        const v = apply(c.n);
        step.calc += ' = ' + numStr(v);
        const nn = { t: 'num', v };
        if (c.parent) c.parent[c.key] = nn; else root = nn;
      }
    } catch (e) { return { steps, error: e.message }; }
    return { steps, value: root.v };
  };

  // -- Divisibility tests, worked from the digits (not from n % d).
  const DIVS = [2, 3, 4, 5, 6, 8, 9, 10, 11];
  const divis = raw => {
    const s = String(raw).replace(/[\s,]/g, '');
    if (!/^\d+$/.test(s)) return { error: 'Type a whole number (digits only).' };
    if (s.length > 15) return { error: 'Keep it to 15 digits or fewer.' };
    const n = s.replace(/^0+(?=\d)/, ''), dg = [...n].map(Number), L = dg.length, last = dg[L - 1];
    const sum = dg.reduce((a, b) => a + b, 0), sumTxt = L > 1 ? dg.join(' + ') + ' = ' + sum : String(sum);
    // Alternating sum with the ones digit counted +, tens −, hundreds + …
    const sg = i => (L - 1 - i) % 2 ? -1 : 1, alt = dg.reduce((a, d, i) => a + sg(i) * d, 0);
    const altTxt = dg.map((d, i) => (i ? (sg(i) < 0 ? ' − ' : ' + ') : sg(i) < 0 ? '−' : '') + d).join('') + ' = ' + M(alt);
    const tail = k => +n.slice(-k);
    const mult = (v, d) => v % d === 0 ? `${M(v)} = ${d} × ${M(v / d)}, a multiple of ${d}` : `${M(v)} is not a multiple of ${d}`;
    const r2 = last % 2 === 0, r3 = sum % 3 === 0;
    const rows = [
      { d: 2, yes: r2, use: 'last', k: 1, work: `The last digit is ${last}, which is ${r2 ? 'even' : 'odd'}.` },
      { d: 3, yes: r3, use: 'sum', work: `Digit sum: ${sumTxt}. ${mult(sum, 3)}.` },
      { d: 4, yes: tail(2) % 4 === 0, use: 'last', k: 2, work: `Last two digits: ${n.slice(-2)}. ${mult(tail(2), 4)}.` },
      { d: 5, yes: last === 0 || last === 5, use: 'last', k: 1, work: `The last digit is ${last}. It ${last === 0 || last === 5 ? 'is' : 'is not'} 0 or 5.` },
      { d: 6, yes: r2 && r3, use: 'both', work: `Divisible by 2? ${r2 ? 'Yes' : 'No'}. Divisible by 3? ${r3 ? 'Yes' : 'No'}. ${r2 && r3 ? 'It passes both tests.' : 'It must pass both tests.'}` },
      { d: 8, yes: tail(3) % 8 === 0, use: 'last', k: 3, work: `Last three digits: ${n.slice(-3)}. ${mult(tail(3), 8)}.` },
      { d: 9, yes: sum % 9 === 0, use: 'sum', work: `Digit sum: ${sumTxt}. ${mult(sum, 9)}.` },
      { d: 10, yes: last === 0, use: 'last', k: 1, work: `The last digit is ${last}. It ${last === 0 ? 'is' : 'is not'} 0.` },
      { d: 11, yes: alt % 11 === 0, use: 'alt', work: `Alternating sum: ${altTxt}. ${mult(alt, 11)}.` }
    ];
    return { n, digits: dg, sum, alt, sign: dg.map((_, i) => sg(i)), rows };
  };

  // -- Laws of indices. Returns the index of the answer, its exact value (or null if too big), and html working.
  const ipow = (a, k) => {
    const F = Fr(); let r = F.F(1);
    for (let j = 0; j < Math.abs(k); j++) { if (Math.abs(r.n * a.n) > 9e15 || Math.abs(r.d * a.d) > 9e15) return null; r = F.mul(r, a); }
    return k < 0 ? (r.n ? F.div(F.F(1), r) : null) : r;
  };
  const pm = (x, op, y) => `${M(x)} ${y < 0 ? (op === '+' ? '−' : '+') : op === '+' ? '+' : '−'} ${Math.abs(y)}`;
  const sup = x => `<sup>${M(x)}</sup>`;
  const LAWS = ['mul', 'div', 'pow', 'zero', 'neg', 'root', 'prod'];
  const indices = (law, p) => {
    const { a = 2, b = 3, m = 3, n = 2 } = p || {}, F = Fr(), A = F.F(a);
    let index, value, lhs, steps;
    if (law === 'mul') { index = m + n; lhs = `${a}${sup(m)} × ${a}${sup(n)}`; steps = [`${a}${sup(pm(m, '+', n))}`, `${a}${sup(index)}`]; value = ipow(A, index); }
    else if (law === 'div') { index = m - n; lhs = `${a}${sup(m)} ÷ ${a}${sup(n)}`; steps = [`${a}${sup(pm(m, '−', n))}`, `${a}${sup(index)}`]; value = ipow(A, index); }
    else if (law === 'pow') { index = m * n; lhs = `(${a}${sup(m)})${sup(n)}`; steps = [`${a}${sup(`${M(m)} × ${n < 0 ? '(' + M(n) + ')' : n}`)}`, `${a}${sup(index)}`]; value = ipow(A, index); }
    else if (law === 'zero') { index = 0; lhs = `${a}${sup(0)}`; steps = []; value = a ? F.F(1) : null; }
    else if (law === 'neg') { index = -n; lhs = `${a}${sup(-n)}`; steps = [`1 / ${a}${sup(n)}`]; const v = ipow(A, n); value = v && v.n ? F.div(F.F(1), v) : null; }
    else if (law === 'root') {
      index = F.F(1, n); lhs = `${a}<sup>1/${n}</sup>`; steps = [`${n === 2 ? '' : `<sup>${n}</sup>`}√${a}`];
      const r = Math.round(a ** (1 / n)), back = ipow(F.F(r), n); value = back && back.n === a ? F.F(r) : null;
    } else if (law === 'prod') {
      index = n; lhs = `(${a} × ${b})${sup(n)}`; steps = [`${a}${sup(n)} × ${b}${sup(n)}`];
      const x = ipow(A, n), y = ipow(F.F(b), n); value = x && y && Math.abs(x.n * y.n) <= 9e15 && Math.abs(x.d * y.d) <= 9e15 ? F.mul(x, y) : null;
    } else return null;
    return { index, value, lhs, steps, text: value ? numStr(value) : null };
  };

  // -- Sign rules.
  const signs = (a, op, b) => {
    const F = Fr();
    if (op === '/' && !b) return { error: 'You cannot divide by zero.' };
    const value = { '+': F.add, '-': F.sub, '*': F.mul, '/': F.div }[op](F.F(a), F.F(b));
    const w = x => x < 0 ? 'negative' : 'positive', same = (a < 0) === (b < 0);
    let rule;
    if (op === '*' || op === '/') {
      const sy = SYM[op];
      rule = !a ? `Zero ${sy} anything is zero.` : !b ? 'Anything × zero is zero.' : `${w(a)} ${sy} ${w(b)} = ${same ? 'positive' : 'negative'}: ${same ? 'same signs give a positive' : 'different signs give a negative'}.`;
    } else if (op === '+') rule = b < 0 ? `Adding a negative is the same as subtracting: ${M(a)} + (${M(b)}) = ${M(a)} − ${-b}.` : b ? 'Adding a positive number moves right on the number line.' : 'Adding zero changes nothing.';
    else rule = b < 0 ? `Subtracting a negative is the same as adding: ${M(a)} − (${M(b)}) = ${M(a)} + ${-b}.` : b ? 'Subtracting a positive number moves left on the number line.' : 'Subtracting zero changes nothing.';
    return { value, rule, move: op === '+' ? b : op === '-' ? -b : null };
  };

  // -- Polygons.
  const poly = n => Number.isInteger(n) && n >= 3 ? { sum: (n - 2) * 180, interior: Fr().F((n - 2) * 180, n), exterior: Fr().F(360, n), triangles: n - 2 } : null;
  const sidesFromExterior = e => e > 0 && Number.isInteger(360 / e) && 360 / e >= 3 ? 360 / e : null;

  // -- Surds.
  const sqf = n => { let k = Math.floor(Math.sqrt(n)); while ((k + 1) * (k + 1) <= n) k++; while (k * k > n) k--; for (; k > 1; k--) if (n % (k * k) === 0) return k; return 1; };
  const surd = n => !Number.isInteger(n) || n < 0 || n > 1e12 ? null : !n ? { k: 0, r: 1, n } : (k => ({ k, r: n / (k * k), n }))(sqf(n));
  // c√r / d in lowest terms, as text.
  const sstr = (c, r, d = 1) => {
    if (!c) return '0';
    const g = gcd(c, d); c /= g; d /= g;
    const top = r === 1 ? String(c) : (c === 1 ? '' : c) + '√' + r;
    return d === 1 ? top : top + '/' + d;
  };
  const surdSteps = n => {
    const s = surd(n);
    if (s.r === 1) return [`${s.k} × ${s.k} = ${n}, so √${n} = ${s.k}.`];
    if (s.k === 1) return [`${n} has no square factor bigger than 1, so √${n} is already as simple as it gets.`];
    return [`Find the biggest square factor: ${n} = ${s.k * s.k} × ${s.r}.`, `√${n} = √${s.k * s.k} × √${s.r}`, `= ${s.k}√${s.r}`];
  };
  const mulRoot = (a, b) => { const s = surd(a * b); return { s, str: sstr(s.k, s.r), steps: [`√${a} × √${b} = √(${a} × ${b}) = √${a * b}`, ...surdSteps(a * b)] }; };
  const divRoot = (a, b) => {
    if (a % b === 0) { const s = surd(a / b); return { str: sstr(s.k, s.r), steps: [`√${a} ÷ √${b} = √(${a} ÷ ${b}) = √${a / b}`, ...surdSteps(a / b)] }; }
    const s = surd(a * b);
    return { str: sstr(s.k, s.r, b), steps: [`√${a} ÷ √${b} = √${a} / √${b}`, `Multiply top and bottom by √${b}: = √${a * b} / ${b}`, ...(s.k > 1 ? [`√${a * b} = ${sstr(s.k, s.r)}`] : []), `= ${sstr(s.k, s.r, b)}`] };
  };
  const rationalise = (a, b) => {
    const s = surd(b), steps = [`${a}/√${b}`];
    if (s.k > 1) steps.push(`√${b} = ${sstr(s.k, s.r)}, so ${a}/√${b} = ${a}/${sstr(s.k, s.r)}`);
    if (s.r === 1) { steps.push(`= ${sstr(a, 1, s.k)}`); return { str: sstr(a, 1, s.k), steps }; }
    steps.push(`Multiply top and bottom by √${s.r}: = ${a}√${s.r} / ${s.k * s.r}`, `= ${sstr(a, s.r, s.k * s.r)}`);
    return { str: sstr(a, s.r, s.k * s.r), steps };
  };

  // -- Geometry helpers (screen coordinates, y down; angles in degrees).
  const dir = (V, Q) => Math.atan2(Q[1] - V[1], Q[0] - V[0]) / RAD;
  const angle = (P1, V, P2) => { let d = Math.abs(dir(V, P1) - dir(V, P2)) % 360; return d > 180 ? 360 - d : d; };
  const mod = x => ((x % 360) + 360) % 360;
  // Central angle of arc AB that does NOT contain P (points given by their angle on the circle).
  const arcAway = (tA, tB, tP) => { const ab = mod(tB - tA), ap = mod(tP - tA); return ap > 0 && ap < ab ? 360 - ab : ab; };
  // Round angles so the shown values still add to the exact total.
  const roundTo = (vals, total) => {
    const fl = vals.map(Math.floor); let left = total - fl.reduce((a, b) => a + b, 0);
    vals.map((v, i) => [v - fl[i], i]).sort((x, y) => y[0] - x[0]).forEach(([, i]) => { if (left > 0) { fl[i]++; left--; } });
    return fl;
  };

  // -- Challenge questions. kind: num (ans number), yn (ans boolean), surd (ans {k, r}).
  const R = (a, b) => TT.rint(a, b), pick = a => TT.pick(a);
  const ORDER_TPL = [
    () => `${R(2, 20)} + ${R(2, 9)} × ${R(2, 9)}`,
    () => `(${R(2, 20)} + ${R(2, 9)}) × ${R(2, 9)}`,
    () => { const c = R(2, 9); return `${R(20, 60)} − ${c * R(2, 9)} ÷ ${c}`; },
    () => `${R(2, 9)} × ${R(2, 9)} − ${R(2, 5)}²`,
    () => `${R(10, 40)} − (${R(2, 9)} + ${R(2, 9)}) × ${R(2, 4)}`,
    () => `(${R(10, 40)} − ${R(1, 9)}) ÷ ${R(2, 6)} + ${R(1, 9)}`,
    () => `${R(2, 6)}² + ${R(2, 9)} × (${R(2, 9)} − ${R(1, 5)})`,
    () => `${R(1, 9)} − ${R(2, 9)} × ${R(2, 6)}`,
    () => `${R(24, 96)} ÷ ${R(2, 4)} ÷ 2`
  ];
  const nz = (a, b) => { let v = 0; while (!v) v = R(a, b); return v; };
  const SQF = [2, 3, 5, 6, 7, 10, 11];
  const gen = {
    order() {
      for (let t = 0; t < 300; t++) {
        const s = pick(ORDER_TPL)(), e = evaluate(s);
        if (!e.error && e.value.d === 1 && Math.abs(e.value.n) <= 999 && e.steps.length >= 2) return { q: `Work out <b>${s}</b>`, kind: 'num', ans: e.value.n, how: e.steps.map(x => x.calc).join(', then ') + '.', set: { expr: s } };
      }
      return { q: 'Work out <b>2 + 3 × 4</b>', kind: 'num', ans: 14, how: '3 × 4 = 12, then 2 + 12 = 14.', set: { expr: '2 + 3 × 4' } };
    },
    divis() {
      const d = pick(DIVS); let n;
      if (Math.random() < .5) n = d * R(12, 1200); else { n = R(100, 20000); while (n % d === 0) n++; }
      const row = divis(String(n)).rows.find(r => r.d === d);
      return { q: `Is <b>${n}</b> divisible by <b>${d}</b>? Use the test, not a calculator.`, kind: 'yn', ans: row.yes, how: row.work, set: { num: String(n), d } };
    },
    indices(law = 'mul') {
      const a = R(2, 9), Q = {
        mul: () => { const m = R(2, 9), n = R(2, 9); return { q: `${a}${sup(m)} × ${a}${sup(n)} = ${a}${sup('?')}`, ans: m + n, how: `Same base, multiplying: add the indices. ${m} + ${n} = ${m + n}.`, set: { a, m, n } }; },
        div: () => { const m = R(6, 14), n = R(2, m - 1); return { q: `${a}${sup(m)} ÷ ${a}${sup(n)} = ${a}${sup('?')}`, ans: m - n, how: `Same base, dividing: subtract the indices. ${m} − ${n} = ${m - n}.`, set: { a, m, n } }; },
        pow: () => { const m = R(2, 5), n = R(2, 5); return { q: `(${a}${sup(m)})${sup(n)} = ${a}${sup('?')}`, ans: m * n, how: `A power of a power: multiply the indices. ${m} × ${n} = ${m * n}.`, set: { a, m, n } }; },
        zero: () => { const k = R(2, 12); return { q: `${k} × ${a}${sup(0)} = ?`, ans: k, how: `${a}${sup(0)} = 1, so ${k} × 1 = ${k}.`, set: { a } }; },
        neg: () => { const b = R(2, 5), n = R(1, 3); return { q: `${b}${sup(-n)} = 1 / ?`, ans: b ** n, how: `A negative index means 1 over the positive power: ${b}${sup(-n)} = 1 / ${b}${sup(n)} = 1/${b ** n}.`, set: { a: b, n } }; },
        root: () => { const [b, n] = pick([[4, 2], [9, 2], [16, 2], [25, 2], [36, 2], [49, 2], [64, 2], [81, 2], [100, 2], [144, 2], [8, 3], [27, 3], [64, 3], [125, 3], [1000, 3], [16, 4], [81, 4], [32, 5]]), r = Math.round(b ** (1 / n)); return { q: `${b}<sup>1/${n}</sup> = ?`, ans: r, how: `${b}<sup>1/${n}</sup> is the ${n === 2 ? 'square' : n === 3 ? 'cube' : n + 'th'} root of ${b}: ${Array(n).fill(r).join(' × ')} = ${b}, so it is ${r}.`, set: { a: b, n } }; },
        prod: () => { const b = R(2, 5), n = R(2, 3), c = R(2, 5); return { q: `(${c} × ${b})${sup(n)} = ${c}${sup(n)} × ?`, ans: b ** n, how: `Each factor gets the power: (${c} × ${b})${sup(n)} = ${c}${sup(n)} × ${b}${sup(n)}, and ${b}${sup(n)} = ${b ** n}.`, set: { a: c, b, n } }; }
      };
      return { kind: 'num', ...Q[law]() };
    },
    signs() {
      const op = pick(['+', '-', '*', '/']); let a = nz(-12, 12), b = nz(-12, 12);
      if (a > 0 && b > 0) { if (Math.random() < .5) a = -a; else b = -b; }
      if (op === '/') a = b * nz(-12, 12);
      const r = signs(a, op, b);
      return { q: `${M(a)} ${SYM[op]} ${b < 0 ? `(${M(b)})` : b} = ?`, kind: 'num', ans: r.value.n, how: `${r.rule} Answer: ${numStr(r.value)}.`, set: { a, op, b } };
    },
    angles(sub = 'line') {
      const Q = {
        line: () => { const a = R(20, 160); return [`Two angles sit next to each other on a straight line. One is ${a}°. Find the other.`, 180 - a, `180° − ${a}° = ${180 - a}° (adj. ∠s on a str. line)`]; },
        point: () => { const a = R(40, 150), b = R(40, 150); return [`Three angles meet at a point. Two are ${a}° and ${b}°. Find the third.`, 360 - a - b, `360° − ${a}° − ${b}° = ${360 - a - b}° (∠s at a point)`]; },
        vert: () => { const a = R(25, 155); return Math.random() < .5 ? [`Two straight lines cross. One angle is ${a}°. Find the angle vertically opposite it.`, a, `It is equal: ${a}° (vert. opp. ∠s)`] : [`Two straight lines cross. One angle is ${a}°. Find an angle next to it.`, 180 - a, `180° − ${a}° = ${180 - a}° (adj. ∠s on a str. line)`]; },
        tri: () => {
          const k = Math.random();
          if (k < .3) { const apex = 2 * R(10, 70); return [`An isosceles triangle has an apex angle of ${apex}°. Find one of its base angles.`, (180 - apex) / 2, `(180° − ${apex}°) ÷ 2 = ${(180 - apex) / 2}° (base ∠s of isos. △)`]; }
          const a = R(25, 90), b = R(20, 150 - a);
          if (k < .55) return [`In a triangle, the two interior opposite angles are ${a}° and ${b}°. Find the exterior angle.`, a + b, `${a}° + ${b}° = ${a + b}° (ext. ∠ of △)`];
          return [`A triangle has angles of ${a}° and ${b}°. Find the third angle.`, 180 - a - b, `180° − ${a}° − ${b}° = ${180 - a - b}° (∠ sum of △)`];
        },
        quad: () => { const a = R(60, 130), b = R(60, 130), c = R(50, Math.min(150, 320 - a - b)); return [`A quadrilateral has angles of ${a}°, ${b}° and ${c}°. Find the fourth angle.`, 360 - a - b - c, `360° − ${a}° − ${b}° − ${c}° = ${360 - a - b - c}° (∠ sum of quad.)`]; },
        par: () => {
          const x = R(35, 145), k = pick(['corr', 'alt', 'co']);
          const nm = { corr: 'corresponding', alt: 'alternate', co: 'co-interior' }[k];
          return [`Two parallel lines are cut by a transversal. One angle is ${x}°. Find the ${nm} angle to it.`, k === 'co' ? 180 - x : x, k === 'co' ? `180° − ${x}° = ${180 - x}° (int. ∠s, lines ∥)` : `${x}° — ${nm} angles are equal (${k === 'corr' ? 'corr.' : 'alt.'} ∠s, lines ∥)`];
        },
        poly: () => {
          const k = R(0, 2);
          if (!k) { const n = R(5, 12); return [`Find the sum of the interior angles of a ${n}-sided polygon.`, (n - 2) * 180, `(${n} − 2) × 180° = ${(n - 2) * 180}°`]; }
          const n = pick([5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 36]);
          if (k === 1) return [`Find each interior angle of a regular ${n}-sided polygon.`, 180 - 360 / n, `Exterior ∠ = 360° ÷ ${n} = ${360 / n}°, so interior ∠ = 180° − ${360 / n}° = ${180 - 360 / n}°`];
          return [`Each exterior angle of a regular polygon is ${360 / n}°. How many sides does it have?`, n, `360° ÷ ${360 / n}° = ${n} sides (ext. ∠s add to 360°)`];
        }
      };
      const [q, ans, how] = Q[sub](); return { q, kind: 'num', ans, how, unit: sub === 'poly' && /sides/.test(q) ? '' : '°' };
    },
    circles(sub = 'centre') {
      const Q = {
        centre: () => { const x = R(20, 85); return Math.random() < .5 ? [`An angle at the circumference is ${x}°. Find the angle at the centre standing on the same arc.`, 2 * x, `2 × ${x}° = ${2 * x}° (∠ at centre = 2 ∠ at circumference)`] : [`The angle at the centre is ${2 * x}°. Find the angle at the circumference standing on the same arc.`, x, `${2 * x}° ÷ 2 = ${x}° (∠ at centre = 2 ∠ at circumference)`]; },
        semi: () => { const x = R(20, 70); return [`AB is a diameter and P is on the circle. ∠PAB = ${x}°. Find ∠PBA.`, 90 - x, `∠APB = 90° (rt. ∠ in semicircle), so ∠PBA = 180° − 90° − ${x}° = ${90 - x}°`]; },
        seg: () => { const x = R(20, 80); return [`C and D lie on the circle on the same side of chord AB. ∠ACB = ${x}°. Find ∠ADB.`, x, `${x}° (∠s in same segment)`]; },
        cyclic: () => { const x = R(50, 130); return [`ABCD is a cyclic quadrilateral. ∠ABC = ${x}°. Find ∠ADC.`, 180 - x, `180° − ${x}° = ${180 - x}° (∠s in opp. segments)`]; },
        tan: () => { const x = R(20, 70); return [`PT is a tangent to a circle with centre O, touching it at T. ∠TOP = ${x}°. Find ∠OPT.`, 90 - x, `∠OTP = 90° (tan. ⊥ rad.), so ∠OPT = 180° − 90° − ${x}° = ${90 - x}°`]; }
      };
      const [q, ans, how] = Q[sub](); return { q, kind: 'num', ans, how, unit: '°' };
    },
    surds(sub = 'simp') {
      const k = R(2, 9), r = pick(SQF), n = k * k * r;
      if (sub === 'mul') {
        const divs = []; for (let a = 2; a < n; a++) if (n % a === 0 && surd(a).k === 1 && surd(n / a).k === 1) divs.push(a);
        if (!divs.length) return gen.surds('mul');
        const a = pick(divs); return { q: `Simplify √${a} × √${n / a}`, kind: 'surd', ans: { k, r }, how: mulRoot(a, n / a).steps.join(' '), set: { a, b: n / a } };
      }
      if (sub === 'div') { const b = pick([2, 3, 5, 6]); return { q: `Simplify √${n * b} ÷ √${b}`, kind: 'surd', ans: { k, r }, how: divRoot(n * b, b).steps.join(' '), set: { a: n * b, b } }; }
      if (sub === 'rat') { const m = R(1, 6); return { q: `Rationalise the denominator: ${m * r}/√${r}`, kind: 'surd', ans: { k: m, r }, how: rationalise(m * r, r).steps.join(' '), set: { a: m * r, b: r } }; }
      return { q: `Simplify √${n}`, kind: 'surd', ans: { k, r }, how: surdSteps(n).join(' '), set: { n } };
    }
  };
  const readNum = raw => {
    const m = String(raw).trim().replace(/[−–]/g, '-').replace(/[°\s]/g, '').match(/^(-?)(\d+)(?:\.(\d+))?(?:\/(\d+))?$/);
    if (!m || m[4] === '0') return null;
    const f = m[3] || '', v = Fr().F(Number(m[2] + f), 10 ** f.length);
    return Fr().F((m[1] ? -1 : 1) * v.n, v.d * (m[4] ? +m[4] : 1));
  };
  // true / false / null (unreadable) / 'simpler' (right value, not simplest surd form).
  const mark = (q, raw) => {
    if (q.kind === 'yn') return raw === (q.ans ? 'yes' : 'no');
    if (q.kind === 'surd') {
      const [k, r] = raw.map(Number);
      if (!Number.isInteger(k) || !Number.isInteger(r) || k < 1 || r < 1) return null;
      if (k * k * r !== q.ans.k * q.ans.k * q.ans.r) return false;
      return surd(r).k === 1 ? true : 'simpler';
    }
    const v = readNum(raw); if (!v) return null;
    const a = Fr().F(q.ans); return v.n === a.n && v.d === a.d;
  };

  // -- Easy (lv 1) and Hard (lv 3) challenges; Medium (lv 2) is gen[rule](sub) unchanged.
  const exprQ = tpl => { for (let t = 0; t < 300; t++) { const s = tpl(), e = evaluate(s); if (!e.error && e.value.d === 1 && Math.abs(e.value.n) <= 999 && e.steps.length >= 2) return { q: `Work out <b>${s}</b>`, kind: 'num', ans: e.value.n, how: e.steps.map(x => x.calc).join(', then ') + '.', set: { expr: s } }; } return { q: 'Work out <b>2 + 3 × 4</b>', kind: 'num', ans: 14, how: '3 × 4 = 12, then 2 + 12 = 14.', set: { expr: '2 + 3 × 4' } }; };
  const easy = {
    order: () => exprQ(pick([() => `${R(2, 9)} + ${R(2, 5)} × ${R(2, 5)}`, () => `(${R(2, 9)} + ${R(2, 5)}) × ${R(2, 5)}`, () => `${R(10, 20)} − ${R(2, 4)} × ${R(2, 3)}`])),
    divis: () => { const d = pick([2, 5, 10]), n = Math.random() < .5 ? d * R(3, 99) : (() => { let m = R(11, 999); while (m % d === 0) m++; return m; })(), row = divis(String(n)).rows.find(r => r.d === d); return { q: `Is <b>${n}</b> divisible by <b>${d}</b>?`, kind: 'yn', ans: row.yes, how: row.work, set: { num: String(n), d } }; },
    indices: () => { const a = R(2, 3), m = R(2, 4), n = R(2, 4); return { q: `${a}${sup(m)} × ${a}${sup(n)} = ${a}${sup('?')}`, kind: 'num', ans: m + n, how: `Same base, multiplying: add the indices. ${m} + ${n} = ${m + n}.`, set: { a, m, n } }; },
    signs: () => { const a = R(1, 6), b = R(1, 6), op = pick(['+', '-']), neg = Math.random() < .5; const x = neg ? -a : a, y = neg ? b : -b, v = op === '+' ? x + y : x - y; return { q: `${M(x)} ${SYM[op]} ${y < 0 ? `(${M(y)})` : y} = ?`, kind: 'num', ans: v, how: `${op === '-' && y < 0 ? 'Taking away a negative is adding: ' : ''}the answer is ${M(v)}.`, set: { a: x, op, b: y } }; },
    angles: () => { const a = R(2, 16) * 10; return { q: `Two angles sit next to each other on a straight line. One is ${a}°. Find the other.`, kind: 'num', ans: 180 - a, how: `180° − ${a}° = ${180 - a}° (adj. ∠s on a str. line)`, unit: '°' }; },
    circles: () => { const x = R(2, 8) * 10; return { q: `An angle at the circumference is ${x}°. Find the angle at the centre standing on the same arc.`, kind: 'num', ans: 2 * x, how: `2 × ${x}° = ${2 * x}° (∠ at centre = 2 ∠ at circumference)`, unit: '°' }; },
    surds: () => { const k = R(2, 3), r = pick([2, 3]), n = k * k * r; return { q: `Simplify √${n}`, kind: 'surd', ans: { k, r }, how: surdSteps(n).join(' '), set: { n } }; }
  };
  // Hard kinds from explicit numbers; each rule has several, picked at random.
  const hardQ = {
    fracPow: (b, p, q) => { const r = Math.round(b ** (1 / q)); return { q: `${b}<sup>${p}/${q}</sup> = ?`, kind: 'num', ans: r ** p, how: `Root first: ${b}<sup>1/${q}</sup> = ${r}, then power: ${r}${sup(p)} = ${r ** p}.` }; },
    negFrac: (b, n) => ({ q: `(1/${b})${sup(-n)} = ?`, kind: 'num', ans: b ** n, how: `A negative index flips the fraction: (1/${b})${sup(-n)} = ${b}${sup(n)} = ${b ** n}.` }),
    solveX: (b, n) => ({ q: `Find x if ${b}<sup>x</sup> = 1/${b ** n}.`, kind: 'num', ans: -n, how: `1/${b ** n} = 1/${b}${sup(n)} = ${b}${sup(-n)}, so x = ${M(-n)}.` }),
    laws: (a, m, n, p, q) => ({ q: `(${a}${sup(m)})${sup(n)} × ${a}${sup(p)} ÷ ${a}${sup(q)} = ${a}${sup('?')}`, kind: 'num', ans: m * n + p - q, how: `${m} × ${n} + ${p} − ${q} = ${m * n + p - q}.` }),
    digit: (pre, post, d) => { const s = [...pre, ...post].reduce((x, c) => x + +c, 0), ok = x => (s + x) % d === 0, ans = [...Array(10).keys()].find(ok); return { q: `What is the smallest digit that can go in the box so that <b>${pre}□${post}</b> is divisible by ${d}?`, kind: 'num', ans, how: `The digits add up to ${s} + □. ${d === 9 ? 'For 9' : 'For 3'} the digit sum must be a multiple of ${d}: ${s} + ${ans} = ${s + ans}.` }; },
    both: (n, a, b) => { const d = a * b, yes = n % d === 0; return { q: `Is <b>${n}</b> divisible by <b>${d}</b>? (Hint: ${d} = ${a} × ${b}.)`, kind: 'yn', ans: yes, how: `${n} is divisible by ${d} only if it passes both the ${a} test and the ${b} test. ${n} ${n % a ? 'fails' : 'passes'} the ${a} test and ${n % b ? 'fails' : 'passes'} the ${b} test, so ${yes ? 'yes' : 'no'}.` }; },
    mixSigns: (a, b, c, d) => { const v = a * b - c / d; return { q: `${a < 0 ? `(${M(a)})` : a} × ${b < 0 ? `(${M(b)})` : b} − ${c < 0 ? `(${M(c)})` : c} ÷ ${d < 0 ? `(${M(d)})` : d} = ?`, kind: 'num', ans: v, how: `× and ÷ first: ${M(a * b)} and ${M(c / d)}. Then ${M(a * b)} − ${c / d < 0 ? `(${M(c / d)})` : c / d} = ${M(v)}.` }; },
    powSigns: (a, n, b) => { const v = (-a) ** n - b * b; return { q: `(−${a})${sup(n)} − ${b}${sup(2)} = ?`, kind: 'num', ans: v, how: `(−${a})${sup(n)} = ${M((-a) ** n)} (${n % 2 ? 'odd power keeps the minus' : 'even power makes it positive'}), ${b}${sup(2)} = ${b * b}, so ${M((-a) ** n)} − ${b * b} = ${M(v)}.` }; },
    sides: n => ({ q: `Each interior angle of a regular polygon is ${180 - 360 / n}°. How many sides does it have?`, kind: 'num', ans: n, how: `Exterior ∠ = 180° − ${180 - 360 / n}° = ${360 / n}°, and 360° ÷ ${360 / n}° = ${n} sides.` }),
    quadX: (p, k) => { const t = p.reduce((a, b) => a + b, 0); return { q: `The angles of a quadrilateral are ${p.map(c => (c === 1 ? '' : c) + 'x°').join(', ')}. Find the largest angle.`, kind: 'num', ans: Math.max(...p) * 360 / t, unit: '°', how: `${t}x = 360°, so x = ${360 / t}° and the largest angle is ${Math.max(...p)} × ${360 / t}° = ${Math.max(...p) * 360 / t}°.` }; },
    isoExt: x => ({ q: `Triangle ABC has AB = AC and ∠BAC = ${x}°. BC is extended to D. Find ∠ACD.`, kind: 'num', ans: 180 - (180 - x) / 2, unit: '°', how: `Base angles: (180° − ${x}°) ÷ 2 = ${(180 - x) / 2}° (base ∠s of isos. △). ∠ACD = 180° − ${(180 - x) / 2}° = ${180 - (180 - x) / 2}° (adj. ∠s on a str. line).` }),
    isoCentre: x => ({ q: `A and B lie on a circle with centre O. ∠AOB = ${x}°. Find ∠OAB.`, kind: 'num', ans: (180 - x) / 2, unit: '°', how: `OA = OB (radii), so △OAB is isosceles: (180° − ${x}°) ÷ 2 = ${(180 - x) / 2}°.` }),
    twoTan: x => ({ q: `PA and PB are tangents from P to a circle with centre O. ∠APB = ${x}°. Find ∠AOB.`, kind: 'num', ans: 180 - x, unit: '°', how: `∠OAP = ∠OBP = 90° (tan. ⊥ rad.). Angles in quadrilateral OAPB add to 360°: 360° − 90° − 90° − ${x}° = ${180 - x}°.` }),
    centreCyc: x => ({ q: `A, B, C and D lie on a circle with centre O, with B on the major arc AC and D on the minor arc AC. ∠AOC = ${2 * x}°. Find ∠ADC.`, kind: 'num', ans: 180 - x, unit: '°', how: `∠ABC = ${2 * x}° ÷ 2 = ${x}° (∠ at centre = 2 ∠ at circumference). ABCD is cyclic, so ∠ADC = 180° − ${x}° = ${180 - x}° (∠s in opp. segments).` }),
    sSum: (a, b, r, minus) => ({ q: `Simplify √${a * a * r} ${minus ? '−' : '+'} √${b * b * r}`, kind: 'surd', ans: { k: minus ? a - b : a + b, r }, how: `√${a * a * r} = ${a}√${r} and √${b * b * r} = ${b}√${r}, so ${minus ? a - b : a + b}√${r}.` }),
    sProd: (p, m, q, n) => { const s = surd(m * n); return { q: `Simplify ${p}√${m} × ${q}√${n}`, kind: 'surd', ans: { k: p * q * s.k, r: s.r }, how: `${p} × ${q} = ${p * q} and √${m} × √${n} = √${m * n} = ${sstr(s.k, s.r)}, so ${sstr(p * q * s.k, s.r)}.` }; }
  };
  const H = hardQ;
  const hard = {
    order: [
      () => exprQ(() => `${R(2, 9)} × (${R(10, 30)} − ${R(2, 5)}²) ÷ ${R(2, 4)}`),
      () => exprQ(() => `(${R(2, 9)} − ${R(10, 20)}) × ${R(2, 6)} + ${R(20, 60)} ÷ ${R(2, 5)}`),
      () => exprQ(() => `${R(2, 4)} × [${R(20, 40)} − (${R(2, 9)} + ${R(2, 9)}) × ${R(2, 3)}] ÷ ${R(2, 4)}`),
      () => exprQ(() => `${R(48, 96)} ÷ (${R(2, 4)} × ${R(2, 3)}) − ${R(2, 9)} × ${R(2, 9)}`)
    ],
    divis: [
      () => { const d = pick([3, 9]), pre = String(R(1, 99)), post = String(R(10, 99)); return H.digit(pre, post, d); },
      () => { const [a, b] = pick([[3, 4], [3, 5], [2, 9], [3, 8], [4, 9]]), n = Math.random() < .5 ? a * b * R(50, 900) : a * R(100, 3000) + (Math.random() < .5 ? 0 : 1); return H.both(n, a, b); },
      () => { const n = Math.random() < .5 ? 11 * R(1000, 90000) : R(10000, 999999), row = divis(String(n)).rows.find(r => r.d === 11); return { q: `Is <b>${n}</b> divisible by <b>11</b>? Use the test, not a calculator.`, kind: 'yn', ans: row.yes, how: row.work, set: { num: String(n), d: 11 } }; }
    ],
    indices: [
      () => H.fracPow(...pick([[8, 2, 3], [27, 2, 3], [16, 3, 4], [125, 2, 3], [32, 3, 5], [4, 3, 2], [9, 3, 2], [64, 2, 3], [81, 3, 4], [25, 3, 2]])),
      () => H.negFrac(R(2, 5), R(2, 3)),
      () => H.solveX(R(2, 5), R(2, 4)),
      () => H.laws(R(2, 9), R(2, 4), R(2, 3), R(2, 9), R(2, 9))
    ],
    signs: [
      () => { const d = nz(-6, 6), c = d * nz(-9, 9); return H.mixSigns(nz(-9, 9) * (Math.random() < .5 ? -1 : 1), -R(2, 9), c, d); },
      () => H.powSigns(R(2, 4), R(2, 3), R(2, 6))
    ],
    angles: [
      () => H.sides(pick([5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 36])),
      () => H.quadX(pick([[1, 2, 3, 4], [2, 3, 4, 6], [1, 2, 2, 3], [3, 4, 5, 6], [1, 1, 2, 2]])),
      () => H.isoExt(2 * R(10, 70))
    ],
    circles: [() => H.isoCentre(2 * R(15, 75)), () => H.twoTan(R(25, 110)), () => H.centreCyc(R(25, 85))],
    surds: [
      () => { const r = pick(SQF), a = R(2, 6), b = R(1, 5), minus = Math.random() < .5; return a === b ? H.sSum(a, b, r, false) : H.sSum(Math.max(a, b), Math.min(a, b), r, minus); },
      () => { const [m, n] = pick([[6, 3], [2, 10], [3, 15], [6, 10], [5, 10], [2, 6], [3, 6], [7, 14]]); return H.sProd(R(2, 5), m, R(2, 4), n); }
    ]
  };
  const makeQ = (rule, sub, lv = 2) => {
    if (lv === 1) return easy[rule](sub);
    if (lv === 3) { const i = R(0, hard[rule].length - 1); return { ...hard[rule][i](), hk: i }; }
    return gen[rule](sub);
  };

  TT.mr = { tokens, parse, evaluate, render, numStr, DIVS, divis, LAWS, indices, ipow, signs, poly, sidesFromExterior, surd, sstr, surdSteps, mulRoot, divRoot, rationalise, dir, angle, arcAway, roundTo, gen, readNum, mark, makeQ, hardQ, hard };

  // Printable: <sup> to Unicode superscripts where every character has one, else ^x or ^(x); other tags dropped.
  const SUPC = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '−': '⁻', '-': '⁻', x: 'ˣ' };
  const plain = s => s.replace(/<sup>(.*?)<\/sup>/g, (_, x) => [...x].every(c => SUPC[c]) ? [...x].map(c => SUPC[c]).join('') : '^' + (x.length > 1 ? `(${x})` : x)).replace(/<[^>]+>/g, '');
  const SUBS = { indices: LAWS, angles: ['line', 'point', 'vert', 'tri', 'quad', 'par', 'poly'], surds: ['simp', 'mul', 'div', 'rat'], circles: ['centre', 'semi', 'seg', 'cyclic', 'tan'] };
  TT.qmakers.mathrules = {
    make(lv) {
      const rule = pick(Object.keys(gen)), q = makeQ(rule, SUBS[rule] && pick(SUBS[rule]), lv);
      if (q.kind === 'yn') return { q: plain(q.q), a: q.ans ? 'Yes' : 'No', choices: ['Yes', 'No'] };
      return { q: plain(q.q), a: q.kind === 'surd' ? sstr(q.ans.k, q.ans.r) : M(q.ans) + (q.unit || '') };
    }
  };

  // ---- Drawing helpers (all numbers, never user text).
  const f1 = v => (Math.round(v * 10) / 10).toString();
  const pt = (V, deg, r) => [V[0] + r * Math.cos(deg * RAD), V[1] + r * Math.sin(deg * RAD)];
  const xy = p => `${f1(p[0])} ${f1(p[1])}`;
  const COL = { A: '#3653d4', B: '#e8590c', C: '#0b7a4b', D: '#ae3ec9', ink: '#16181f', soft: '#4b5163', hand: '#5f3dc4' };
  const DEFS = `<defs><filter id="mr-sh" x="-40%" y="-40%" width="180%" height="180%"><feDropShadow dx="0" dy="1.5" stdDeviation="1.6" flood-color="#16181f" flood-opacity=".22"/></filter>
    <radialGradient id="mr-disc" cx=".42" cy=".35" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e6ebff"/></radialGradient>
    <linearGradient id="mr-tA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#748ffc"/><stop offset="1" stop-color="#3653d4"/></linearGradient>
    <linearGradient id="mr-tB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffa94d"/><stop offset="1" stop-color="#e8590c"/></linearGradient>
    <linearGradient id="mr-tC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#38d9a9"/><stop offset="1" stop-color="#0b7a4b"/></linearGradient>
    <linearGradient id="mr-tD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#da77f2"/><stop offset="1" stop-color="#9c36b5"/></linearGradient>
    <linearGradient id="mr-tG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1f3f5"/><stop offset="1" stop-color="#dee2e6"/></linearGradient>
    <marker id="mr-ar" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#0b7a4b"/></marker></defs>`;
  const svgw = (W, H, inner, label) => `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}">${DEFS}${inner}</svg>`;
  const tx = (x, y, s, o = '') => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="middle" dominant-baseline="middle" class="mr-t" ${o}>${s}</text>`;
  const pw = (b, e, rest = '') => `${b}<tspan dy="-9" font-size="68%">${e}</tspan><tspan dy="9">${rest || ' '}</tspan>`;
  // Sector at V from angle `start` sweeping `sweep` degrees (positive = clockwise on screen).
  const sector = (V, start, sweep, r, c, cls = '') => {
    if (sweep >= 359.5) return `<circle cx="${f1(V[0])}" cy="${f1(V[1])}" r="${r}" fill="${c}" fill-opacity=".22" stroke="${c}" stroke-width="2"/>`;
    const a = pt(V, start, r), b = pt(V, start + sweep, r);
    return `<path class="${cls}" d="M${xy(V)}L${xy(a)}A${r} ${r} 0 ${sweep > 180 ? 1 : 0} 1 ${xy(b)}Z" fill="${c}" fill-opacity=".22" stroke="${c}" stroke-width="2"/>`;
  };
  const between = (V, P1, P2) => { const a = dir(V, P1), s = mod(dir(V, P2) - a); return s <= 180 ? { start: a, sweep: s } : { start: dir(V, P2), sweep: 360 - s }; };
  const arcOfSize = (V, P1, P2, size) => { const a = dir(V, P1), s = mod(dir(V, P2) - a); return Math.abs(s - size) < 1 ? { start: a, sweep: s } : { start: dir(V, P2), sweep: 360 - s }; };
  const lab = (V, start, sweep, r, s, c) => { const p = pt(V, start + sweep / 2, r); return `<text x="${f1(p[0])}" y="${f1(p[1])}" text-anchor="middle" dominant-baseline="middle" class="mr-lab" fill="${c}">${s}</text>`; };
  const rmark = (V, d1, d2, s = 13, c = COL.ink) => { const a = pt(V, d1, s), b = pt(V, d2, s); return `<path d="M${xy(a)}L${xy([a[0] + b[0] - V[0], a[1] + b[1] - V[1]])}L${xy(b)}" fill="none" stroke="${c}" stroke-width="2"/>`; };
  const seg = (A, B, c = COL.ink, w = 3, o = '') => `<line x1="${f1(A[0])}" y1="${f1(A[1])}" x2="${f1(B[0])}" y2="${f1(B[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${o}/>`;
  const handle = (id, p, name) => `<g class="mr-hd" data-h="${id}" data-x="${f1(p[0])}" data-y="${f1(p[1])}" tabindex="0" role="button" aria-label="Point ${name}: drag it, or use the arrow keys"><circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="24" fill="transparent"/><circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="11" fill="#fff" stroke="${COL.hand}" stroke-width="3.5" filter="url(#mr-sh)"/><circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="4" fill="${COL.hand}"/></g>`;
  const vlab = (p, from, s, d = 22) => { const a = dir(from, p), q = pt(p, a, d); return tx(q[0], q[1], s, 'font-weight="700"'); };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // A row of tiles: items {s, c, x (struck out), d (delay)} or {op}.
  const tileRow = (items, y, W, tw = 40) => {
    const G = 6, OW = 30, width = items.reduce((a, it) => a + (it.op != null ? OW : tw + G), 0);
    let x = (W - width) / 2, h = '';
    items.forEach((it, i) => {
      if (it.op != null) { h += tx(x + OW / 2, y + tw / 2, it.op, 'font-size="22"'); x += OW; return; }
      h += `<g class="mr-pop" style="animation-delay:${(it.d ?? i * .03).toFixed(2)}s"><rect x="${f1(x)}" y="${y}" width="${tw}" height="${tw}" rx="9" fill="url(#mr-t${it.c || 'A'})" filter="url(#mr-sh)" opacity="${it.x ? .3 : 1}"/>${tx(x + tw / 2, y + tw / 2 + 1, it.s, `fill="#fff" font-size="${tw > 50 ? 15 : 18}"`)}${it.x ? `<line class="mr-draw" style="--len:70" x1="${f1(x + 2)}" y1="${y + tw - 2}" x2="${f1(x + tw - 2)}" y2="${y + 2}" stroke="#c92a2a" stroke-width="4" stroke-linecap="round"/>` : ''}</g>`;
      x += tw + G;
    });
    return h;
  };
  const DIV_WHY = {
    2: 'Every ten is a multiple of 2 (10 = 2 × 5), so the tens, hundreds and thousands are always even. Only the ones digit decides.',
    3: '10 = 9 + 1, 100 = 99 + 1, 1000 = 999 + 1. The 9s, 99s and 999s are all multiples of 3, so the leftovers are just the digits themselves. Add the digits.',
    4: '100 = 4 × 25, so every hundred is a multiple of 4. Only the last two digits decide.',
    5: '10 = 5 × 2, so the tens and everything bigger are multiples of 5. Only the ones digit decides: it must be 0 or 5.',
    6: '6 = 2 × 3, and 2 and 3 share no factor. So a number divides by 6 exactly when it passes the test for 2 and the test for 3.',
    8: '1000 = 8 × 125, so every thousand is a multiple of 8. Only the last three digits decide.',
    9: '10 = 9 + 1, 100 = 99 + 1, 1000 = 999 + 1. The 9s, 99s and 999s are multiples of 9, so the leftovers are just the digits. Add the digits.',
    10: 'The tens and everything bigger are multiples of 10. The ones digit must be 0.',
    11: '10 = 11 − 1, 100 = 99 + 1, 1000 = 1001 − 1, 10000 = 9999 + 1 … 11, 99, 1001 and 9999 are multiples of 11, so the digits leave +1, −1, +1, −1 … Add and subtract the digits in turn, starting from the ones.'
  };

  const RULES = [
    { id: 'order', name: 'Order of operations' },
    { id: 'divis', name: 'Divisibility' },
    { id: 'indices', name: 'Indices', subs: [['mul', 'a<sup>m</sup> × a<sup>n</sup>'], ['div', 'a<sup>m</sup> ÷ a<sup>n</sup>'], ['pow', '(a<sup>m</sup>)<sup>n</sup>'], ['zero', 'a<sup>0</sup>'], ['neg', 'a<sup>−n</sup>'], ['root', 'a<sup>1/n</sup>'], ['prod', '(ab)<sup>n</sup>']] },
    { id: 'signs', name: 'Signs (+ −)' },
    { id: 'angles', name: 'Angle rules', subs: [['line', 'Straight line'], ['point', 'At a point'], ['vert', 'Vertically opposite'], ['tri', 'Triangle'], ['quad', 'Quadrilateral'], ['par', 'Parallel lines'], ['poly', 'Polygons']] },
    { id: 'surds', name: 'Surds', subs: [['simp', 'Simplify √n'], ['mul', '√a × √b'], ['div', '√a ÷ √b'], ['rat', 'Rationalise a/√b']] },
    { id: 'circles', name: 'Circle properties', subs: [['centre', 'Angle at centre'], ['semi', 'Semicircle'], ['seg', 'Same segment'], ['cyclic', 'Cyclic quadrilateral'], ['tan', 'Tangents']] }
  ];
  const CARDS = {
    indices: {
      mul: ['a<sup>m</sup> × a<sup>n</sup> = a<sup>m + n</sup>', 'Same base, multiplying: <b>add</b> the indices.'],
      div: ['a<sup>m</sup> ÷ a<sup>n</sup> = a<sup>m − n</sup>', 'Same base, dividing: <b>subtract</b> the indices.'],
      pow: ['(a<sup>m</sup>)<sup>n</sup> = a<sup>mn</sup>', 'A power of a power: <b>multiply</b> the indices.'],
      zero: ['a<sup>0</sup> = 1', 'Any non-zero number to the power 0 is 1.'],
      neg: ['a<sup>−n</sup> = 1 / a<sup>n</sup>', 'A negative index means "one over" the positive power.'],
      root: ['a<sup>1/n</sup> = <sup>n</sup>√a', 'A fraction index 1/n means the n-th root. a<sup>1/2</sup> = √a.'],
      prod: ['(ab)<sup>n</sup> = a<sup>n</sup>b<sup>n</sup>', 'A power of a product: each factor gets the power.']
    },
    angles: {
      line: ['a + b = 180°', 'Angles on a straight line add up to 180°.', 'adj. ∠s on a str. line'],
      point: ['a + b + c = 360°', 'Angles at a point add up to 360°.', '∠s at a point'],
      vert: ['a = c and b = d', 'Vertically opposite angles are equal.', 'vert. opp. ∠s'],
      tri: ['a + b + c = 180°', 'Angles in a triangle add up to 180°. The exterior angle equals the sum of the two interior opposite angles: e = a + b.', '∠ sum of △ · ext. ∠ of △'],
      quad: ['a + b + c + d = 360°', 'Angles in a quadrilateral add up to 360°.', '∠ sum of quad.'],
      par: ['F: equal · Z: equal · C: add to 180°', 'With parallel lines, corresponding angles (F) are equal, alternate angles (Z) are equal, and co-interior angles (C) add up to 180°.', 'corr. ∠s · alt. ∠s · int. ∠s'],
      poly: ['Interior sum = (n − 2) × 180°', 'Exterior angles of any polygon add up to 360°. For a regular polygon, each exterior angle = 360° ÷ n and each interior angle = 180° − exterior angle.', '∠ sum of polygon · ext. ∠s of polygon']
    },
    surds: {
      simp: ['√(ab) = √a × √b', 'Split off the biggest square factor and take its root: √72 = √36 × √2 = 6√2.'],
      mul: ['√a × √b = √(ab)', 'Multiply under one root, then simplify. Also √a × √a = a.'],
      div: ['√a ÷ √b = √(a/b)', 'Divide under one root, then simplify.'],
      rat: ['a/√b = a√b / b', 'Multiply top and bottom by √b so the bottom has no root.']
    },
    circles: {
      centre: ['∠AOB = 2 × ∠APB', 'The angle at the centre is twice the angle at the circumference standing on the same arc.', '∠ at centre = 2 ∠ at circumference'],
      semi: ['∠APB = 90°', 'The angle in a semicircle is a right angle.', 'rt. ∠ in semicircle'],
      seg: ['∠APB = ∠AQB', 'Angles in the same segment are equal.', '∠s in same segment'],
      cyclic: ['∠A + ∠C = 180°,  ∠B + ∠D = 180°', 'Opposite angles of a cyclic quadrilateral add up to 180°.', '∠s in opp. segments'],
      tan: ['OT ⟂ PT  and  PT₁ = PT₂', 'A tangent meets the radius at 90° at the point of contact. The two tangents from an outside point are equal in length.', 'tan. ⊥ rad. · tangents from ext. pt.']
    }
  };

  TT.tools.mathrules = {
    name: 'Maths rules', subject: 'Maths', level: 'P4–Sec 4',
    blurb: 'Explore the big rules — BODMAS, divisibility, indices, signs, angles, surds and circle properties — see why each works, try your own numbers and take a challenge.',
    mount(el) {
      const still = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
      const st = {
        rule: 'order', sub: { indices: 'mul', angles: 'line', surds: 'simp', circles: 'centre' },
        order: { expr: '3 + 4 × (6 − 2)²' }, divis: { num: '7128', d: 11 }, indices: { a: 2, m: 3, n: 4, b: 5 },
        signs: { a: -3, op: '*', b: -4 }, surds: { n: 72, a: 6, b: 3 },
        g: { line: 50, point: [-30, -150, 95], vert: 62, tri: [[70, 215], [330, 215], [150, 60]], quad: [[70, 200], [320, 225], [300, 70], [120, 50]], par: 62, pair: 'corr', poly: 6,
          centre: { A: 125, B: 55, P: -90 }, semi: -56, seg: { A: 160, B: 20, P: -130, Q: -50 }, cyc: [-150, -60, 30, 140], tan: { phi: 0, th: 50 } }
      };
      let q = null, timer = 0, steps = [], si = 0;
      el.innerHTML = `
      <style>
        .mr-card{background:#fff;color:#16181f;box-shadow:0 6px 18px rgba(22,24,31,.07);border-color:#dcd9cf}
        .mr-big{font:600 clamp(24px,3.6vw,38px)/1.25 Fredoka,system-ui,sans-serif;margin:2px 0 6px;color:#3653d4}
        .mr-big sup{font-size:.6em}
        .mr-tag{display:inline-block;background:#eef2ff;color:#3653d4;border-radius:999px;padding:3px 12px;font-size:15px;font-weight:700;margin-top:4px}
        .mr-card p{margin:.3em 0;font-size:18px}
        .mr-box{background:#fff;color:#16181f;border:1px solid #dcd9cf;border-radius:16px;padding:12px;box-shadow:0 6px 18px rgba(22,24,31,.07)}
        .mr-box svg{width:100%;display:block}
        .mr-drag{touch-action:none;user-select:none;-webkit-user-select:none}
        .mr-hd{cursor:grab}.mr-hd:focus{outline:none}.mr-hd:focus-visible circle:nth-child(2){stroke:#fab005;stroke-width:5}
        .mr-t{font:600 18px Fredoka,system-ui,sans-serif;fill:#16181f}
        .mr-lab{font:700 16px Fredoka,system-ui,sans-serif;paint-order:stroke;stroke:#fff;stroke-width:4px;stroke-linejoin:round}
        .mr-h3{font:600 20px Fredoka,system-ui,sans-serif;margin:0 0 8px}
        .mr-why{font-size:17px;line-height:1.45;margin-top:8px;min-height:2.6em}
        .mr-ctl{margin-top:8px;align-items:center}
        .mr-sub{margin-top:8px}.mr-sub button{font-weight:600}
        .mr-hl{background:#ffe066;color:#16181f;border-radius:6px;padding:0 4px;box-shadow:0 0 0 2px #fab005}
        .mr-ev{list-style:none;padding:0;margin:0}
        .mr-ev li{display:grid;grid-template-columns:44px 1fr;gap:4px 10px;align-items:center;padding:8px 10px;border-radius:12px;margin-bottom:6px;opacity:.55}
        .mr-ev li.mr-cur{opacity:1;background:#f8f9ff;box-shadow:inset 0 0 0 2px #dbe4ff}
        .mr-ev .mr-ex{font:600 clamp(20px,2.6vw,26px) Fredoka,system-ui,sans-serif}
        .mr-ev .mr-calc{grid-column:2;font-size:15px;color:#4b5163}
        .mr-bd{display:inline-grid;place-items:center;width:40px;height:40px;border-radius:10px;color:#fff;font:700 15px Fredoka,system-ui,sans-serif}
        .mr-bd[data-k=B]{background:#5f3dc4}.mr-bd[data-k=O]{background:#c2255c}.mr-bd[data-k=DM]{background:#3653d4}.mr-bd[data-k=AS]{background:#0b7a4b}.mr-bd[data-k=N]{background:#495057}.mr-bd[data-k=E]{background:#16181f}
        .mr-letters{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
        .mr-let{display:grid;justify-items:center;padding:8px 12px;border-radius:14px;border:2px solid #dcd9cf;min-width:92px;transition:transform .25s,box-shadow .25s,background .25s}
        .mr-let b{font:600 26px Fredoka,system-ui,sans-serif}.mr-let small{color:#4b5163}
        .mr-let.mr-on{background:#fff3bf;border-color:#fab005;transform:translateY(-3px);box-shadow:0 6px 14px rgba(250,176,5,.35)}
        .mr-arr{font-size:22px;color:#868e96}
        .mr-wide{font:600 22px Fredoka,system-ui,sans-serif!important}
        .mr-in{animation:mr-in .45s cubic-bezier(.2,.8,.3,1) both}
        @keyframes mr-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
        .mr-pop{animation:mr-pop .45s cubic-bezier(.2,.9,.3,1.3) both;transform-box:fill-box;transform-origin:center}
        @keyframes mr-pop{from{opacity:0;transform:scale(.3)}to{opacity:1;transform:none}}
        .mr-draw{stroke-dasharray:var(--len);stroke-dashoffset:var(--len);animation:mr-draw .8s .15s ease-out forwards}
        @keyframes mr-draw{to{stroke-dashoffset:0}}
        .mr-rows{display:grid;gap:6px;margin-top:10px}
        .mr-row{display:grid;grid-template-columns:52px 1fr 64px;gap:10px;align-items:center;text-align:left;font-weight:500;justify-content:stretch;border:2px solid #dcd9cf;width:100%}
        .mr-row b{font:600 22px Fredoka,system-ui,sans-serif}
        .mr-yes,.mr-no{border-radius:999px;padding:3px 0;text-align:center;font-weight:800}
        .mr-yes{background:#d3f9d8;color:#0b7a4b}.mr-no{background:#ffe3e3;color:#c92a2a}
        .mr-in2{display:flex;flex-wrap:wrap;gap:10px;align-items:end;margin:8px 0}
        .mr-in2 label{display:block;font-size:14px;margin:0 0 2px;font-weight:700}
        .mr-in2 input{width:92px!important;font-size:20px!important;text-align:center}
        .mr-in2 select{font-size:22px!important;min-width:70px}
        .mr-res{margin-top:6px}.mr-res sup{font-size:.6em}
        .mr-lines{font:600 clamp(19px,2.4vw,24px)/1.5 Fredoka,system-ui,sans-serif;padding:8px 6px}
        .mr-lines div{padding:4px 0}
        .mr-q{font-size:19px;margin:6px 0 10px}
        .mr-chips .chip{min-height:44px}
        .mr-rt{font:600 30px Fredoka,system-ui,sans-serif}
        .mr-warn{color:#c92a2a;font-weight:700}
        @media (prefers-reduced-motion:reduce){.mr-in,.mr-pop,.mr-draw{animation:none!important;stroke-dashoffset:0!important}.mr-let{transition:none}}
      </style>
      <div class="seg" id="mr-rules" role="group" aria-label="Rule">${RULES.map(r => `<button data-r="${r.id}">${r.name}</button>`).join('')}</div>
      <div class="seg mr-sub" id="mr-sub" role="group" aria-label="Which rule"></div>
      <div class="card mr-card" id="mr-card"></div>
      <div class="split" style="margin-top:14px">
        <div class="mr-box">
          <h3 class="mr-h3" id="mr-pich">Why it works</h3>
          <div id="mr-pic"></div>
          <div class="row mr-ctl" id="mr-ctl"><button id="mr-back">◀ Back</button><button class="pri" id="mr-next">Next step ▶</button><button id="mr-play">▶ Play</button><span class="note" id="mr-count" aria-live="polite"></span></div>
          <div class="mr-why" id="mr-why" aria-live="polite"></div>
        </div>
        <div class="panel">
          <h3 class="mr-h3">Try it</h3>
          <div id="mr-try"></div>
          <div class="card"><b>Challenge</b><div class="mr-q" id="mr-q"></div><div class="row" id="mr-cha"></div><p id="mr-r" aria-live="polite"></p></div>
        </div>
      </div>`;
      const $ = id => el.querySelector('#' + id);
      const num = (id, v, label, o = '') => `<span><label for="mr-${id}">${label}</label><input id="mr-${id}" type="number" inputmode="numeric" value="${v}" ${o}></span>`;
      const intIn = (id, lo, hi) => { const x = $(id); if (!x || x.value === '') return null; const v = Number(x.value); return Number.isInteger(v) && v >= lo && v <= hi ? v : null; };
      const card = (big, words, tag) => { $('mr-card').innerHTML = `<div class="mr-big mr-in">${big}</div><p>${words}</p>${tag ? `<span class="mr-tag">Reason to write: ${tag}</span>` : ''}`; };

      // ---- Step viewer
      const stop = () => clearTimeout(timer);
      const drawStep = () => {
        const s = steps[si]; if (!s) return;
        $('mr-pic').innerHTML = s.pic; $('mr-why').innerHTML = s.text || '';
        $('mr-count').textContent = `Step ${si + 1} of ${steps.length}`;
        $('mr-back').disabled = !si; $('mr-next').disabled = si >= steps.length - 1;
        if (s.after) s.after();
      };
      const setSteps = (arr, keep) => { stop(); steps = arr; si = keep ? Math.min(si, arr.length - 1) : 0; $('mr-ctl').hidden = arr.length < 2; drawStep(); };
      $('mr-back').onclick = () => { stop(); if (si) { si--; drawStep(); } };
      $('mr-next').onclick = () => { stop(); if (si < steps.length - 1) { si++; drawStep(); } };
      $('mr-play').onclick = () => {
        stop(); si = 0; drawStep();
        const tick = () => { if (!el.isConnected) return; if (si < steps.length - 1) { si++; drawStep(); timer = setTimeout(tick, 1500); } };
        timer = setTimeout(tick, still ? 1200 : 900);
      };

      // ---- Draggable diagrams
      const setDrag = (W, H, draw, move, label) => {
        stop(); steps = []; $('mr-ctl').hidden = true;
        $('mr-pic').innerHTML = `<svg class="mr-drag" viewBox="0 0 ${W} ${H}" role="group" aria-label="${label}. Drag the purple dots."></svg>`;
        const svg = $('mr-pic').querySelector('svg');
        const redraw = () => { const r = draw(); svg.innerHTML = DEFS + r.svg; $('mr-why').innerHTML = r.why; };
        let h = null;
        const at = e => { const m = svg.getScreenCTM(); if (!m) return null; const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()); return [p.x, p.y]; };
        const go = (id, p) => { if (p && move(id, p) !== false) redraw(); };
        svg.addEventListener('pointerdown', e => { const g = e.target.closest('[data-h]'); if (!g) return; h = g.dataset.h; svg.setPointerCapture(e.pointerId); e.preventDefault(); });
        svg.addEventListener('pointermove', e => { if (h) go(h, at(e)); });
        svg.addEventListener('pointerup', () => h = null); svg.addEventListener('pointercancel', () => h = null);
        svg.addEventListener('keydown', e => {
          const g = e.target.closest('[data-h]'), k = { ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: [0, -6], ArrowDown: [0, 6] }[e.key];
          if (!g || !k) return; e.preventDefault();
          const id = g.dataset.h; go(id, [+g.dataset.x + k[0], +g.dataset.y + k[1]]);
          const n = svg.querySelector(`[data-h="${id}"]`); if (n) n.focus();
        });
        redraw(); return redraw;
      };

      const VIEW = {};
      // ---------- 1. Order of operations
      const ORDER_PRE = ['3 + 4 × (6 − 2)²', '20 − 12 ÷ 4 × 2', '(5 + 3) × 2²', '−3² + (−3)²', '18 ÷ (2 + 1) × 3', '7 − 2 × (4 − 9)', '2 × [10 − (3 + 1)²] ÷ 4'];
      const LETTER = { B: 'Brackets first: work out what is inside them (using BODMAS inside too).', O: 'Orders next: powers and roots.', DM: 'Divide and multiply, working from the left.', AS: 'Add and subtract, working from the left.', N: 'Take the negative of the number.' };
      VIEW.order = () => {
        $('mr-card').innerHTML = `<div class="mr-letters mr-in" id="mr-let">${[['B', 'B', 'Brackets', '( ) [ ]'], ['O', 'O', 'Orders', 'powers, roots'], ['DM', 'D M', 'Divide · Multiply', 'left → right'], ['AS', 'A S', 'Add · Subtract', 'left → right']].map(([k, l, a, b]) => `<div class="mr-let" data-k="${k}"><b>${l}</b><span>${a}</span><small>${b}</small></div>`).join('<span class="mr-arr" aria-hidden="true">→</span>')}</div>
          <p>÷ and × are equal partners: do whichever comes first from the left. The same goes for + and −.</p>`;
        $('mr-try').innerHTML = `<label for="mr-ex">Type a calculation</label><input id="mr-ex" class="mr-wide" value="${TT.esc(st.order.expr)}" autocomplete="off" spellcheck="false">
          <div class="chips row mr-chips" id="mr-pre" style="margin-top:8px">${ORDER_PRE.map(p => `<button class="chip">${p}</button>`).join('')}</div>
          <div class="big mr-res" id="mr-res" aria-live="polite"></div><p class="note">Type x or * for ×, / for ÷, ^ for a power (2^3), and use brackets.</p>`;
        const go = () => {
          const e = evaluate(st.order.expr), res = $('mr-res');
          if (!e.steps.length && e.error) { res.innerHTML = `<span class="bad" style="font-size:20px">${TT.esc(e.error)}</span>`; setSteps([{ pic: `<p class="note">Fix the calculation to see the steps.</p>`, text: '' }]); return; }
          const done = e.error ? `<span class="bad">${TT.esc(e.error)}</span>` : `= ${numStr(e.value)}${e.value.d !== 1 && numStr(e.value).includes('/') ? ` ≈ ${M(+(e.value.n / e.value.d).toFixed(4))}` : ''}`;
          res.innerHTML = done;
          const lines = e.steps.map(s => ({ ...s })), N = lines.length;
          const arr = [];
          for (let j = 0; j <= N; j++) {
            const html = lines.slice(0, j + 1).map((s, i) => i < N
              ? `<li class="${i === j ? 'mr-cur mr-in' : ''}"><span class="mr-bd" data-k="${s.letter}">${s.letter === 'DM' ? 'D M' : s.letter === 'AS' ? 'A S' : s.letter === 'N' ? '−' : s.letter}</span><span class="mr-ex">${s.html}</span><span class="mr-calc">${i <= j - 1 || i === j ? s.calc : ''}</span></li>`
              : `<li class="mr-cur mr-in"><span class="mr-bd" data-k="E">=</span><span class="mr-ex">${done}</span></li>`).join('');
            const cur = lines[j];
            arr.push({ pic: `<ol class="mr-ev">${html}</ol>`, text: cur ? `<b>${cur.letter === 'B' ? 'B' : cur.letter === 'O' ? 'O' : cur.letter === 'DM' ? 'D/M' : cur.letter === 'AS' ? 'A/S' : '−'}:</b> ${LETTER[cur.letter]} The highlighted part is next: <b>${cur.calc}</b>.` : e.error ? 'The calculation cannot be finished.' : `Done: the answer is <b>${numStr(e.value)}</b>.`, after: () => el.querySelectorAll('.mr-let').forEach(x => x.classList.toggle('mr-on', !!cur && x.dataset.k === cur.letter)) });
          }
          setSteps(arr);
        };
        $('mr-ex').oninput = e => { st.order.expr = e.target.value; go(); };
        $('mr-pre').querySelectorAll('button').forEach(b => b.onclick = () => { st.order.expr = b.textContent; $('mr-ex').value = b.textContent; go(); });
        go();
      };

      // ---------- 2. Divisibility
      VIEW.divis = () => {
        $('mr-card').innerHTML = `<div class="mr-big mr-in" style="font-size:clamp(18px,2.2vw,24px);color:#16181f">
          <b style="color:#3653d4">2</b> last digit even · <b style="color:#3653d4">3</b> digit sum ÷ 3 · <b style="color:#3653d4">4</b> last two digits ÷ 4 · <b style="color:#3653d4">5</b> ends in 0 or 5 · <b style="color:#3653d4">6</b> passes 2 and 3 · <b style="color:#3653d4">8</b> last three digits ÷ 8 · <b style="color:#3653d4">9</b> digit sum ÷ 9 · <b style="color:#3653d4">10</b> ends in 0 · <b style="color:#3653d4">11</b> alternating sum ÷ 11</div>
          <p>Each test looks at a small part of the number, because the rest is always a multiple.</p>`;
        $('mr-try').innerHTML = `<label for="mr-n">Type a whole number</label><input id="mr-n" class="mr-wide" inputmode="numeric" value="${TT.esc(st.divis.num)}" autocomplete="off"><div id="mr-dv" class="mr-rows" aria-live="polite"></div>`;
        const pic = (r, row) => {
          const L = r.digits.length, bw = Math.min(50, 560 / L), W = 620, x0 = (W - L * (bw + 4)) / 2, y = 70;
          const on = i => row.use !== 'last' || i >= L - row.k;
          let h = '';
          r.digits.forEach((d, i) => {
            const x = x0 + i * (bw + 4), lit = on(i), c = row.use === 'alt' ? (r.sign[i] > 0 ? 'A' : 'B') : row.use === 'last' && !lit ? 'G' : 'A';
            h += `<g class="mr-pop" style="animation-delay:${(i * .05).toFixed(2)}s"><rect x="${f1(x)}" y="${y}" width="${f1(bw)}" height="${f1(bw * 1.15)}" rx="9" fill="url(#mr-t${c})" filter="url(#mr-sh)"/>${tx(x + bw / 2, y + bw * .58, d, `fill="${c === 'G' ? '#868e96' : '#fff'}" font-size="${f1(bw * .55)}"`)}</g>`;
            if (row.use === 'sum' && i) h += tx(x - 2, y - 16, '+', `fill="${COL.A}"`);
            if (row.use === 'alt') h += tx(x + bw / 2, y - 16, r.sign[i] > 0 ? '+' : '−', `fill="${r.sign[i] > 0 ? COL.A : COL.B}" font-size="22"`);
          });
          const yb = y + bw * 1.15 + 34;
          if (row.use === 'last') {
            const k = Math.min(row.k, L), xs = x0 + (L - k) * (bw + 4);
            if (L > k) h += `<path d="M${f1(x0)} ${yb - 16}v8H${f1(xs - 6)}v-8" fill="none" stroke="#868e96" stroke-width="2"/>` + tx((x0 + xs - 6) / 2, yb + 10, `a multiple of ${'1' + '0'.repeat(row.k)} — always ÷ ${row.d}`, 'font-size="15" fill="#4b5163"');
            h += `<path d="M${f1(xs)} ${yb - 16}v8H${f1(x0 + L * (bw + 4) - 4)}v-8" fill="none" stroke="${COL.A}" stroke-width="2.5"/>` + tx((xs + x0 + L * (bw + 4) - 4) / 2, yb + 10, row.d === 2 || row.d === 5 || row.d === 10 ? `test ${r.digits[L - 1]}` : `test ${+r.n.slice(-row.k)}`, `font-size="16" fill="${COL.A}"`);
          } else if (row.use === 'sum') h += tx(W / 2, yb, `digit sum = ${r.sum}`, `fill="${COL.A}" font-size="20"`);
          else if (row.use === 'alt') h += tx(W / 2, yb, `alternating sum = ${M(r.alt)}`, `fill="${COL.A}" font-size="20"`);
          else { const two = r.rows[0].yes, three = r.rows[1].yes; h += tx(W / 2, yb, `÷ 2: ${two ? '✓' : '✗'}    ÷ 3: ${three ? '✓' : '✗'}`, `fill="${two && three ? COL.C : '#c92a2a'}" font-size="20"`); }
          h += tx(W / 2, 22, `Is ${r.n} divisible by ${row.d}?  ${row.yes ? 'Yes' : 'No'}`, `font-size="20" fill="${row.yes ? COL.C : '#c92a2a'}"`);
          return svgw(W, yb + 30, h, `Digits of ${r.n} for the test for ${row.d}`);
        };
        const go = () => {
          const r = divis(st.divis.num);
          if (r.error) { $('mr-dv').innerHTML = `<p class="bad">${TT.esc(r.error)}</p>`; return; }
          $('mr-dv').innerHTML = r.rows.map(x => `<button class="mr-row" data-d="${x.d}" aria-pressed="${x.d === st.divis.d}"><b>÷${x.d}</b><span>${x.work}</span><span class="${x.yes ? 'mr-yes' : 'mr-no'}">${x.yes ? 'Yes' : 'No'}</span></button>`).join('');
          $('mr-dv').querySelectorAll('button').forEach(b => b.onclick = () => { st.divis.d = +b.dataset.d; go(); });
          const row = r.rows.find(x => x.d === st.divis.d);
          setSteps([{ pic: pic(r, row), text: `<b>Why the test for ${row.d} works:</b> ${DIV_WHY[row.d]}` }]);
        };
        $('mr-n').oninput = e => { st.divis.num = e.target.value; go(); };
        go();
      };

      // ---------- 3. Indices
      VIEW.indices = () => {
        const law = st.sub.indices, [big, words] = CARDS.indices[law], p = st.indices;
        card(big, words);
        const fields = { mul: [['a', 'Base a', 1, 12], ['m', 'm', -9, 9], ['n', 'n', -9, 9]], div: [['a', 'Base a', 1, 12], ['m', 'm', -9, 9], ['n', 'n', -9, 9]], pow: [['a', 'Base a', 1, 12], ['m', 'm', -6, 6], ['n', 'n', -6, 6]], zero: [['a', 'Base a', 1, 1000]], neg: [['a', 'Base a', 1, 12], ['n', 'n', 1, 9]], root: [['a', 'Number a', 0, 100000], ['n', 'Root n', 2, 6]], prod: [['a', 'a', 1, 12], ['b', 'b', 1, 12], ['n', 'n', 1, 5]] }[law];
        fields.forEach(([k, , lo, hi]) => { p[k] = clamp(p[k], lo, hi); });
        if (law === 'root' && (p.n < 2 || p.n > 6)) p.n = 2;
        if (law === 'neg' && p.n < 1) p.n = 2;
        if (law === 'root' && Math.round(p.a ** (1 / p.n)) ** p.n !== p.a) p.a = 2 ** p.n * (p.n === 2 ? 4 : 1);
        $('mr-try').innerHTML = `<div class="mr-in2">${fields.map(([k, l, lo, hi]) => num(k, p[k], l, `min="${lo}" max="${hi}"`)).join('')}</div><div class="big mr-res" id="mr-res" aria-live="polite"></div>`;
        const go = () => {
          for (const [k, , lo, hi] of fields) { const v = intIn('mr-' + k, lo, hi); if (v == null) { $('mr-res').innerHTML = `<span class="bad" style="font-size:18px">Use a whole number from ${M(lo)} to ${hi} for ${k}.</span>`; return; } p[k] = v; }
          const r = indices(law, p);
          $('mr-res').innerHTML = `${r.lhs} = ${r.steps.join(' = ')}${r.steps.length ? ' = ' : ''}${r.text ?? (law === 'root' ? `≈ ${+(p.a ** (1 / p.n)).toFixed(4)}` : 'a very big number')}`;
          setSteps(why(law, p, r), true);
        };
        fields.forEach(([k]) => $('mr-' + k).oninput = go);
        go();
      };
      const W6 = 640;
      const why = (law, p, r) => {
        const { a, m, n, b } = p, A = String(a), arr = [];
        const T = (k, c, x) => Array.from({ length: k }, (_, i) => ({ s: A, c, x: x && x(i), d: i * .04 }));
        const big = (s, y = 40) => tx(W6 / 2, y, s, 'font-size="26"');
        const finalPic = h => svgw(W6, 120, big(h, 60), 'The shortcut');
        const short = `${pw(a, M(r.index))}${r.text ? ' = ' + r.text : ''}`;
        if ((law === 'mul' || law === 'div') && m >= 1 && n >= 1 && m <= 8 && n <= 8) {
          if (law === 'mul') {
            arr.push({ pic: svgw(W6, 150, tileRow([...T(m, 'A'), { op: '×' }, ...T(n, 'B')], 30, W6) + tx(W6 / 2, 110, `${pw(a, m)} × ${pw(a, n)}`, 'font-size="22"'), 'Tiles'), text: `${a}<sup>${m}</sup> means ${m} lots of ${a} multiplied together, and ${a}<sup>${n}</sup> means ${n} lots.` });
            arr.push({ pic: svgw(W6, 150, tileRow([...T(m, 'A'), ...T(n, 'B')], 30, W6) + tx(W6 / 2, 110, `${m} + ${n} = ${m + n} lots of ${a}`, `font-size="22" fill="${COL.C}"`), 'Tiles together'), text: `Put them together: there are ${m} + ${n} = ${m + n} lots of ${a} multiplied.` });
          } else {
            const c = Math.min(m, n), bar = `<line x1="40" y1="${108}" x2="${W6 - 40}" y2="108" stroke="#16181f" stroke-width="3"/>`;
            const frac = x => svgw(W6, 220, tileRow(T(m, 'A', x ? i => i < c : null), 40, W6) + bar + tileRow(T(n, 'B', x ? i => i < c : null), 130, W6), 'Fraction of tiles');
            arr.push({ pic: frac(false), text: `Write the division as a fraction: ${m} lots of ${a} on top, ${n} lots on the bottom.` });
            arr.push({ pic: frac(true), text: `Each ${a} on top cancels with one ${a} on the bottom (${a} ÷ ${a} = 1). ${c} pairs cancel. ${m > n ? `${m - n} left on top, so the answer is ${a}<sup>${m - n}</sup>.` : m < n ? `${n - m} left on the bottom: 1/${a}<sup>${n - m}</sup>, which is ${a}<sup>${M(m - n)}</sup>. That is why negative indices mean "one over".` : 'Everything cancels, leaving 1. That is why a<sup>0</sup> = 1.'}` });
          }
        } else if (law === 'pow' && m >= 1 && n >= 1 && m * n <= 16) {
          const groups = []; for (let g = 0; g < n; g++) { if (g) groups.push({ op: '×' }); groups.push({ op: '(' }, ...T(m, 'ABCD'[g % 4]), { op: ')' }); }
          arr.push({ pic: svgw(W6, 150, tileRow(groups, 30, W6, m * n > 10 ? 28 : 36) + tx(W6 / 2, 110, `${n} lots of ${pw(a, m)}`, 'font-size="22"'), 'Groups of tiles'), text: `(${a}<sup>${m}</sup>)<sup>${n}</sup> means ${n} lots of ${a}<sup>${m}</sup> multiplied together.` });
          arr.push({ pic: svgw(W6, 150, tileRow(Array.from({ length: m * n }, (_, i) => ({ s: A, c: 'ABCD'[Math.floor(i / m) % 4] })), 30, W6, m * n > 10 ? 28 : 36) + tx(W6 / 2, 110, `${n} × ${m} = ${m * n} lots of ${a}`, `font-size="22" fill="${COL.C}"`), 'All tiles'), text: `Count them: ${n} groups of ${m} make ${n} × ${m} = ${m * n} lots of ${a}.` });
        } else if (law === 'zero' || law === 'neg') {
          const lo = law === 'neg' ? -Math.min(n, 5) : -2, hi = 3, rows = [];
          for (let k = hi; k >= lo; k--) rows.push(k);
          const target = law === 'zero' ? 0 : -n;
          rows.forEach((_, j) => {
            let h = '';
            rows.slice(0, j + 1).forEach((k, i) => {
              const y = 26 + i * 34, v = ipow(TT.F.F(a), k), hl = k === target;
              if (hl) h += `<rect x="150" y="${y - 15}" width="340" height="30" rx="8" fill="#fff3bf" stroke="#fab005" stroke-width="2"/>`;
              h += `<g class="${i === j ? 'mr-pop' : ''}">${tx(250, y, pw(a, M(k)), 'font-size="22"')}${tx(320, y, '=')}${tx(400, y, v ? numStr(v) : '…', `font-size="22" fill="${k < 0 ? COL.B : k ? COL.A : COL.C}"`)}</g>`;
              if (i) h += tx(560, y - 17, `÷ ${a}`, `font-size="15" fill="${COL.soft}"`);
            });
            const k = rows[j];
            arr.push({ pic: svgw(W6, 30 + rows.length * 34, h, 'Pattern of powers'), text: !j ? `Start with ${a}<sup>${k}</sup> = ${numStr(ipow(TT.F.F(a), k))}. Each time the index goes down by 1, we divide by ${a}.` : k > 0 ? `${a}<sup>${k}</sup> = ${numStr(ipow(TT.F.F(a), k))}.` : k === 0 ? `${a}<sup>1</sup> ÷ ${a} = 1, so <b>${a}<sup>0</sup> = 1</b>.` : `1 ÷ ${a} again: <b>${a}<sup>${M(k)}</sup> = 1/${a}<sup>${-k}</sup> = ${numStr(ipow(TT.F.F(a), k))}</b>.` });
          });
          return arr;
        } else if (law === 'root') {
          const lbl = `${a}^1/${n}`, its = []; for (let i = 0; i < n; i++) { if (i) its.push({ op: '×' }); its.push({ s: lbl, c: 'D', d: i * .08 }); }
          arr.push({ pic: svgw(W6, 150, tileRow(its, 30, W6, 66) + tx(W6 / 2, 120, `${n} lots of ${pw(a, '1/' + n)}`, 'font-size="22"'), 'Root tiles'), text: `Multiply ${n} lots of ${a}<sup>1/${n}</sup> together.` });
          arr.push({ pic: svgw(W6, 150, tileRow(its, 30, W6, 66) + tx(W6 / 2, 120, `${Array(n).fill('1/' + n).join(' + ')} = 1, so the answer is ${pw(a, 1)} = ${a}`, `font-size="20" fill="${COL.C}"`), 'Root tiles'), text: `Add the indices: ${Array(n).fill(`1/${n}`).join(' + ')} = 1. So ${n} lots of ${a}<sup>1/${n}</sup> make ${a}. A number that multiplies by itself ${n} times to give ${a} is the ${n === 2 ? 'square' : n === 3 ? 'cube' : n + 'th'} root of ${a}.` });
          arr.push({ pic: finalPic(`${pw(a, '1/' + n)} = ${n === 2 ? '' : n}√${a} ${r.text ? '= ' + r.text : '≈ ' + +(a ** (1 / n)).toFixed(4)}`), text: 'Shortcut: a<sup>1/n</sup> = <sup>n</sup>√a.' });
          return arr;
        } else if (law === 'prod' && n >= 1 && n <= 5) {
          const g = []; for (let i = 0; i < n; i++) { if (i) g.push({ op: '×' }); g.push({ op: '(' }, { s: String(a), c: 'A' }, { s: String(b), c: 'B' }, { op: ')' }); }
          arr.push({ pic: svgw(W6, 150, tileRow(g, 30, W6, 36) + tx(W6 / 2, 110, `${n} lots of (${a} × ${b})`, 'font-size="22"'), 'Product tiles'), text: `(${a} × ${b})<sup>${n}</sup> means ${n} lots of (${a} × ${b}).` });
          arr.push({ pic: svgw(W6, 150, tileRow([...Array.from({ length: n }, () => ({ s: String(a), c: 'A' })), { op: '×' }, ...Array.from({ length: n }, () => ({ s: String(b), c: 'B' }))], 30, W6, 36) + tx(W6 / 2, 110, `${pw(a, n)} × ${pw(b, n)}`, `font-size="22" fill="${COL.C}"`), 'Regrouped tiles'), text: `Multiplying can be done in any order, so group the ${a}s and the ${b}s: ${a}<sup>${n}</sup> × ${b}<sup>${n}</sup>.` });
          arr.push({ pic: finalPic(`(${a} × ${b})${pw('', n)} = ${pw(a, n)} × ${pw(b, n)}${r.text ? ' = ' + r.text : ''}`), text: 'Shortcut: (ab)<sup>n</sup> = a<sup>n</sup>b<sup>n</sup>.' });
          return arr;
        } else arr.push({ pic: svgw(W6, 90, tx(W6 / 2, 45, 'Pictures need small positive indices (1 to 8).', `font-size="18" fill="${COL.soft}"`), 'Note'), text: 'The rule works for every index, including negatives and zero. Try small numbers to see the picture.' });
        arr.push({ pic: finalPic(`${r.lhs.replace(/<sup>/g, '<tspan dy="-9" font-size="68%">').replace(/<\/sup>/g, '</tspan><tspan dy="9"> </tspan>')} = ${short}`), text: `${CARDS.indices[law][1]} ${r.steps.length ? 'Working: ' + r.lhs + ' = ' + r.steps.join(' = ') + '.' : ''}` });
        return arr;
      };

      // ---------- 4. Signs
      VIEW.signs = () => {
        $('mr-card').innerHTML = `<div class="mr-letters mr-in" style="gap:12px">
          <div class="mr-big" style="font-size:clamp(20px,2.6vw,28px)">+ × + = <b style="color:#0b7a4b">+</b> &nbsp; − × − = <b style="color:#0b7a4b">+</b><br>+ × − = <b style="color:#c92a2a">−</b> &nbsp; − × + = <b style="color:#c92a2a">−</b></div>
          <div><p><b>Same signs → positive. Different signs → negative.</b> ÷ follows the same rule.</p><p>Adding a negative = subtracting. Subtracting a negative = adding.</p></div></div>`;
        const p = st.signs;
        $('mr-try').innerHTML = `<div class="mr-in2">${num('sa', p.a, 'First number', 'min="-50" max="50"')}<span><label for="mr-op">Operation</label><select id="mr-op">${['+', '-', '*', '/'].map(o => `<option value="${o}"${o === p.op ? ' selected' : ''}>${SYM[o]}</option>`).join('')}</select></span>${num('sb', p.b, 'Second number', 'min="-50" max="50"')}</div><div class="big mr-res" id="mr-res" aria-live="polite"></div><p id="mr-rule"></p>`;
        const go = () => {
          const a = intIn('mr-sa', -50, 50), b = intIn('mr-sb', -50, 50);
          if (a == null || b == null) { $('mr-res').innerHTML = '<span class="bad" style="font-size:18px">Use whole numbers from −50 to 50.</span>'; return; }
          p.a = a; p.b = b; p.op = $('mr-op').value;
          const r = signs(a, p.op, b), bs = b < 0 ? `(${M(b)})` : b;
          if (r.error) { $('mr-res').innerHTML = `<span class="bad" style="font-size:20px">${r.error}</span>`; $('mr-rule').textContent = ''; setSteps([{ pic: '', text: 'Division by zero has no answer: no number × 0 gives a non-zero number.' }]); return; }
          $('mr-res').innerHTML = `${M(a)} ${SYM[p.op]} ${bs} = ${numStr(r.value)}`; $('mr-rule').textContent = r.rule;
          if (r.move != null) {
            const res = a + r.move, lo = Math.min(-10, a, res) - 1, hi = Math.max(10, a, res) + 1, L0 = 30, L1 = 610, Y = 150, sx = v => L0 + (v - lo) / (hi - lo) * (L1 - L0), every = hi - lo > 40 ? 10 : hi - lo > 24 ? 5 : 1;
            let base = `<line x1="${L0 - 14}" y1="${Y}" x2="${L1 + 14}" y2="${Y}" stroke="#16181f" stroke-width="2.5"/>`;
            for (let v = Math.ceil(lo); v <= hi; v++) { const mj = v % every === 0; base += seg([sx(v), Y - (mj ? 9 : 5)], [sx(v), Y + (mj ? 9 : 5)], '#16181f', v ? 1.5 : 3); if (mj) base += tx(sx(v), Y + 26, M(v), `font-size="15" fill="${v < 0 ? '#c92a2a' : v ? COL.A : COL.ink}"`); }
            base += tx(sx(lo + 1.5), Y - 70, '← negative', 'font-size="14" fill="#c92a2a"') + tx(sx(hi - 1.5), Y - 70, 'positive →', `font-size="14" fill="${COL.A}"`);
            const dot = (v, c, cls = '') => `<circle class="${cls}" cx="${f1(sx(v))}" cy="${Y}" r="9" fill="${c}" stroke="#fff" stroke-width="2.5" filter="url(#mr-sh)"/>`;
            const x1 = sx(a), x2 = sx(res), len = Math.abs(x2 - x1) * 1.25 + 60;
            const arc = r.move ? `<path class="mr-draw" style="--len:${f1(len)}" d="M${f1(x1)} ${Y - 12}Q${f1((x1 + x2) / 2)} ${Y - 90} ${f1(x2)} ${Y - 12}" fill="none" stroke="${COL.C}" stroke-width="4" marker-end="url(#mr-ar)"/>` + tx((x1 + x2) / 2, Y - 62, `${r.move > 0 ? 'right' : 'left'} ${Math.abs(r.move)}`, `font-size="17" fill="${COL.C}"`) : '';
            setSteps([
              { pic: svgw(640, 190, base + dot(a, COL.hand, 'mr-pop') + tx(x1, Y + 48, 'start', `font-size="14" fill="${COL.hand}"`), 'Number line'), text: `Start at ${M(a)}.` },
              { pic: svgw(640, 190, base + dot(a, COL.hand) + arc + dot(res, COL.C, 'mr-pop') + tx(x2, Y + 48, M(res), `font-size="18" fill="${COL.C}"`), 'Number line with jump'), text: `${p.op === '+' ? `Adding ${M(b)}` : `Subtracting ${M(b)}`} moves <b>${r.move > 0 ? 'right' : r.move < 0 ? 'left' : 'nowhere'}${r.move ? ' ' + Math.abs(r.move) : ''}</b>. ${r.rule} You land on <b>${M(res)}</b>.` }
            ]);
          } else if (p.op === '*') {
            const top = Math.max(3, Math.min(b, 8)), bot = Math.min(-3, Math.max(b, -8)), ks = []; for (let k = top; k >= bot; k--) ks.push(k);
            if (!ks.includes(b)) ks.push(b);
            const arr = ks.map((_, j) => {
              let h = '';
              ks.slice(0, j + 1).forEach((k, i) => {
                const y = 24 + i * 30, v = a * k, hl = k === b, gap = i && ks[i - 1] - k !== 1;
                if (hl) h += `<rect x="150" y="${y - 14}" width="340" height="28" rx="8" fill="#fff3bf" stroke="#fab005" stroke-width="2"/>`;
                h += `<g class="${i === j ? 'mr-pop' : ''}">${tx(260, y, `${M(a)} × ${k < 0 ? `(${M(k)})` : k}`, 'font-size="19"')}${tx(340, y, '=')}${tx(400, y, M(v), `font-size="20" fill="${v < 0 ? '#c92a2a' : v ? COL.C : COL.ink}"`)}</g>`;
                if (i && !gap) h += tx(560, y - 15, a > 0 ? `− ${a}` : a < 0 ? `+ ${-a}` : '+ 0', `font-size="14" fill="${COL.soft}"`);
                if (gap) h += tx(560, y - 15, '…', `fill="${COL.soft}"`);
              });
              return { pic: svgw(640, 30 + ks.length * 30, h, 'Multiplication pattern'), text: j < ks.length - 1 ? `Each row down, the answer changes by ${a > 0 ? '−' + a : a < 0 ? '+' + -a : '0'}. Keep the pattern going…` : `The pattern gives <b>${M(a)} × ${bs} = ${M(a * b)}</b>. ${r.rule}` };
            });
            setSteps(arr);
          } else {
            const v = numStr(r.value);
            setSteps([
              { pic: `<div class="mr-lines"><div class="mr-in">${M(a)} ÷ ${bs} = ?</div></div>`, text: 'Division undoes multiplication.' },
              { pic: `<div class="mr-lines"><div>${M(a)} ÷ ${bs} = ?</div><div class="mr-in">Think: ? × ${bs} = ${M(a)}</div></div>`, text: 'Ask which number times the divisor gives the first number.' },
              { pic: `<div class="mr-lines"><div>${M(a)} ÷ ${bs} = ?</div><div>Think: ? × ${bs} = ${M(a)}</div><div class="mr-in" style="color:#0b7a4b">${v.includes('/') ? `(${v})` : v} × ${bs} = ${M(a)} ✓</div></div>`, text: `So ${M(a)} ÷ ${bs} = <b>${v}</b>. ${r.rule}` }
            ]);
          }
        };
        ['mr-sa', 'mr-sb', 'mr-op'].forEach(id => $(id).oninput = go);
        go();
      };

      // ---------- 5. Angles
      const tryBox = (fields, calc) => {
        $('mr-try').innerHTML = `<div class="mr-in2">${fields.map(([k, l, v, lo, hi]) => num(k, v, l, `min="${lo}" max="${hi}"`)).join('')}</div><div class="big mr-res" id="mr-res" aria-live="polite"></div><div id="mr-extra"></div>`;
        const go = () => {
          const vals = []; for (const [k, , , lo, hi] of fields) { const v = intIn('mr-' + k, lo, hi); if (v == null) { $('mr-res').innerHTML = `<span class="bad" style="font-size:18px">Use a whole number from ${lo} to ${hi}.</span>`; return; } vals.push(v); }
          const out = calc(...vals); $('mr-res').innerHTML = out.ok === false ? `<span class="bad" style="font-size:18px">${out.html}</span>` : out.html;
        };
        fields.forEach(([k]) => $('mr-' + k).oninput = go); go();
      };
      VIEW.angles = () => {
        const sub = st.sub.angles, G = st.g, [big, words, tag] = CARDS.angles[sub];
        card(big, words, tag);
        if (sub === 'line') {
          const O = [200, 190];
          const redraw = setDrag(400, 240, () => {
            const a = G.line, H = pt(O, -a, 150);
            return { svg: seg([30, 190], [370, 190]) + sector(O, -a, a, 50, COL.A) + sector(O, 180, 180 - a, 40, COL.B) + seg(O, H) + lab(O, -a, a, 76, `a = ${a}°`, COL.A) + lab(O, 180, 180 - a, 68, `b = ${180 - a}°`, COL.B) + `<circle cx="200" cy="190" r="4" fill="#16181f"/>` + handle('h', H, 'on the ray'),
              why: `a + b = ${a}° + ${180 - a}° = <b>180°</b>. A straight line is a half turn, and a half turn is 180°.` };
          }, (h, p) => { const d = -dir(O, p); G.line = clamp(Math.round(d < 0 ? (d < -90 ? 175 : 5) : d), 5, 175); }, 'Angles on a straight line');
          tryBox([['ta', 'Angle a (°)', G.line, 1, 179]], a => { G.line = clamp(a, 5, 175); redraw(); return { html: `b = 180° − ${a}° = ${180 - a}°` }; });
        } else if (sub === 'point') {
          const O = [200, 130];
          const parts = () => { const s = G.point.map(mod).sort((x, y) => x - y); return { s, v: [s[1] - s[0], s[2] - s[1], 360 - (s[2] - s[0])] }; };
          const redraw = setDrag(400, 260, () => {
            const { s, v } = parts(), C3 = [COL.A, COL.B, COL.C], N = ['a', 'b', 'c'];
            let h = '';
            s.forEach((t, i) => { h += sector(O, t, v[i], 38 + i * 4, C3[i]); });
            s.forEach((t, i) => { h += lab(O, t, v[i], 70 + i * 4, `${N[i]} = ${f1(v[i])}°`, C3[i]); });
            G.point.forEach((t, i) => { h += seg(O, pt(O, t, 115)) + handle('r' + i, pt(O, t, 115), 'on ray ' + (i + 1)); });
            return { svg: h + `<circle cx="200" cy="130" r="4" fill="#16181f"/>`, why: `a + b + c = ${v.map(x => f1(x) + '°').join(' + ')} = <b>360°</b>. Going all the way round a point is a full turn: 360°.` };
          }, (h, p) => { const i = +h.slice(1), t = Math.round(dir(O, p)); if (G.point.some((u, j) => j !== i && Math.min(mod(u - t), mod(t - u)) < 10)) return false; G.point[i] = t; }, 'Angles at a point');
          tryBox([['ta', 'Angle a (°)', Math.round(parts().v[0]), 1, 358], ['tb', 'Angle b (°)', Math.round(parts().v[1]), 1, 358]], (a, b) => {
            if (a + b >= 360) return { ok: false, html: 'a + b must be less than 360°.' };
            if (a >= 10 && b >= 10 && 360 - a - b >= 10) { G.point = [-90, -90 + a, -90 + a + b]; redraw(); }
            return { html: `c = 360° − ${a}° − ${b}° = ${360 - a - b}°` };
          });
        } else if (sub === 'vert') {
          const O = [200, 130];
          const redraw = setDrag(400, 260, () => {
            const a = G.vert, H = pt(O, -a, 120), H2 = pt(O, 180 - a, 120);
            return { svg: seg([40, 130], [360, 130]) + seg(H2, H) + sector(O, -a, a, 40, COL.A) + sector(O, 180 - a, a, 40, COL.A) + sector(O, 180, 180 - a, 32, COL.B) + sector(O, 0, 180 - a, 32, COL.B)
              + lab(O, -a, a, 64, `a = ${a}°`, COL.A) + lab(O, 180 - a, a, 64, `c = ${a}°`, COL.A) + lab(O, 180, 180 - a, 58, `b = ${180 - a}°`, COL.B) + lab(O, 0, 180 - a, 58, `d = ${180 - a}°`, COL.B) + handle('h', H, 'on the slanted line'),
              why: `a + b = 180° (straight line) and b + c = 180° (straight line), so a = c = <b>${a}°</b>. In the same way b = d = <b>${180 - a}°</b>.` };
          }, (h, p) => { let d = -dir(O, p); if (d < 0) d += 180; G.vert = clamp(Math.round(d), 10, 170); }, 'Vertically opposite angles');
          tryBox([['ta', 'Angle a (°)', G.vert, 1, 179]], a => { G.vert = clamp(a, 10, 170); redraw(); return { html: `c = ${a}°,  b = d = ${180 - a}°` }; });
        } else if (sub === 'tri') {
          const redraw = setDrag(400, 260, () => {
            const [A, B, C] = G.tri, raw = [angle(B, A, C), angle(A, B, C), angle(A, C, B)], [a, b, c] = roundTo(raw, 180);
            const E = (u => [C[0] + u[0] * 70, C[1] + u[1] * 70])((d => [Math.cos(d * RAD), Math.sin(d * RAD)])(dir(B, C)));
            const sA = between(A, B, C), sB = between(B, A, C), sC = between(C, A, B), sE = between(C, E, A);
            return { svg: `<path d="M${xy(A)}L${xy(B)}L${xy(C)}Z" fill="#f8f9ff" stroke="#16181f" stroke-width="3" stroke-linejoin="round"/>` + seg(C, E, COL.D, 2.5, 'stroke-dasharray="6 5"')
              + sector(A, sA.start, sA.sweep, 30, COL.A) + sector(B, sB.start, sB.sweep, 30, COL.B) + sector(C, sC.start, sC.sweep, 26, COL.C) + sector(C, sE.start, sE.sweep, 22, COL.D)
              + lab(A, sA.start, sA.sweep, 50, `${a}°`, COL.A) + lab(B, sB.start, sB.sweep, 50, `${b}°`, COL.B) + lab(C, sC.start, sC.sweep, 44, `${c}°`, COL.C) + lab(C, sE.start, sE.sweep, 46, `e = ${180 - c}°`, COL.D)
              + vlab(A, C, 'A') + vlab(B, C, 'B') + vlab(C, A, 'C') + handle('0', A, 'A') + handle('1', B, 'B') + handle('2', C, 'C'),
              why: `a + b + c = ${a}° + ${b}° + ${c}° = <b>180°</b>. Tear off the three corners and they fit together on a straight line. The exterior angle e = 180° − ${c}° = ${180 - c}° = a + b.<br><small class="note">Angles rounded to the nearest degree.</small>` };
          }, (h, p) => {
            const T = G.tri.map(v => [...v]); T[+h] = [clamp(p[0], 20, 380), clamp(p[1], 20, 245)];
            const [A, B, C] = T, area = Math.abs((B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1]));
            if (area < 1500 || [angle(B, A, C), angle(A, B, C), angle(A, C, B)].some(x => x < 6)) return false;
            G.tri = T;
          }, 'Triangle');
          tryBox([['ta', '∠A (°)', 60, 1, 178], ['tb', '∠B (°)', 70, 1, 178]], (a, b) => {
            if (a + b >= 180) return { ok: false, html: '∠A + ∠B must be less than 180°.' };
            const A = [70, 215], Bx = [330, 215], L = 260, h = L * Math.sin(a * RAD) * Math.sin(b * RAD) / Math.sin((a + b) * RAD), s = Math.min(1, 190 / h);
            if (a >= 6 && b >= 6 && 180 - a - b >= 6) { const C = [A[0] + h / Math.tan(a * RAD), 215 - h]; G.tri = [[200 + (A[0] - 200) * s, A[1]], [200 + (Bx[0] - 200) * s, Bx[1]], [200 + (C[0] - 200) * s, 215 - h * s]]; redraw(); }
            return { html: `∠C = 180° − ${a}° − ${b}° = ${180 - a - b}°<br><span style="font-size:.7em">Exterior ∠ at C = ${a}° + ${b}° = ${a + b}°</span>` };
          });
        } else if (sub === 'quad') {
          const X = (p1, p2, p3, p4) => { const o = (a, b, c) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])); return o(p1, p2, p3) !== o(p1, p2, p4) && o(p3, p4, p1) !== o(p3, p4, p2); };
          const info = Q => {
            const area = Q.reduce((s, p, i) => { const q2 = Q[(i + 1) % 4]; return s + p[0] * q2[1] - q2[0] * p[1]; }, 0), simple = !X(Q[0], Q[1], Q[2], Q[3]) && !X(Q[1], Q[2], Q[3], Q[0]);
            const ints = Q.map((V, i) => { const pv = Q[(i + 3) % 4], nx = Q[(i + 1) % 4], cr = (V[0] - pv[0]) * (nx[1] - V[1]) - (V[1] - pv[1]) * (nx[0] - V[0]), ang = angle(pv, V, nx); return Math.sign(cr) === Math.sign(area) ? ang : 360 - ang; });
            return { simple, ints };
          };
          setDrag(400, 260, () => {
            const Q = G.quad, { simple, ints } = info(Q), r = simple ? roundTo(ints, 360) : ints.map(Math.round), C4 = [COL.A, COL.B, COL.C, COL.D], N = 'abcd';
            let h = `<path d="M${Q.map(xy).join('L')}Z" fill="#f8f9ff" stroke="#16181f" stroke-width="3" stroke-linejoin="round"/>`;
            Q.forEach((V, i) => { const s = arcOfSize(V, Q[(i + 1) % 4], Q[(i + 3) % 4], ints[i]); h += sector(V, s.start, s.sweep, 28, C4[i]) + lab(V, s.start, s.sweep, 50, `${N[i]} = ${r[i]}°`, C4[i]); });
            Q.forEach((V, i) => { h += handle(String(i), V, 'ABCD'[i]); });
            return { svg: h, why: simple ? `a + b + c + d = ${r.map(x => x + '°').join(' + ')} = <b>360°</b>. A diagonal splits any quadrilateral into 2 triangles: 2 × 180° = 360°. (A reflex corner works too.)<br><small class="note">Angles rounded to the nearest degree.</small>` : '<span class="mr-warn">The sides cross, so this is not a quadrilateral. Drag a corner back.</span>' };
          }, (h, p) => { const Q = G.quad.map(v => [...v]); Q[+h] = [clamp(p[0], 20, 380), clamp(p[1], 20, 245)]; if (Q.some((v, i) => i !== +h && Math.hypot(v[0] - Q[+h][0], v[1] - Q[+h][1]) < 30)) return false; G.quad = Q; }, 'Quadrilateral');
          tryBox([['ta', 'a (°)', 80, 1, 357], ['tb', 'b (°)', 100, 1, 357], ['tc', 'c (°)', 95, 1, 357]], (a, b, c) => a + b + c >= 360 ? { ok: false, html: 'a + b + c must be less than 360°.' } : { html: `d = 360° − ${a}° − ${b}° − ${c}° = ${360 - a - b - c}°` });
        } else if (sub === 'par') {
          const C = [200, 140];
          const redraw = setDrag(400, 280, () => {
            const t = G.par, P = [200 + 50 / Math.tan(t * RAD), 90], Qp = [200 - 50 / Math.tan(t * RAD), 190], Hd = pt(C, -t, 135), Lo = pt(C, 180 - t, 135);
            const quad = { TR: [-t, t], TL: [-180, 180 - t], BL: [180 - t, t], BR: [0, 180 - t] }, val = k => k === 'TR' || k === 'BL' ? t : 180 - t;
            const pair = { corr: [['P', 'TR'], ['Q', 'TR']], alt: [['P', 'BL'], ['Q', 'TR']], co: [['P', 'BR'], ['Q', 'TR']] }[G.pair];
            let h = seg([30, 90], [370, 90]) + seg([30, 190], [370, 190]) + [90, 190].map(y => `<path d="M330 ${y - 7}l9 7l-9 7M342 ${y - 7}l9 7l-9 7" fill="none" stroke="#16181f" stroke-width="2.2"/>`).join('') + seg(Lo, Hd);
            const at = { P, Q: Qp };
            ['P', 'Q'].forEach(w => Object.entries(quad).forEach(([k, [s, sw]]) => {
              const hit = pair.find(([pw2, kk]) => pw2 === w && kk === k), c = hit ? (G.pair === 'co' && w === 'P' ? COL.B : COL.A) : '#adb5bd';
              if (hit) h += sector(at[w], s, sw, 30, c);
              h += lab(at[w], s, sw, hit ? 50 : 44, `${val(k)}°`, hit ? c : '#868e96');
            }));
            const nm = { corr: 'Corresponding angles (F shape) are equal', alt: 'Alternate angles (Z shape) are equal', co: 'Co-interior angles (C shape) add up to 180°' }[G.pair];
            return { svg: h + handle('h', Hd, 'on the transversal'), why: `<b>${nm}:</b> ${G.pair === 'co' ? `${180 - t}° + ${t}° = 180°` : `${t}° = ${t}°`}. The transversal crosses both parallel lines at the same slant, so the angles at the top crossing are copied at the bottom crossing.` };
          }, (h, p) => { let d = -dir(C, p); if (d < 0) d += 180; G.par = clamp(Math.round(d), 25, 155); }, 'Parallel lines and a transversal');
          tryBox([['ta', 'Marked angle (°)', G.par, 1, 179]], x => { G.par = clamp(x, 25, 155); redraw(); return { html: `Corresponding: ${x}° · Alternate: ${x}° · Co-interior: ${180 - x}°` }; });
          $('mr-extra').innerHTML = `<div class="seg" role="group" aria-label="Angle pair" style="margin-top:8px">${[['corr', 'Corresponding (F)'], ['alt', 'Alternate (Z)'], ['co', 'Co-interior (C)']].map(([k, l]) => `<button data-p="${k}" aria-pressed="${G.pair === k}">${l}</button>`).join('')}</div>`;
          $('mr-extra').querySelectorAll('button').forEach(b => b.onclick = () => { G.pair = b.dataset.p; $('mr-extra').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); redraw(); });
        } else if (sub === 'poly') {
          const draw = () => {
            const n = G.poly, O = [200, 145], Rr = n > 12 ? 110 : 100, V = Array.from({ length: n }, (_, i) => pt(O, -90 + 360 * i / n, Rr)), pg = poly(n), outline = `<path d="M${V.map(xy).join('L')}Z" fill="#f8f9ff" stroke="#16181f" stroke-width="3" stroke-linejoin="round"/>`;
            const tris = V.slice(1, -1).map((v, i) => `<path class="mr-pop" style="animation-delay:${(i * .12).toFixed(2)}s" d="M${xy(V[0])}L${xy(v)}L${xy(V[i + 2])}Z" fill="${['#dbe4ff', '#ffe8cc', '#d3f9d8', '#f3d9fa'][i % 4]}" stroke="#16181f" stroke-width="1.5"/>`).join('');
            const ext = V.map((v, i) => { const pv = V[(i + n - 1) % n], nx = V[(i + 1) % n], d = dir(pv, v), E = pt(v, d, 34), s = between(v, E, nx); return seg(v, E, COL.D, 2, 'stroke-dasharray="4 4"') + sector(v, s.start, s.sweep, 18, COL.D); }).join('');
            const ex = pg.exterior, intr = pg.interior, fx = f => numStr(f);
            setSteps([
              { pic: svgw(400, 290, outline + tx(200, 278, `${n} sides`, 'font-size="17"'), 'Polygon'), text: `A polygon with <b>${n}</b> sides.` },
              { pic: svgw(400, 290, outline + tris + tx(200, 278, `${n - 2} triangles`, 'font-size="17"'), 'Polygon split into triangles'), text: `From one corner, draw diagonals. They split the polygon into <b>${n} − 2 = ${n - 2}</b> triangles.` },
              { pic: svgw(400, 290, outline + tris + tx(200, 278, `(${n} − 2) × 180° = ${pg.sum}°`, `font-size="18" fill="${COL.A}"`), 'Angle sum'), text: `Each triangle holds 180°, so the interior angles add up to <b>(${n} − 2) × 180° = ${pg.sum}°</b>.` },
              { pic: svgw(400, 290, outline + ext + tx(200, 278, `exterior ∠ = 360° ÷ ${n} = ${fx(ex)}°`, `font-size="18" fill="${COL.D}"`), 'Exterior angles'), text: `Walk round the edge: at each corner you turn through the exterior angle, and one lap is a full turn, so the exterior angles add up to <b>360°</b>. If the polygon is regular, each exterior angle = 360° ÷ ${n} = <b>${fx(ex)}°</b> and each interior angle = 180° − ${fx(ex)}° = <b>${fx(intr)}°</b>.` }
            ], true);
          };
          draw();
          $('mr-try').innerHTML = `<div class="mr-in2">${num('pn', G.poly, 'Number of sides n', 'min="3" max="30"')}${num('pe', 60, 'Or: exterior angle (°)', 'min="1" max="120"')}</div><div class="big mr-res" id="mr-res" aria-live="polite"></div><p id="mr-pe2"></p>`;
          const go = () => { const n = intIn('mr-pn', 3, 30); if (n == null) { $('mr-res').innerHTML = '<span class="bad" style="font-size:18px">Use 3 to 30 sides.</span>'; return; } G.poly = n; const pg = poly(n); $('mr-res').innerHTML = `Sum = ${pg.sum}°<br><span style="font-size:.6em">Regular: interior ${numStr(pg.interior)}°, exterior ${numStr(pg.exterior)}°</span>`; draw(); };
          const goE = () => { const e = intIn('mr-pe', 1, 120); $('mr-pe2').innerHTML = e == null ? '' : sidesFromExterior(e) ? `A regular polygon with exterior angle ${e}° has 360 ÷ ${e} = <b>${360 / e}</b> sides.` : `360 ÷ ${e} is not a whole number, so no regular polygon has an exterior angle of ${e}°.`; };
          $('mr-pn').oninput = go; $('mr-pe').oninput = goE; go(); goE();
        }
      };

      // ---------- 6. Surds
      VIEW.surds = () => {
        const sub = st.sub.surds, [big, words] = CARDS.surds[sub], p = st.surds;
        card(big, words);
        const lines = (arr, res) => arr.map((_, j) => ({ pic: `<div class="mr-lines">${arr.slice(0, j + 1).map((s, i) => `<div class="${i === j ? 'mr-in' : ''}" style="${i === arr.length - 1 ? 'color:#0b7a4b' : ''}">${s}</div>`).join('')}</div>`, text: j === arr.length - 1 ? `Answer: <b>${res}</b>` : 'Next step ▶' }));
        if (sub === 'simp') {
          $('mr-try').innerHTML = `<div class="mr-in2">${num('sn', p.n, 'Number under the root', 'min="0" max="1000000"')}</div><div class="big mr-res" id="mr-res" aria-live="polite"></div><div class="chips row mr-chips" id="mr-pre">${[72, 50, 49, 12, 200, 98, 75, 30].map(v => `<button class="chip">√${v}</button>`).join('')}</div>`;
          const go = () => {
            const n = intIn('mr-sn', 0, 1e6); if (n == null) { $('mr-res').innerHTML = '<span class="bad" style="font-size:18px">Use a whole number from 0 to 1 000 000.</span>'; return; }
            p.n = n; const s = surd(n), str = sstr(s.k, s.r);
            $('mr-res').innerHTML = `√${n} = ${str}`;
            const st2 = surdSteps(n || 0), arr = [];
            if (n && s.k > 1 && s.k <= 10 && s.r <= 6) {
              const side = Math.min(26, 120 / s.k), gw = s.k * side, gap = 18, W = Math.max(400, s.r * gw + (s.r - 1) * gap + 40), x0 = (W - (s.r * gw + (s.r - 1) * gap)) / 2;
              const sq = (show, lbl) => { let h = ''; for (let j = 0; j < s.r; j++) { const X = x0 + j * (gw + gap); h += `<g class="mr-pop" style="animation-delay:${(j * .15).toFixed(2)}s"><rect x="${f1(X)}" y="30" width="${f1(gw)}" height="${f1(gw)}" rx="4" fill="url(#mr-tA)" filter="url(#mr-sh)"/>`; for (let g = 1; g < s.k; g++) h += `<path d="M${f1(X + g * side)} 30v${f1(gw)}M${f1(X)} ${f1(30 + g * side)}h${f1(gw)}" stroke="#fff" stroke-opacity=".55"/>`; h += `</g>`; if (lbl) h += tx(X + gw / 2, 30 + gw + 20, `${s.k}×${s.k}`, `font-size="15" fill="${COL.A}"`); } return svgw(W, gw + 90, h + (show ? tx(W / 2, gw + 76, show, 'font-size="20"') : ''), 'Squares'); };
              arr.push({ pic: sq(`${n} = ${s.r} × ${s.k * s.k}`, true), text: `${n} squares fit into ${s.r} big square${s.r > 1 ? 's' : ''} of ${s.k} × ${s.k} = ${s.k * s.k}. ${st2[0]}` });
              if (s.r > 1) arr.push({ pic: sq(`√${n} = √${s.k * s.k} × √${s.r} = ${s.k} × √${s.r}`, true), text: `√(ab) = √a × √b, and √${s.k * s.k} = ${s.k} exactly, because each big square has side ${s.k}.` });
              arr.push({ pic: sq(`√${n} = ${str}`, true), text: `So <b>√${n} = ${str}</b>.` });
              setSteps(arr);
            } else setSteps(lines(n ? st2 : ['√0 = 0'], str));
          };
          $('mr-sn').oninput = go;
          $('mr-pre').querySelectorAll('button').forEach(b => b.onclick = () => { $('mr-sn').value = b.textContent.slice(1); go(); });
          go();
        } else {
          const lb = { mul: ['√a: a', '√b: b'], div: ['√a: a', '√b: b'], rat: ['Top: a', 'Root: √b'] }[sub];
          $('mr-try').innerHTML = `<div class="mr-in2">${num('sa2', p.a, lb[0], 'min="1" max="1000"')}${num('sb2', p.b, lb[1], 'min="1" max="1000"')}</div><div class="big mr-res" id="mr-res" aria-live="polite"></div>`;
          const go = () => {
            const a = intIn('mr-sa2', 1, 1000), b = intIn('mr-sb2', 1, 1000);
            if (a == null || b == null) { $('mr-res').innerHTML = '<span class="bad" style="font-size:18px">Use whole numbers from 1 to 1000.</span>'; return; }
            p.a = a; p.b = b;
            const r = sub === 'mul' ? mulRoot(a, b) : sub === 'div' ? divRoot(a, b) : rationalise(a, b);
            $('mr-res').innerHTML = `${sub === 'mul' ? `√${a} × √${b}` : sub === 'div' ? `√${a} ÷ √${b}` : `${a}/√${b}`} = ${r.str}`;
            setSteps(lines(r.steps, r.str));
          };
          $('mr-sa2').oninput = go; $('mr-sb2').oninput = go; go();
        }
      };

      // ---------- 7. Circles
      VIEW.circles = () => {
        const sub = st.sub.circles, G = st.g, [big, words, tag] = CARDS.circles[sub];
        card(big, words, tag);
        const O = [200, 150], Rr = 105, on = t => pt(O, t, Rr), snap = p => Math.round(dir(O, p) / 2) * 2;
        const disc = (r = Rr) => `<circle cx="${O[0]}" cy="${O[1]}" r="${r}" fill="url(#mr-disc)" stroke="#16181f" stroke-width="2.5" filter="url(#mr-sh)"/><circle cx="${O[0]}" cy="${O[1]}" r="4" fill="#16181f"/>${tx(O[0] + 12, O[1] + 14, 'O', 'font-size="15"')}`;
        const arcPath = (start, sweep, c, r = Rr) => { const a = pt(O, start, r), b = pt(O, start + sweep, r); return `<path d="M${xy(a)}A${r} ${r} 0 ${sweep > 180 ? 1 : 0} 1 ${xy(b)}" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round" opacity=".75"/>`; };
        const far = (ts, t) => ts.every(u => Math.min(mod(u - t), mod(t - u)) >= 8);
        const ang3 = (P1, V, P2, r, c, text) => { const s = between(V, P1, P2); return sector(V, s.start, s.sweep, r, c) + lab(V, s.start, s.sweep, r + 22, text, c); };
        if (sub === 'centre') {
          const redraw = setDrag(400, 300, () => {
            const { A, B, P } = G.centre, pA = on(A), pB = on(B), pP = on(P), ab = mod(B - A), onArc = mod(P - A) > 0 && mod(P - A) < ab, c = arcAway(A, B, P);
            const s = onArc ? { start: B, sweep: 360 - ab } : { start: A, sweep: ab };
            return { svg: disc() + arcPath(s.start, s.sweep, COL.B) + sector(O, s.start, s.sweep, 30, COL.B) + lab(O, s.start, s.sweep, 50, `${c}°`, COL.B) + seg(O, pA, COL.hand, 2.5) + seg(O, pB, COL.hand, 2.5) + seg(pP, pA) + seg(pP, pB) + ang3(pA, pP, pB, 30, COL.A, `${c / 2}°`)
              + vlab(pA, O, 'A') + vlab(pB, O, 'B') + vlab(pP, O, 'P') + handle('A', pA, 'A') + handle('B', pB, 'B') + handle('P', pP, 'P'),
              why: `∠AOB = <b>${c}°</b> and ∠APB = <b>${c / 2}°</b>: ${c}° = 2 × ${c / 2}°. Join OP: triangles OAP and OBP are isosceles (radii are equal), and each exterior angle at O is twice its base angle.${c > 180 ? ' Here ∠AOB is reflex — the rule still holds.' : ''}` };
          }, (h, p) => { const t = snap(p), o = Object.entries(G.centre).filter(([k]) => k !== h).map(([, v]) => v); if (!far(o, t)) return false; G.centre[h] = t; }, 'Angle at the centre');
          tryBox([['ta', '∠APB (°)', arcAway(G.centre.A, G.centre.B, G.centre.P) / 2, 1, 179]], x => { G.centre = { A: 90 + x, B: 90 - x, P: -90 }; redraw(); return { html: `∠AOB = 2 × ${x}° = ${2 * x}°` }; });
        } else if (sub === 'semi') {
          const redraw = setDrag(400, 300, () => {
            const t = G.semi, pA = on(180), pB = on(0), pP = on(t), x = arcAway(t, 0, 180) / 2;
            return { svg: disc() + seg(pA, pB, COL.hand, 2.5) + seg(pP, pA) + seg(pP, pB) + rmark(pP, dir(pP, pA), dir(pP, pB), 15, COL.C) + (s => lab(pP, s.start, s.sweep, 38, '90°', COL.C))(between(pP, pA, pB))
              + ang3(pP, pA, pB, 34, COL.A, `${x}°`) + ang3(pP, pB, pA, 34, COL.B, `${90 - x}°`) + vlab(pA, O, 'A') + vlab(pB, O, 'B') + vlab(pP, O, 'P') + handle('P', pP, 'P'),
              why: `∠APB = <b>90°</b> wherever P is. AB is a diameter, so ∠AOB = 180°, and the angle at the circumference is half of that. Check: ${x}° + ${90 - x}° + 90° = 180°.` };
          }, (h, p) => { const t = snap(p); if (!far([0, 180], t)) return false; G.semi = t; }, 'Angle in a semicircle');
          tryBox([['ta', '∠PAB (°)', arcAway(G.semi, 0, 180) / 2, 1, 89]], x => { G.semi = -2 * x; redraw(); return { html: `∠APB = 90°, so ∠PBA = 90° − ${x}° = ${90 - x}°` }; });
        } else if (sub === 'seg') {
          const redraw = setDrag(400, 300, () => {
            const { A, B, P, Q } = G.seg, pA = on(A), pB = on(B), pP = on(P), pQ = on(Q), x = arcAway(A, B, P) / 2, y = arcAway(A, B, Q) / 2, same = x === y || arcAway(A, B, P) === arcAway(A, B, Q);
            return { svg: disc() + seg(pA, pB, COL.hand, 2.5) + seg(pP, pA) + seg(pP, pB) + seg(pQ, pA, '#495057') + seg(pQ, pB, '#495057') + ang3(pA, pP, pB, 28, COL.A, `${x}°`) + ang3(pA, pQ, pB, 28, same ? COL.A : COL.B, `${y}°`)
              + vlab(pA, O, 'A') + vlab(pB, O, 'B') + vlab(pP, O, 'P') + vlab(pQ, O, 'Q') + ['A', 'B', 'P', 'Q'].map((k, i) => handle(k, [pA, pB, pP, pQ][i], k)).join(''),
              why: same ? `∠APB = ∠AQB = <b>${x}°</b>. Both stand on the same arc AB, so both are half of the same angle at the centre.` : `P and Q are on <b>opposite</b> sides of AB now, so the angles are in opposite segments: ${x}° + ${y}° = <b>180°</b>. Drag them to the same side to see equal angles.` };
          }, (h, p) => { const t = snap(p), o = Object.entries(G.seg).filter(([k]) => k !== h).map(([, v]) => v); if (!far(o, t)) return false; G.seg[h] = t; }, 'Angles in the same segment');
          tryBox([['ta', '∠APB (°)', arcAway(G.seg.A, G.seg.B, G.seg.P) / 2, 1, 179]], x => { if (x <= 160) { G.seg = { A: 90 + x, B: 90 - x, P: -100, Q: -80 }; redraw(); } return { html: `∠AQB = ${x}° (same segment)` }; });
        } else if (sub === 'cyclic') {
          const redraw = setDrag(400, 300, () => {
            const t = G.cyc, V = t.map(on), C4 = [COL.A, COL.B, COL.A, COL.B];
            const angs = t.map((u, i) => arcAway(t[(i + 3) % 4], t[(i + 1) % 4], u) / 2);
            let h = disc() + `<path d="M${V.map(xy).join('L')}Z" fill="#fff" fill-opacity=".6" stroke="#16181f" stroke-width="3" stroke-linejoin="round"/>`;
            V.forEach((v, i) => { h += ang3(V[(i + 3) % 4], v, V[(i + 1) % 4], 26, C4[i], `${angs[i]}°`) + vlab(v, O, 'ABCD'[i]); });
            V.forEach((v, i) => { h += handle(String(i), v, 'ABCD'[i]); });
            return { svg: h, why: `∠A + ∠C = ${angs[0]}° + ${angs[2]}° = <b>180°</b>, and ∠B + ∠D = ${angs[1]}° + ${angs[3]}° = <b>180°</b>. ∠A and ∠C stand on the two arcs that make the whole circle (360° at the centre), so together they are half of 360°.` };
          }, (h, p) => {
            const i = +h, t = snap(p), pv = G.cyc[(i + 3) % 4], nx = G.cyc[(i + 1) % 4], span = mod(nx - pv), off = mod(t - pv);
            if (off < 8 || off > span - 8) return false; G.cyc[i] = t;
          }, 'Cyclic quadrilateral');
          tryBox([['ta', '∠A (°)', 80, 1, 179], ['tb', '∠B (°)', 95, 1, 179]], (a, b) => ({ html: `∠C = 180° − ${a}° = ${180 - a}°,  ∠D = 180° − ${b}° = ${180 - b}°` }));
        } else if (sub === 'tan') {
          const r = 72;
          const redraw = setDrag(400, 300, () => {
            const { phi, th } = G.tan, d = r / Math.cos(th * RAD), pP = pt(O, phi, d), T1 = pt(O, phi - th, r), T2 = pt(O, phi + th, r), ext = (T, s) => pt(T, dir(pP, T), s);
            const tick = (A, B) => { const m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], a = dir(A, B) + 90; return seg(pt(m, a, 7), pt(m, a + 180, 7), COL.C, 2.5); };
            return { svg: disc(r) + seg(O, pP, '#868e96', 2, 'stroke-dasharray="6 5"') + seg(pP, ext(T1, 40)) + seg(pP, ext(T2, 40)) + seg(O, T1, COL.hand, 2.5) + seg(O, T2, COL.hand, 2.5)
              + rmark(T1, dir(T1, O), dir(T1, pP), 12, COL.C) + rmark(T2, dir(T2, O), dir(T2, pP), 12, COL.C) + tick(pP, T1) + tick(pP, T2)
              + ang3(T1, O, pP, 22, COL.A, `${th}°`) + ang3(O, pP, T1, 34, COL.B, `${90 - th}°`)
              + vlab(T1, O, 'T₁') + vlab(T2, O, 'T₂') + vlab(pP, O, 'P', 24) + handle('P', pP, 'P'),
              why: `OT₁ ⟂ PT₁, so ∠OT₁P = <b>90°</b>. In triangle OT₁P: ${th}° + 90° + ${90 - th}° = 180°. Triangles OT₁P and OT₂P are congruent (RHS), so <b>PT₁ = PT₂</b> and OP bisects the angle at P.` };
          }, (h, p) => { const dd = Math.hypot(p[0] - O[0], p[1] - O[1]); G.tan.phi = snap(p); G.tan.th = clamp(Math.round(Math.acos(Math.min(1, r / Math.max(dd, r + 1))) / RAD), 20, 58); }, 'Tangents from an outside point');
          tryBox([['ta', '∠TOP (°)', G.tan.th, 1, 89]], x => { if (x >= 20 && x <= 58) { G.tan.th = x; redraw(); } return { html: `∠OTP = 90°, so ∠OPT = 90° − ${x}° = ${90 - x}°` }; });
        }
      };

      // ---- Challenge
      const newQ = () => {
        q = TT.mr.makeQ(st.rule, st.sub[st.rule], TT.level('mr'));
        $('mr-q').innerHTML = q.q; $('mr-r').textContent = ''; $('mr-r').className = '';
        const a = $('mr-cha'), tail = `<button id="mr-chk">Check</button><button id="mr-show">Show me</button><button class="pri" id="mr-new">New question</button>${TT.levelSel('mr')}`;
        if (q.kind === 'yn') a.innerHTML = `<button data-v="yes">Yes</button><button data-v="no">No</button><button id="mr-show">Show me</button><button class="pri" id="mr-new">New question</button>${TT.levelSel('mr')}`;
        else if (q.kind === 'surd') a.innerHTML = `<input id="mr-k" type="number" inputmode="numeric" aria-label="Number in front of the root" style="width:80px"><span class="mr-rt" aria-hidden="true">√</span><input id="mr-rr" type="number" inputmode="numeric" aria-label="Number under the root" style="width:80px">${tail}`;
        else a.innerHTML = `<label for="mr-ans" style="margin:0">Answer</label><input id="mr-ans" inputmode="decimal" autocomplete="off" style="width:120px">${q.unit ? `<span>${q.unit}</span>` : ''}${tail}`;
        const out = (ok, m) => { $('mr-r').className = ok ? 'ok' : 'bad'; $('mr-r').innerHTML = m; };
        const check = raw => {
          const r = mark(q, raw);
          if (r === null) return out(false, q.kind === 'surd' ? 'Fill in both boxes with whole numbers.' : 'Type a number first.');
          if (r === 'simpler') return out(false, 'Equal, but not simplest yet: the number under the root still has a square factor.');
          if (r) return out(true, 'Correct! ' + q.how);
          out(false, 'Not yet. Have another go, or press Show me.');
        };
        a.querySelectorAll('[data-v]').forEach(b => b.onclick = () => check(b.dataset.v));
        if ($('mr-chk')) $('mr-chk').onclick = () => check(q.kind === 'surd' ? [$('mr-k').value, $('mr-rr').value] : $('mr-ans').value);
        a.querySelectorAll('input').forEach(i => i.onkeydown = e => { if (e.key === 'Enter') $('mr-chk').click(); });
        $('mr-new').onclick = newQ;
        $('mr-show').onclick = () => {
          out(false, `<b>Answer:</b> ${q.kind === 'yn' ? (q.ans ? 'Yes' : 'No') : q.kind === 'surd' ? sstr(q.ans.k, q.ans.r) : M(q.ans) + (q.unit || '')}. ${q.how}`);
          $('mr-r').className = '';
          if (q.set) { Object.assign(st[st.rule], q.set); VIEW[st.rule](); }
        };
      };

      const showRule = () => {
        stop();
        el.querySelectorAll('#mr-rules button').forEach(b => b.setAttribute('aria-pressed', b.dataset.r === st.rule));
        const R0 = RULES.find(r => r.id === st.rule), sub = $('mr-sub');
        sub.hidden = !R0.subs;
        sub.innerHTML = R0.subs ? R0.subs.map(([id, nm]) => `<button data-s="${id}" aria-pressed="${st.sub[st.rule] === id}">${nm}</button>`).join('') : '';
        sub.querySelectorAll('button').forEach(b => b.onclick = () => { st.sub[st.rule] = b.dataset.s; showRule(); });
        $('mr-why').innerHTML = ''; si = 0;
        VIEW[st.rule]();
        newQ();
      };
      el.querySelectorAll('#mr-rules button').forEach(b => b.onclick = () => { st.rule = b.dataset.r; showRule(); });
      showRule();
    }
  };
})(globalThis.TT = globalThis.TT || {});
