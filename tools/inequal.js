(TT => {
  // ---- Pure logic. Uses TT.F (exact fractions from equation.js, which every page loads before tools).
  // A solution set is {lo, hi} where each end is null (no limit) or {v: fraction, incl: bool}; {none: true} if empty.
  const FLIP = { '<': '>', '>': '<', '≤': '≥', '≥': '≤' };
  const norm = op => ({ '<=': '≤', '>=': '≥', '=<': '≤', '=>': '≥' }[op] || op);
  const fs = f => TT.F.fs(f).replace('-', '−'), nm = v => String(v).replace('-', '−');
  const lin = (a, b) => {
    const A = typeof a === 'number' ? TT.F.F(a) : a, B = typeof b === 'number' ? TT.F.F(b) : b, parts = [];
    if (A.n) parts.push((A.n === A.d ? '' : A.n === -A.d ? '−' : fs(A)) + 'x');
    if (B.n || !parts.length) parts.push(parts.length ? (B.n < 0 ? '− ' : '+ ') + fs({ n: Math.abs(B.n), d: B.d }) : fs(B));
    return parts.join(' ');
  };
  const cmp = (x, y) => Math.sign(x.n * y.d - y.n * x.d);
  const holds = (x, op, y) => { const c = cmp(x, y); return { '<': c < 0, '≤': c <= 0, '>': c > 0, '≥': c >= 0 }[op]; };
  const fromOp = (op, v) => op === '<' || op === '≤' ? { lo: null, hi: { v, incl: op === '≤' } } : { lo: { v, incl: op === '≥' }, hi: null };

  TT.iq = {
    FLIP, lin, fs, nm,
    // Solve ax + b (op) cx + d with whole numbers a, b, c, d. Returns {steps: [{text, show, flip}], sol}.
    solve({ a, b, op, c = 0, d }) {
      const F = TT.F, steps = [];
      op = norm(op);
      steps.push({ text: 'Start with the inequality. Solve it like an equation, but watch the sign.', show: `${lin(a, b)} ${op} ${lin(c, d)}` });
      const k = a - c, r = d - b;
      if (c) steps.push({ text: `${c > 0 ? 'Subtract' : 'Add'} ${lin(Math.abs(c), 0)} ${c > 0 ? 'from' : 'to'} both sides to get the x terms on the left. Adding or subtracting never changes the sign.`, show: `${lin(k, b)} ${op} ${nm(d)}` });
      if (!k) {
        const ok = holds(F.F(b), op, F.F(d));
        steps.push({ text: `The x terms cancel, leaving ${nm(b)} ${op} ${nm(d)}, which is ${ok ? 'always true. Every value of x works.' : 'never true. No value of x works.'}`, show: c ? '' : `${nm(b)} ${op} ${nm(d)}` });
        return { steps, sol: ok ? { lo: null, hi: null } : { none: true } };
      }
      if (b) steps.push({ text: `${b > 0 ? 'Subtract' : 'Add'} ${Math.abs(b)} ${b > 0 ? 'from' : 'to'} both sides.`, show: `${lin(k, 0)} ${op} ${nm(r)}` });
      const v = F.F(r, k);
      let o = op;
      if (k < 0) {
        o = FLIP[op];
        steps.push({ text: `Divide both sides by ${fs(F.F(k))}. Dividing by a negative number reverses the inequality sign: ${op} becomes ${o}. (For example, 2 < 3, but −2 > −3.)`, show: `x ${o} ${fs(v)}`, flip: true });
      } else if (k !== 1) steps.push({ text: `Divide both sides by ${k}. Dividing by a positive number keeps the sign the same.`, show: `x ${o} ${fs(v)}` });
      return { steps, sol: fromOp(o, v) };
    },
    // Solve L (op1) ax + b (op2) R, where op1 and op2 are < or ≤.
    solveDouble({ L, op1, a, b, op2, R }) {
      const F = TT.F, steps = [];
      op1 = norm(op1); op2 = norm(op2);
      steps.push({ text: 'Start with the double inequality. Whatever you do, do it to all three parts.', show: `${nm(L)} ${op1} ${lin(a, b)} ${op2} ${nm(R)}` });
      const l = L - b, r = R - b;
      if (b) steps.push({ text: `${b > 0 ? 'Subtract' : 'Add'} ${Math.abs(b)} ${b > 0 ? 'from' : 'to'} all three parts.`, show: `${nm(l)} ${op1} ${lin(a, 0)} ${op2} ${nm(r)}` });
      if (!a) {
        const ok = holds(F.F(l), op1, F.F(0)) && holds(F.F(0), op2, F.F(r));
        steps.push({ text: `There is no x left: ${nm(l)} ${op1} 0 ${op2} ${nm(r)} is ${ok ? 'true, so every x works' : 'false, so no x works'}.`, show: `${nm(l)} ${op1} 0 ${op2} ${nm(r)}` });
        return { steps, sol: ok ? { lo: null, hi: null } : { none: true } };
      }
      let lo = { v: F.F(l, a), incl: op1 === '≤' }, hi = { v: F.F(r, a), incl: op2 === '≤' };
      if (a < 0) {
        [lo, hi] = [hi, lo];
        steps.push({ text: `Divide all three parts by ${fs(F.F(a))}. Dividing by a negative reverses both signs: ${fs(F.F(l, a))} ${FLIP[op1]} x ${FLIP[op2]} ${fs(F.F(r, a))}.`, show: `${fs(F.F(l, a))} ${FLIP[op1]} x ${FLIP[op2]} ${fs(F.F(r, a))}`, flip: true });
        steps.push({ text: 'Turn it round so the smaller number is on the left. The signs turn with it.', show: `${fs(lo.v)} ${lo.incl ? '≤' : '<'} x ${hi.incl ? '≤' : '<'} ${fs(hi.v)}` });
      } else if (a !== 1) steps.push({ text: `Divide all three parts by ${a}. A positive number keeps the signs.`, show: `${fs(lo.v)} ${op1} x ${op2} ${fs(hi.v)}` });
      const c = cmp(lo.v, hi.v);
      if (c > 0 || (c === 0 && !(lo.incl && hi.incl))) {
        steps.push({ text: `But ${fs(lo.v)} is not below ${fs(hi.v)}, so no number fits between them.`, show: 'no solution' });
        return { steps, sol: { none: true } };
      }
      return { steps, sol: { lo, hi } };
    },
    inside(sol, x) {
      if (sol.none) return false;
      const X = TT.F.F(x);
      return (!sol.lo || (sol.lo.incl ? cmp(X, sol.lo.v) >= 0 : cmp(X, sol.lo.v) > 0)) && (!sol.hi || (sol.hi.incl ? cmp(X, sol.hi.v) <= 0 : cmp(X, sol.hi.v) < 0));
    },
    // Whole numbers in the solution set from min to max.
    integers(sol, min, max) { const out = []; for (let n = min; n <= max; n++) if (TT.iq.inside(sol, n)) out.push(n); return out; },
    str(sol) {
      if (sol.none) return 'no value of x';
      const { lo, hi } = sol;
      if (!lo && !hi) return 'every value of x';
      if (lo && hi) return cmp(lo.v, hi.v) === 0 ? `x = ${fs(lo.v)}` : `${fs(lo.v)} ${lo.incl ? '≤' : '<'} x ${hi.incl ? '≤' : '<'} ${fs(hi.v)}`;
      return lo ? `x ${lo.incl ? '≥' : '>'} ${fs(lo.v)}` : `x ${hi.incl ? '≤' : '<'} ${fs(hi.v)}`;
    },
    same(s, t) {
      if (s.none || t.none) return !!s.none === !!t.none;
      const e = (p, q) => (!p && !q) || (p && q && p.incl === q.incl && cmp(p.v, q.v) === 0);
      return e(s.lo, t.lo) && e(s.hi, t.hi);
    },
    // Read a pupil's answer: "x > -2", "x ≤ 5/3", "3 > x", "-2 < x <= 3". null if unreadable.
    parse(src) {
      const t = String(src).replace(/\s+/g, '').replace(/[−–]/g, '-').replace(/<=|=</g, '≤').replace(/>=|=>/g, '≥');
      const N = '(-?\\d+(?:\\/\\d+)?)', O = '([<>≤≥])';
      const num = s => { const [n, d = '1'] = s.split('/'); return +d ? TT.F.F(+n, +d) : null; };
      let m = t.match(new RegExp(`^x${O}${N}$`));
      if (m) return num(m[2]) && fromOp(m[1], num(m[2]));
      m = t.match(new RegExp(`^${N}${O}x$`));
      if (m) return num(m[1]) && fromOp(FLIP[m[2]], num(m[1]));
      m = t.match(new RegExp(`^${N}([<≤])x([<≤])${N}$`));
      if (m) return num(m[1]) && num(m[4]) && { lo: { v: num(m[1]), incl: m[2] === '≤' }, hi: { v: num(m[4]), incl: m[3] === '≤' } };
      return null;
    }
  };
  const Q = TT.iq;
  // ---- Challenge maker (pure): mode 'one' | 'double', lv 1 Easy, 2 Medium (today's), 3 Hard.
  // q.kind: 'solve' (answer an inequality, q.sol) | 'list' (integers, q.ints) | 'int' (one integer, q.ans). q.p loads the board, when set.
  const nz = (lo, hi) => { let v = 0; while (!v) v = TT.rint(lo, hi); return v; };
  Q.makeQ = (modeIn, lv = 2) => {
    const mode = modeIn === 'two' ? 'double' : modeIn; // the page's button says 'two'; the lists say 'double'
    let q;
    if (lv === 3) { const i = TT.rint(0, Q.hard[mode].length - 1); q = { ...Q.hard[mode][i](), hk: i }; }
    else if (mode === 'one') {
      let a, x, c, b, op, d;
      do {
        if (lv === 1) { a = TT.rint(1, 5); x = TT.rint(-3, 9); c = 0; b = TT.rint(0, 9); op = TT.pick(['<', '>', '≤', '≥']); d = a * x + b; }
        else { a = nz(-6, 6); x = TT.rint(-6, 6); c = Math.random() < .4 ? nz(-4, 4) : 0; b = TT.rint(-9, 9); op = TT.pick(['<', '≤', '>', '≥']); d = (a - c) * x + b + (Math.random() < .25 ? TT.rint(1, Math.abs(a - c) - 1 || 1) : 0); }
      } while (a === c);
      q = { p: { a, b, op, c, d }, t: `Solve ${Q.lin(a, b)} ${op} ${Q.lin(c, d)}.`, kind: 'solve' };
    } else {
      const a = lv === 1 ? 1 : nz(-3, 3), lo = TT.rint(-4, 2), n = TT.rint(2, lv === 1 ? 4 : 5), b = TT.rint(-5, 5), op1 = TT.pick(['<', '≤']), op2 = TT.pick(['<', '≤']);
      const L = a > 0 ? a * lo + b : a * (lo + n) + b, R = a > 0 ? a * (lo + n) + b : a * lo + b;
      q = { p: { L, op1, a, b, op2, R }, t: `List the integer values of x such that ${nm(L)} ${op1} ${Q.lin(a, b)} ${op2} ${nm(R)}.`, kind: 'list' };
    }
    if (q.kind === 'solve' && !q.sol) q.sol = Q.solve(q.p).sol;
    if (q.kind === 'list' && !q.ints) { q.sol = Q.solveDouble(q.p).sol; q.ints = Q.integers(q.sol, -50, 50); }
    q.key = q.kind === 'solve' ? Q.str(q.sol).replace(/−/g, '-') : q.kind === 'list' ? q.ints.join(', ') : String(q.ans);
    return q;
  };
  // Hard kinds (Sec 3) from explicit numbers.
  Q.hardQ = {
    // k(x + m) op cx + d, expanded for the board.
    brackets: (k, m, op, c, d) => ({ p: { a: k, b: k * m, op, c, d }, kind: 'solve', t: `Solve ${k}(x ${m < 0 ? '−' : '+'} ${Math.abs(m)}) ${op} ${Q.lin(c, d)}.` }),
    // Largest (or smallest) integer x with ax + b op cx + d.
    extreme: (a, b, op, c, d) => {
      const p = { a, b, op, c, d }, sol = Q.solve(p).sol, ints = Q.integers(sol, -200, 200), big = !!sol.hi;
      return { p, kind: 'int', ans: big ? ints[ints.length - 1] : ints[0], t: `Find the ${big ? 'largest' : 'smallest'} integer x such that ${Q.lin(a, b)} ${op} ${Q.lin(c, d)}.`, why: `The solution is ${Q.str(sol)}` };
    },
    // L op1 ax + b op2 R with uneven ends.
    list: (L, op1, a, b, op2, R) => { const p = { L, op1, a, b, op2, R }, sol = Q.solveDouble(p).sol; return { p, kind: 'list', sol, ints: Q.integers(sol, -50, 50), t: `List the integer values of x such that ${nm(L)} ${op1} ${Q.lin(a, b)} ${op2} ${nm(R)}.` }; },
    // Two separate inequalities that x must both satisfy.
    both: (p1, p2) => { const s1 = Q.solve(p1).sol, s2 = Q.solve(p2).sol, ints = Q.integers(s1, -50, 50).filter(x => Q.inside(s2, x)); return { p: null, kind: 'list', ints, sol: null, t: `x satisfies both ${Q.lin(p1.a, p1.b)} ${p1.op} ${Q.lin(p1.c, p1.d)} and ${Q.lin(p2.a, p2.b)} ${p2.op} ${Q.lin(p2.c, p2.d)}. List the integer values of x.`, why: `${Q.str(s1)} and ${Q.str(s2)}` }; }
  };
  {
    const R = TT.rint, PK = TT.pick, H = Q.hardQ;
    Q.hard = {
      one: [
        () => { for (;;) { const k = R(2, 5), m = nz(-6, 6), c = nz(-6, 6), d = R(-12, 12); if (k !== c) return H.brackets(k, m, PK(['<', '≤', '>', '≥']), c, d); } },
        () => { for (;;) { const a = nz(-7, 7), c = nz(-5, 5), b = R(-15, 15), d = R(-15, 15); if (a !== c && (a - c) % 1 === 0 && Math.abs(a - c) > 1) return H.extreme(a, b, PK(['<', '≤', '>', '≥']), c, d); } }
      ],
      double: [
        () => { for (;;) { const a = PK([-5, -4, -3, -2, 2, 3, 4, 5]), b = R(-9, 9), L = R(-20, 5), R2 = L + R(6, 18), q = H.list(L, PK(['<', '≤']), a, b, PK(['<', '≤']), R2); if (q.ints.length >= 2 && q.ints.length <= 7) return q; } },
        () => { for (;;) { const p1 = { a: R(2, 5), b: R(-9, 9), op: PK(['>', '≥']), c: 0, d: R(-15, 5) }, p2 = { a: nz(-4, 4), b: R(-9, 9), op: PK(['<', '≤']), c: 0, d: R(-5, 15) }, q = H.both(p1, p2); if (p2.a > 0 && q.ints.length >= 2 && q.ints.length <= 7) return q; } }
      ]
    };
  }
  TT.qmakers.inequal = {
    make(lv) { const q = Q.makeQ(TT.pick(['one', 'double']), lv); return { q: q.t, a: q.kind === 'solve' ? Q.str(q.sol) : q.key.replace(/-/g, '−') }; }
  };
  // {ok, msg, show}: show = put the working on the board.
  Q.checkQ = (q, rawIn) => {
    const raw = String(rawIn).trim();
    if (!raw) return { ok: false, msg: 'Type your answer first.' };
    if (q.kind === 'solve') {
      const p = Q.parse(raw);
      if (!p) return { ok: false, msg: 'Write it like x > -2 or x <= 5/3.' };
      if (Q.same(p, q.sol)) return { ok: true, msg: `Correct! ${Q.str(q.sol)}.` };
      const flipped = p.lo ? { lo: null, hi: { ...p.lo } } : p.hi ? { lo: { ...p.hi }, hi: null } : null;
      return { ok: false, show: true, msg: flipped && Q.same(flipped, q.sol) ? 'Right number, wrong way round. Did you divide by a negative? Then the sign flips.' : 'Not yet. The working is now on the board.' };
    }
    const got = (raw.replace(/[−–]/g, '-').match(/-?\d+/g) || []).map(Number).sort((x, y) => x - y);
    if (q.kind === 'int') return got.length === 1 && got[0] === q.ans ? { ok: true, msg: `Correct! ${q.why}, so x = ${nm(q.ans)}.` } : { ok: false, show: true, msg: 'Not yet. Solve the inequality first, then look at the integers at its end. The working is now on the board.' };
    if (got.join() === q.ints.join()) return { ok: true, msg: `Correct! x = ${q.ints.join(', ')}.` + (q.why ? ` (${q.why}.)` : '') };
    return { ok: false, show: !!q.p, msg: q.p ? 'Not yet. Check the ends: is each end included (≤) or not (<)? The working is now on the board.' : `Not yet. Solve each one: ${q.why}. Then list the integers in both.` };
  };

  const val = f => f.n / f.d;
  TT.tools.inequal = {
    name: 'Inequalities', subject: 'Maths', level: 'Sec 1–3',
    blurb: 'Solve linear inequalities step by step, see why dividing by a negative flips the sign, and show the answer on a number line with its whole-number solutions.',
    mount(el) {
      const st = { mode: 'one', one: { a: 4, b: -3, op: '≥', c: 0, d: 11 }, two: { L: -3, op1: '<', a: 2, b: 1, op2: '≤', R: 7 }, min: -10, max: 10 };
      let q = null;
      el.innerHTML = `
      <style>
        .iq-box{background:#fff;border:1px solid var(--line);border-radius:16px;padding:8px;box-shadow:0 6px 18px rgba(22,24,31,.07)}
        .iq-box svg{width:100%;display:block}
        .iq-in{display:flex;flex-wrap:wrap;gap:8px;align-items:end;margin:12px 0}
        .iq-in label{display:block;font-size:14px;margin:0 0 2px}
        .iq-in input{width:72px!important;font-size:20px!important;text-align:center}
        .iq-in select{font-size:22px!important;min-height:44px}
        .iq-in .iq-x{font:600 24px Fredoka,sans-serif;padding-bottom:6px}
        .iq-steps li{margin-bottom:10px}
        .iq-steps code{display:block;font-size:22px;margin-top:4px;padding:8px 12px;background:var(--soft);border-radius:8px}
        .iq-flip{border-left:5px solid #d6336c;padding-left:10px;background:#fff0f5;border-radius:0 10px 10px 0}
        .iq-flip code{background:#ffe0eb}
        .iq-ray{stroke-dasharray:var(--len);stroke-dashoffset:var(--len);animation:iq-draw .9s .25s cubic-bezier(.3,.7,.2,1) forwards}
        @keyframes iq-draw{to{stroke-dashoffset:0}}
        .iq-pop{animation:iq-pop .45s cubic-bezier(.2,.9,.3,1.4) both;transform-box:fill-box;transform-origin:center}
        @keyframes iq-pop{from{opacity:0;transform:scale(.2)}to{opacity:1;transform:none}}
        @media (prefers-reduced-motion:reduce){.iq-ray{animation:none;stroke-dashoffset:0}.iq-pop{animation:none}}
      </style>
      <div class="seg" id="iq-m" role="group" aria-label="Kind"><button data-m="one">ax + b ? cx + d</button><button data-m="two">Double inequality</button></div>
      <div class="split" style="margin-top:12px">
        <div>
          <div class="iq-in" id="iq-in"></div>
          <div class="chips row" id="iq-ch"></div>
          <div class="iq-box" style="margin-top:10px"><div id="iq-pic" role="img" aria-label="Number line"></div></div>
          <div class="iq-in"><span><label for="iq-min">List whole numbers from</label><input id="iq-min" type="number" value="-10"></span><span><label for="iq-max">to</label><input id="iq-max" type="number" value="10"></span></div>
          <p id="iq-ints" aria-live="polite"></p>
        </div>
        <div class="panel">
          <div class="big" id="iq-big" aria-live="polite"></div>
          <ol class="steps iq-steps" id="iq-s"></ol>
          <div class="card">
            <b>Challenge</b>
            <p id="iq-q">Press New question.</p>
            <div class="row"><label for="iq-ans" style="margin:0">Answer</label><input id="iq-ans" placeholder="e.g. x > -2" style="width:170px"><button id="iq-chk">Check</button><button class="pri" id="iq-new">New question</button>${TT.levelSel('iq')}</div>
            <p id="iq-r" aria-live="polite"></p>
          </div>
        </div>
      </div>`;
      const $ = id => el.querySelector('#' + id);
      const opSel = (id, v, ops, lab) => `<span><label for="iq-${id}">${lab}</label><select id="iq-${id}">${ops.map(o => `<option${o === v ? ' selected' : ''}>${o}</option>`).join('')}</select></span>`;
      const num = (id, v, lab) => `<span><label for="iq-${id}">${lab}</label><input id="iq-${id}" type="number" inputmode="numeric" min="-50" max="50" value="${v}"></span>`;
      const PRE = {
        one: [[3, 5, '<', 0, 20], [4, -3, '≥', 0, 11], [-3, 4, '≥', 0, 10], [2, 1, '>', 5, -8], [-2, 0, '<', 0, 7], [1, 3, '≤', 1, 1]],
        two: [[-3, '<', 2, 1, '≤', 7], [1, '≤', -2, 5, '<', 9], [-5, '<', 3, 1, '<', 4], [4, '<', 1, 0, '<', 2]]
      };
      const inputs = () => {
        el.querySelectorAll('#iq-m button').forEach(x => x.setAttribute('aria-pressed', x.dataset.m === st.mode));
        if (st.mode === 'one') {
          const s = st.one;
          $('iq-in').innerHTML = `${num('a', s.a, 'a')}<span class="iq-x">x +</span>${num('b', s.b, 'b')}${opSel('op', s.op, ['<', '≤', '>', '≥'], 'Sign')}${num('c', s.c, 'c')}<span class="iq-x">x +</span>${num('d', s.d, 'd')}`;
          $('iq-ch').innerHTML = PRE.one.map(p => `<button class="chip" data-p="${p}">${TT.esc(Q.lin(p[0], p[1]) + ' ' + p[2] + ' ' + Q.lin(p[3], p[4]))}</button>`).join('');
        } else {
          const s = st.two;
          $('iq-in').innerHTML = `${num('L', s.L, 'Left')}${opSel('op1', s.op1, ['<', '≤'], 'Sign')}${num('a', s.a, 'a')}<span class="iq-x">x +</span>${num('b', s.b, 'b')}${opSel('op2', s.op2, ['<', '≤'], 'Sign')}${num('R', s.R, 'Right')}`;
          $('iq-ch').innerHTML = PRE.two.map(p => `<button class="chip" data-p="${p}">${TT.esc(nm(p[0]) + ' ' + p[1] + ' ' + Q.lin(p[2], p[3]) + ' ' + p[4] + ' ' + nm(p[5]))}</button>`).join('');
        }
        $('iq-in').querySelectorAll('input,select').forEach(x => x.oninput = () => {
          const k = x.id.slice(3), o = st[st.mode];
          if (x.tagName === 'SELECT') o[k] = x.value;
          else { const v = Math.round(+x.value); if (x.value === '' || !Number.isFinite(v) || Math.abs(v) > 50) return; o[k] = v; }
          draw();
        });
        $('iq-ch').querySelectorAll('button').forEach(b => b.onclick = () => {
          const p = b.dataset.p.split(',').map(v => /^-?\d+$/.test(v) ? +v : v);
          st[st.mode] = st.mode === 'one' ? { a: p[0], b: p[1], op: p[2], c: p[3], d: p[4] } : { L: p[0], op1: p[1], a: p[2], b: p[3], op2: p[4], R: p[5] };
          inputs(); draw();
        });
      };

      const line = sol => {
        const ends = [sol.lo, sol.hi].filter(Boolean).map(e => val(e.v));
        let lo = ends.length ? Math.floor(Math.min(...ends)) - 5 : -6, hi = ends.length ? Math.ceil(Math.max(...ends)) + 5 : 6;
        if (hi - lo < 12) { const m = (hi + lo) / 2; lo = Math.floor(m - 6); hi = lo + 12; }
        const W = 640, L0 = 34, L1 = W - 34, Y = 92, sx = v => L0 + (v - lo) / (hi - lo) * (L1 - L0), every = hi - lo > 30 ? 5 : hi - lo > 18 ? 2 : 1;
        let h = `<defs><linearGradient id="iq-g" gradientUnits="userSpaceOnUse" x1="${L0}" y1="0" x2="${L1}" y2="0"><stop offset="0" stop-color="#5f3dc4"/><stop offset="1" stop-color="#3653d4"/></linearGradient>
          <marker id="iq-ah" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#16181f"/></marker>
          <filter id="iq-sh" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="0" dy="1.5" stdDeviation="1.5" flood-color="#5f3dc4" flood-opacity=".35"/></filter></defs>
          <line x1="${L0 - 20}" y1="${Y}" x2="${L1 + 20}" y2="${Y}" stroke="#16181f" stroke-width="2.5" marker-start="url(#iq-ah)" marker-end="url(#iq-ah)"/>`;
        for (let n = Math.ceil(lo); n <= hi; n++) {
          const major = n % every === 0;
          h += `<line x1="${sx(n)}" y1="${Y - (major ? 9 : 5)}" x2="${sx(n)}" y2="${Y + (major ? 9 : 5)}" stroke="#16181f" stroke-width="${n === 0 ? 2.5 : 1.5}"/>`;
          if (major) h += `<text x="${sx(n)}" y="${Y + 30}" text-anchor="middle" font-size="15" fill="#16181f" font-family="system-ui,sans-serif">${n < 0 ? '−' + -n : n}</text>`;
        }
        if (!sol.none) {
          // Shaded ray or segment, drawn on with a dash animation.
          const a = sol.lo ? sx(val(sol.lo.v)) : L0 - 14, b = sol.hi ? sx(val(sol.hi.v)) : L1 + 14, len = Math.abs(b - a) + 2, YR = Y - 34;
          const arrowL = !sol.lo, arrowR = !sol.hi;
          h += `<rect x="${a}" y="${Y - 6}" width="${b - a}" height="12" rx="6" fill="#5f3dc4" opacity=".1"/>`;
          h += `<line class="iq-ray" style="--len:${len}" x1="${sol.lo ? a : b}" y1="${YR}" x2="${sol.lo ? b : a}" y2="${YR}" stroke="url(#iq-g)" stroke-width="7" stroke-linecap="round"${arrowL || arrowR ? ` marker-end="url(#iq-ahv)"` : ''}${arrowL && arrowR ? ` marker-start="url(#iq-ahv)"` : ''}/>`;
          if (arrowL || arrowR) h = h.replace('</defs>', `<marker id="iq-ahv" viewBox="0 0 10 10" refX="3" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${arrowR ? '#3653d4' : '#5f3dc4'}"/></marker></defs>`);
          [sol.lo, sol.hi].forEach(e => {
            if (!e) return;
            const x = sx(val(e.v));
            h += `<line x1="${x}" y1="${YR}" x2="${x}" y2="${Y}" stroke="#5f3dc4" stroke-width="1.5" stroke-dasharray="3 3"/>
              <circle class="iq-pop" cx="${x}" cy="${YR}" r="9" fill="${e.incl ? '#5f3dc4' : '#fff'}" stroke="#5f3dc4" stroke-width="3.5" filter="url(#iq-sh)"/>
              <text x="${x}" y="${YR - 18}" text-anchor="middle" font-size="16" font-weight="700" fill="#5f3dc4" font-family="Fredoka,system-ui,sans-serif">${TT.esc(fs(e.v))}${e.v.d !== 1 ? ` ≈ ${val(e.v).toFixed(2).replace('-', '−')}` : ''}</text>`;
          });
          const ints = Q.integers(sol, Math.ceil(lo), Math.floor(hi));
          ints.forEach((n, i) => h += `<circle class="iq-pop" style="animation-delay:${(1 + i * .06).toFixed(2)}s" cx="${sx(n)}" cy="${Y}" r="5" fill="#0b7a4b"/>`);
        }
        h += `<text x="${W - 10}" y="${142}" text-anchor="end" font-size="12" fill="#4b5163" font-family="system-ui,sans-serif">● closed: number included   ○ open: not included   green dots: whole-number solutions</text>`;
        return `<svg viewBox="0 0 ${W} 150">${h}</svg>`;
      };

      const current = () => st.mode === 'one' ? Q.solve(st.one) : Q.solveDouble(st.two);
      const draw = () => {
        const r = current(), sol = r.sol;
        $('iq-big').textContent = sol.none ? 'No solution' : !sol.lo && !sol.hi ? 'All values of x' : Q.str(sol);
        $('iq-s').innerHTML = r.steps.map(s => `<li${s.flip ? ' class="iq-flip"' : ''}>${TT.esc(s.text)}${s.show ? `<code>${TT.esc(s.show)}</code>` : ''}</li>`).join('')
          + (sol.none || (!sol.lo && !sol.hi) ? '' : `<li>On the number line: ${[sol.lo, sol.hi].filter(Boolean).map(e => `${e.incl ? 'a closed (filled) circle at ' + fs(e.v) + ' because it is included' : 'an open circle at ' + fs(e.v) + ' because it is not included'}`).join(', and ')}.${sol.lo && sol.hi ? ' Shade between them.' : ` The arrow points ${sol.lo ? 'right, to bigger numbers' : 'left, to smaller numbers'}.`}</li>`);
        $('iq-pic').innerHTML = line(sol);
        const mn = st.min, mx = st.max, ints = mx - mn > 200 ? null : Q.integers(sol, mn, mx);
        const fmt = n => (n < 0 ? '−' + -n : n);
        $('iq-ints').innerHTML = ints == null ? '<span class="bad">Pick a range of at most 200 numbers.</span>'
          : `<b>Whole numbers from ${fmt(mn)} to ${fmt(mx)} that work:</b> ${ints.length ? ints.map(fmt).join(', ') : 'none'}${ints.length && sol.lo && !sol.lo.incl && sol.lo.v.d === 1 ? ` <span class="note">(${fmt(sol.lo.v.n)} itself is not included)</span>` : ''}${ints.length && sol.hi && !sol.hi.incl && sol.hi.v.d === 1 ? ` <span class="note">(${fmt(sol.hi.v.n)} itself is not included)</span>` : ''}`;
      };
      ['min', 'max'].forEach(k => $('iq-' + k).oninput = e => { const v = Math.round(+e.target.value); if (e.target.value === '' || !Number.isFinite(v)) return; st[k] = v; draw(); });
      el.querySelectorAll('#iq-m button').forEach(x => x.onclick = () => { st.mode = x.dataset.m; q = null; $('iq-q').textContent = 'Press New question.'; $('iq-r').textContent = ''; inputs(); draw(); });

      // ---- Challenge
      $('iq-new').onclick = () => {
        q = Q.makeQ(st.mode, TT.level('iq'));
        $('iq-q').textContent = q.t; $('iq-ans').value = ''; $('iq-r').textContent = '';
        $('iq-ans').placeholder = q.kind === 'solve' ? 'e.g. x > -2' : q.kind === 'int' ? 'e.g. 4' : 'e.g. -1, 0, 1, 2';
      };
      $('iq-chk').onclick = () => {
        if (!q) return;
        const res = Q.checkQ(q, $('iq-ans').value);
        $('iq-r').className = res.ok ? 'ok' : 'bad'; $('iq-r').textContent = res.msg;
        if (res.show && q.p) { st[st.mode] = { ...q.p }; inputs(); draw(); }
      };
      inputs(); draw();
    }
  };
})(globalThis.TT = globalThis.TT || {});
