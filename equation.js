(TT => {
  // Exact fractions so 3x = 7 gives x = 7/3, not 2.3333.
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const F = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); return { n: n / g, d: d / g }; };
  const add = (a, b) => F(a.n * b.d + b.n * a.d, a.d * b.d), neg = a => F(-a.n, a.d), sub = (a, b) => add(a, neg(b));
  const mul = (a, b) => F(a.n * b.n, a.d * b.d), div = (a, b) => F(a.n * b.d, a.d * b.n);
  const zero = a => a.n === 0, fs = a => a.d === 1 ? String(a.n) : `${a.n}/${a.d}`;
  TT.F = { F, add, sub, mul, div, fs };

  // Linear expression {a: coefficient of x, b: constant}.
  const lin = (a, b) => ({ a, b });
  const lfmt = (e, v) => {
    const parts = [];
    if (!zero(e.a)) parts.push((e.a.n === e.a.d ? '' : e.a.n === -e.a.d ? '-' : fs(e.a)) + v);
    if (!zero(e.b) || !parts.length) parts.push(fs(e.b));
    return parts.join(' + ').replace(/\+ -/g, '− ').replace(/^-/, '−');
  };

  // Recursive-descent parser for one side: numbers, one letter, + − × ÷, brackets, implicit multiply.
  const parse = (src, v) => {
    const s = src.replace(/\s+/g, '').replace(/[×*]/g, '*').replace(/[÷]/g, '/').replace(/[−–]/g, '-');
    let i = 0;
    const err = m => { throw new Error(m); };
    const expr = () => { let e = term(); while (s[i] === '+' || s[i] === '-') { const o = s[i++]; const t = term(); e = o === '+' ? lin(add(e.a, t.a), add(e.b, t.b)) : lin(sub(e.a, t.a), sub(e.b, t.b)); } return e; };
    const term = () => {
      let e = factor();
      while (i < s.length && (s[i] === '*' || s[i] === '/' || s[i] === '(' || /[a-z0-9.]/i.test(s[i]))) {
        const o = s[i] === '/' ? '/' : '*'; if (s[i] === '*' || s[i] === '/') i++;
        const f = factor();
        if (o === '/') { if (!zero(f.a)) err('Dividing by the letter is not linear.'); if (zero(f.b)) err('Cannot divide by zero.'); e = lin(div(e.a, f.b), div(e.b, f.b)); }
        else if (zero(e.a)) e = lin(mul(f.a, e.b), mul(f.b, e.b));
        else if (zero(f.a)) e = lin(mul(e.a, f.b), mul(e.b, f.b));
        else err('That has the letter squared. This tool solves linear equations.');
      }
      return e;
    };
    const factor = () => {
      if (s[i] === '-') { i++; const f = factor(); return lin(neg(f.a), neg(f.b)); }
      if (s[i] === '+') { i++; return factor(); }
      if (s[i] === '(') { i++; const e = expr(); if (s[i] !== ')') err('A bracket is not closed.'); i++; return e; }
      const m = s.slice(i).match(/^\d*\.?\d+/);
      if (m) { i += m[0].length; const [w, f = ''] = m[0].split('.'); return lin(F(0), F(+(w + f) || 0, 10 ** f.length)); }
      if (s[i] && s[i].toLowerCase() === v) { i++; return lin(F(1), F(0)); }
      err(s[i] ? `I don't understand "${s[i]}".` : 'Something is missing at the end.');
    };
    const e = expr(); if (i < s.length) err(`I don't understand "${s[i]}".`); return e;
  };

  // Solve and explain. Returns {steps:[{text, eq}], answer} or {error}.
  TT.solveLinear = src => {
    try {
      const sides = src.split('=');
      if (sides.length !== 2 || !sides[0].trim() || !sides[1].trim()) return { error: 'Type one equation with a single = sign, like 3x + 5 = 20.' };
      const letters = [...new Set((src.toLowerCase().match(/[a-z]/g) || []))];
      if (letters.length > 1) return { error: 'Use just one letter, like x.' };
      const v = letters[0] || 'x', L = parse(sides[0], v), R = parse(sides[1], v), steps = [];
      const eq = (l, r) => `${lfmt(l, v)} = ${lfmt(r, v)}`;
      steps.push({ text: 'Start with the equation.', eq: src.trim() });
      if (/[()]/.test(src) || eq(L, R).replace(/\s/g, '') !== src.replace(/\s/g, '')) steps.push({ text: 'Expand any brackets and collect like terms on each side.', eq: eq(L, R) });
      let l = L, r = R;
      if (!zero(r.a)) {
        const k = r.a; l = lin(sub(l.a, k), l.b); r = lin(F(0), r.b);
        steps.push({ text: `${k.n > 0 ? 'Subtract' : 'Add'} ${lfmt(lin(k.n > 0 ? k : neg(k), F(0)), v)} ${k.n > 0 ? 'from' : 'to'} both sides, so the ${v} terms are on the left.`, eq: eq(l, r) });
      }
      if (zero(l.a)) return zero(sub(l.b, r.b)) ? { steps, answer: `Every value of ${v} works: both sides are always equal.` } : { steps, answer: `No value of ${v} works: this equation has no solution.` };
      if (!zero(l.b)) {
        const k = l.b; r = lin(F(0), sub(r.b, k)); l = lin(l.a, F(0));
        steps.push({ text: `${k.n > 0 ? 'Subtract' : 'Add'} ${fs(k.n > 0 ? k : neg(k))} ${k.n > 0 ? 'from' : 'to'} both sides, so only ${v} terms are left on the left.`, eq: eq(l, r) });
      }
      if (!(l.a.n === 1 && l.a.d === 1)) {
        const k = l.a; r = lin(F(0), div(r.b, k)); l = lin(F(1), F(0));
        steps.push({ text: `Divide both sides by ${fs(k)}.`, eq: eq(l, r) });
      }
      const x = r.b, chk = (e) => add(mul(e.a, x), e.b);
      steps.push({ text: `Check: put ${v} = ${fs(x)} back in. Left side = ${fs(chk(L))}, right side = ${fs(chk(R))}. They match.`, eq: '' });
      return { steps, answer: `${v} = ${fs(x)}` + (x.d !== 1 ? ` (about ${(x.n / x.d).toFixed(3)})` : ''), value: x };
    } catch (e) { return { error: e.message }; }
  };

  TT.gens.equation = {
    name: 'Solve the equation', level: 'Sec 1–2', make() {
      const x = TT.rint(-6, 9), a = TT.rint(2, 7), b = TT.rint(-12, 15), c = a * x + b;
      const q = `Solve ${a}x ${b < 0 ? '− ' + -b : '+ ' + b} = ${c}`;
      return TT.mc(q, `x = ${x}`, [`x = ${x + 1}`, `x = ${-x || 2}`, `x = ${c - b}`, `x = ${x - 2}`]);
    }
  };

  TT.tools.equation = {
    name: 'Equation breaker', subject: 'Maths', level: 'P6–Sec 3', blurb: 'Type an equation and see every step, with a reason for each one.',
    mount(el) {
      const ex = ['3x + 5 = 20', '2(x − 3) = x + 4', '5y − 7 = 2y + 8', 'x/4 + 1 = 3', '0.5x + 2 = 1.5x − 6'];
      el.innerHTML = `
      <div class="panel wide">
        <label for="eq-in">Type an equation</label>
        <div class="row"><input id="eq-in" class="mono" value="2(x − 3) = x + 4" autocomplete="off"><button class="pri" id="eq-go">Break it down</button></div>
        <div class="row chips">${ex.map(e => `<button class="chip" data-e="${TT.esc(e)}">${TT.esc(e)}</button>`).join('')}</div>
        <label><input type="checkbox" id="eq-one"> Show one step at a time</label>
        <ol id="eq-out" class="steps"></ol>
        <div class="row"><button id="eq-next" hidden>Next step</button></div>
        <p id="eq-ans" class="big" aria-live="polite"></p>
      </div>`;
      const $ = id => el.querySelector('#' + id);
      let res, shown = 0;
      const render = () => {
        const one = $('eq-one').checked;
        if (res.error) { $('eq-out').innerHTML = ''; $('eq-ans').textContent = res.error; $('eq-ans').className = 'bad'; $('eq-next').hidden = true; return; }
        const n = one ? shown : res.steps.length;
        $('eq-out').innerHTML = res.steps.slice(0, n).map(s => `<li><span>${TT.esc(s.text)}</span>${s.eq ? `<code>${TT.esc(s.eq)}</code>` : ''}</li>`).join('');
        $('eq-ans').textContent = n >= res.steps.length ? res.answer : '';
        $('eq-ans').className = 'big ok';
        $('eq-next').hidden = !one || n >= res.steps.length;
      };
      const go = () => { res = TT.solveLinear($('eq-in').value); shown = 1; render(); };
      $('eq-go').onclick = go;
      $('eq-in').onkeydown = e => e.key === 'Enter' && go();
      $('eq-one').onchange = () => { shown = 1; res && render(); };
      $('eq-next').onclick = () => { shown++; render(); };
      el.querySelectorAll('.chip').forEach(b => b.onclick = () => { $('eq-in').value = b.dataset.e; go(); });
      go();
    }
  };
})(globalThis.TT = globalThis.TT || {});
