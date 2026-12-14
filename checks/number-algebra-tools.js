// Checks for the number and algebra tools: node checks/number-algebra-tools.js
const assert = require('assert');
require('../app.js'); require('../equation.js');
const IDS = ['columns', 'factors', 'algtiles', 'inequal', 'simeq'];
IDS.forEach(f => require('../tools/' + f + '.js'));
const T = globalThis.TT;
IDS.forEach(id => assert.equal(typeof T.tools[id].mount, 'function', id));

// ---- Column methods: the digits the working shows must be the real answer.
const C = T.col;
const shows = (res, k = 'a') => C.read(res, k);
assert.equal(shows(C.add(4785, 2638)), '7423');
assert.equal(shows(C.add(999, 1)), '1000');
assert.equal(shows(C.add(0, 0)), '0');
assert.equal(shows(C.add(5, 12345)), '12350');
assert.equal(C.add(48, 37).steps.flatMap(s => s.cells).filter(c => c.k === 'c').length, 1, 'one carry in 48 + 37');
assert.equal(shows(C.sub(5003, 2678)), '2325');
assert.equal(shows(C.sub(1000, 1)), '999');
assert.equal(shows(C.sub(52, 38)), '14');
assert.equal(shows(C.sub(500, 498)), '2');
assert.equal(shows(C.sub(7, 7)), '0');
assert.equal(shows(C.sub(4321, 0)), '4321');
assert.ok(C.sub(3, 8).error, 'smaller minus bigger is refused');
assert.ok(/no ones|no tens|0s|0 on the way|Each 0/.test(C.sub(1000, 1).steps.map(s => s.say).join(' ')), 'explains borrowing across zeros');
// A column that lends and later borrows (52 − 38 doesn't; 512 − 297 does) still reads right.
assert.equal(shows(C.sub(512, 297)), '215');
assert.equal(shows(C.mul(347, 6)), '2082');
assert.equal(shows(C.mul(347, 26)), '9022');
assert.equal(shows(C.mul(123, 405)), '49815');
assert.equal(shows(C.mul(56, 10)), '560');
assert.equal(shows(C.mul(56, 100)), '5600');
assert.equal(shows(C.mul(99, 0)), '0');
assert.equal(shows(C.mul(0, 7)), '0');
assert.equal(C.div(2975, 7).answer, '425');
assert.equal(shows(C.div(2975, 7), 'q'), '425');
assert.equal(C.div(297, 7).answer, '42 r 3');
assert.equal(shows(C.div(408, 4), 'q'), '102');
assert.equal(C.div(3, 7).answer, '0 r 3');
assert.equal(shows(C.div(3, 7), 'q'), '0');
assert.equal(C.div(0, 5).answer, '0');
assert.equal(C.div(1000, 8).answer, '125');
assert.equal(C.div(9876, 12).answer, '823');
assert.equal(C.div(1001, 10).answer, '100 r 1');
assert.ok(C.div(5, 0).error, 'divide by 0 is refused');
assert.ok(C.add(-1, 3).error && C.mul(1.5, 2).error);
for (let i = 0; i < 400; i++) {
  const a = T.rint(0, 99999), b = T.rint(0, 9999), m = T.rint(0, 999), d = T.rint(1, 99);
  assert.equal(shows(C.add(a, b)), String(a + b), `${a}+${b}`);
  assert.equal(shows(C.sub(Math.max(a, b), Math.min(a, b))), String(Math.abs(a - b)), `${a}-${b}`);
  assert.equal(shows(C.mul(a % 10000, m)), String(a % 10000 * m), `${a % 10000}x${m}`);
  const r = C.div(a, d);
  assert.equal(shows(r, 'q'), String(Math.floor(a / d)), `${a}/${d}`);
  assert.equal(r.answer, Math.floor(a / d) + (a % d ? ' r ' + a % d : ''));
  for (const res of [C.add(a, b), C.mul(a % 1000, m), r]) res.steps.forEach(s => assert.ok(s.say && !/NaN|undefined/.test(s.say), s.say));
  // No two visible digits ever sit in the same spot unless one is crossed out first.
  const sb = C.sub(Math.max(a, b), Math.min(a, b)), seen = new Set(), struck = new Set();
  sb.steps.flatMap(s => s.cells).forEach(c => { const key = c.r + ',' + c.c; if (c.k === 'x') struck.add(key); else if (c.k !== 'l' && c.k !== 'o') { assert.ok(!seen.has(key) || struck.has(key), 'overlap ' + key); seen.add(key); } });
  assert.ok(sb.steps.flatMap(s => s.cells).every(c => c.r >= 0), 'borrow rows fit');
}

// ---- Factors, HCF and LCM
const P = T.fac;
assert.deepEqual(P.primeFactors(360), [2, 2, 2, 3, 3, 5]);
assert.deepEqual(P.primeFactors(97), [97]);
assert.deepEqual(P.primeFactors(1), []);
assert.equal(P.primeFactors(0), null); assert.equal(P.primeFactors(-12), null); assert.equal(P.primeFactors(2.5), null);
assert.ok(P.isPrime(2) && P.isPrime(97) && !P.isPrime(1) && !P.isPrime(91) && !P.isPrime(0));
assert.equal(P.str(360), '2³ × 3² × 5');
assert.equal(P.str(1024), '2¹⁰');
assert.equal(P.str(97), '97');
assert.equal(P.str(1), '1');
assert.deepEqual(P.index(72), [[2, 3], [3, 2]]);
assert.equal(P.hcf(84, 90), 6); assert.equal(P.lcm(84, 90), 1260);
assert.equal(P.hcf(12, 18, 30), 6); assert.equal(P.lcm(4, 6, 10), 60);
assert.equal(P.hcf(24, 35), 1); assert.equal(P.lcm(24, 35), 840);
assert.equal(P.hcf(7, 7), 7); assert.equal(P.lcm(1, 9), 9);
assert.deepEqual(P.venn(84, 90), { onlyA: [2, 7], both: [2, 3], onlyB: [3, 5] });
assert.deepEqual(P.venn(1, 6), { onlyA: [], both: [], onlyB: [2, 3] });
assert.deepEqual(P.parse('2^3 × 3^2 × 5'), { value: 360, primes: true, ix: [[2, 3], [3, 2], [5, 1]] });
assert.equal(P.parse('2³×3²×5').value, 360);
assert.equal(P.parse('5 x 2*2*2 * 3*3').value, 360);
assert.equal(P.parse('4 × 90').primes, false);
assert.equal(P.parse('2^ × 3'), null); assert.equal(P.parse('hello'), null);
assert.deepEqual(P.tree(97), { v: 97 });
assert.deepEqual(P.leaves(P.tree(360)).sort((a, b) => a - b), [2, 2, 2, 3, 3, 5]);
assert.deepEqual(P.tree(12, ps => ps[0]).kids.map(k => k.v), [2, 6], 'ladder split uses the smallest prime');
for (let i = 0; i < 300; i++) {
  const a = T.rint(1, 5000), b = T.rint(1, 5000);
  assert.equal(P.hcf(a, b) * P.lcm(a, b), a * b);
  assert.equal(P.primeFactors(a).reduce((x, y) => x * y, 1), a);
  assert.ok(P.primeFactors(a).every(P.isPrime));
  assert.deepEqual(P.leaves(P.tree(a, ps => T.pick(ps))).sort((x, y) => x - y), a > 1 ? P.primeFactors(a) : [1], 'every tree ends in the same primes');
  const v = P.venn(a, b), pr = s => s.reduce((x, y) => x * y, 1);
  assert.equal(pr(v.both), P.hcf(a, b)); assert.equal(pr([...v.onlyA, ...v.both, ...v.onlyB]), P.lcm(a, b));
  assert.equal(P.parse(P.str(a)).value, a);
}

// ---- Algebra tiles
const AT = T.at;
assert.deepEqual(AT.expand(2, 1, 1, -3), [2, -5, -3]);
assert.deepEqual(AT.expand(1, -4, 1, 4), [1, 0, -16]);
assert.deepEqual(AT.expand(1, 0, 1, 5), [1, 5, 0]);
assert.equal(AT.str([2, -5, -3]), '2x² − 5x − 3');
assert.equal(AT.str([-1, 1, 0]), '−x² + x');
assert.equal(AT.str([0, 0, 0]), '0');
assert.equal(AT.str([0, -1, 7]), '−x + 7');
assert.deepEqual(AT.collect([{ t: 'x2', s: 1 }, { t: 'x', s: -1 }, { t: 'x', s: 1 }, { t: '1', s: -1 }, { t: '1', s: -1 }]), [1, 0, -2]);
assert.deepEqual(AT.zeroPairs([{ t: 'x', s: -1 }, { t: 'x', s: 1 }, { t: 'x', s: 1 }, { t: '1', s: 1 }]), { x2: 0, x: 1, 1: 0 });
assert.deepEqual(AT.collect(AT.tiles([2, -3, 4])), [2, -3, 4]);
assert.equal(AT.tiles([1, -2, 0]).length, 3);
const fac = (a, b, c) => { const f = AT.factorise(a, b, c); return f && AT.expand(...f); };
assert.deepEqual(fac(1, 5, 6), [1, 5, 6]);
assert.deepEqual(fac(1, 1, -6), [1, 1, -6]);
assert.deepEqual(fac(1, 0, -9), [1, 0, -9], 'difference of two squares needs zero pairs');
assert.deepEqual(fac(1, 4, 0), [1, 4, 0], 'no constant term');
assert.deepEqual(fac(2, 7, 3), [2, 7, 3]);
assert.deepEqual(fac(1, -7, 12), [1, -7, 12]);
assert.equal(AT.factorise(1, 1, 1), null); assert.equal(AT.factorise(1, 0, 4), null); assert.equal(AT.factorise(0, 2, 1), null);
assert.equal(AT.br(1, 0) + AT.br(1, 4), 'x(x + 4)');
// x² − 9: the rectangle holds 3 +x and 3 −x tiles (zero pairs) and 9 −1 tiles.
const sq = AT.area(...AT.factorise(1, 0, -9));
assert.equal(sq.filter(t => t.t === 'x' && t.s > 0).length, 3); assert.equal(sq.filter(t => t.t === 'x' && t.s < 0).length, 3);
assert.equal(sq.filter(t => t.t === '1' && t.s < 0).length, 9);
assert.deepEqual(AT.parse('(2x+1)(x-3)'), { poly: [2, -5, -3], brackets: true });
assert.deepEqual(AT.parse('2x^2 − 5x − 3'), { poly: [2, -5, -3], brackets: false });
assert.deepEqual(AT.parse('x²-9'), { poly: [1, 0, -9], brackets: false });
assert.deepEqual(AT.parse('x(x+4)'), { poly: [1, 4, 0], brackets: true });
assert.deepEqual(AT.parse('-2(x-1)'), { poly: [0, -2, 2], brackets: true });
assert.deepEqual(AT.parse('(x+2)^2'), { poly: [1, 4, 4], brackets: true });
assert.equal(AT.parse('3x+'), null); assert.equal(AT.parse('x^3'), null); assert.equal(AT.parse('(x+1)(x^2)'), null);
for (let i = 0; i < 300; i++) {
  const a = T.rint(1, 3), b = T.rint(-6, 6), c = T.rint(1, 3), d = T.rint(-6, 6), e = AT.expand(a, b, c, d);
  assert.deepEqual(AT.collect(AT.area(a, b, c, d)), e, 'area model tiles add up to the expansion');
  const f = AT.factorise(...e);
  assert.ok(f, 'factorises ' + AT.str(e)); assert.deepEqual(AT.expand(...f), e);
  // The fewest tiles always fit inside the rectangle (the rest are zero pairs).
  const rect = AT.area(...f), loose = AT.tiles(e);
  for (const k of ['x2', 'x', '1']) for (const s of [1, -1]) assert.ok(loose.filter(t => t.t === k && t.s === s).length <= rect.filter(t => t.t === k && t.s === s).length);
  assert.deepEqual(AT.parse(AT.str(e)).poly, e);
}

// ---- Inequalities
const IQ = T.iq, F = T.F.F;
const sol = p => IQ.str(IQ.solve(p).sol);
assert.equal(sol({ a: 3, b: 5, op: '<', c: 0, d: 20 }), 'x < 5');
assert.equal(sol({ a: -3, b: 4, op: '≥', c: 0, d: 10 }), 'x ≤ −2', 'dividing by a negative flips ≥ to ≤');
assert.ok(IQ.solve({ a: -3, b: 4, op: '≥', c: 0, d: 10 }).steps.some(s => s.flip && /reverses/.test(s.text)));
assert.ok(!IQ.solve({ a: 3, b: 5, op: '<', c: 0, d: 20 }).steps.some(s => s.flip));
assert.equal(sol({ a: 2, b: 0, op: '<', c: 0, d: 5 }), 'x < 5/2');
assert.equal(sol({ a: 2, b: 1, op: '>', c: 5, d: -8 }), 'x < 3', 'x terms on both sides, net negative');
assert.equal(sol({ a: -2, b: 0, op: '<=', c: 0, d: -7 }), 'x ≥ 7/2');
assert.equal(sol({ a: 1, b: 3, op: '≤', c: 1, d: 1 }), 'no value of x');
assert.equal(sol({ a: 1, b: 1, op: '<', c: 1, d: 3 }), 'every value of x');
assert.deepEqual(IQ.integers(IQ.solve({ a: 2, b: 0, op: '<', c: 0, d: 5 }).sol, 0, 10), [0, 1, 2]);
assert.deepEqual(IQ.integers(IQ.solve({ a: 1, b: 0, op: '<', c: 0, d: 3 }).sol, 0, 10), [0, 1, 2], 'strict: 3 is out');
assert.deepEqual(IQ.integers(IQ.solve({ a: 1, b: 0, op: '≤', c: 0, d: 3 }).sol, 0, 10), [0, 1, 2, 3], 'not strict: 3 is in');
const dbl = p => IQ.solveDouble(p).sol;
assert.equal(IQ.str(dbl({ L: -3, op1: '<', a: 2, b: 1, op2: '≤', R: 7 })), '−2 < x ≤ 3');
assert.deepEqual(IQ.integers(dbl({ L: -3, op1: '<', a: 2, b: 1, op2: '≤', R: 7 }), -50, 50), [-1, 0, 1, 2, 3]);
assert.equal(IQ.str(dbl({ L: 1, op1: '≤', a: -2, b: 5, op2: '<', R: 9 })), '−2 < x ≤ 2', 'negative divisor flips and swaps the ends');
assert.ok(dbl({ L: 4, op1: '<', a: 1, b: 0, op2: '<', R: 2 }).none);
assert.ok(dbl({ L: 3, op1: '<', a: 1, b: 0, op2: '<', R: 3 }).none);
assert.equal(IQ.str(dbl({ L: 3, op1: '≤', a: 1, b: 0, op2: '≤', R: 3 })), 'x = 3');
assert.equal(IQ.str(dbl({ L: -1, op1: '<', a: 0, b: 2, op2: '<', R: 5 })), 'every value of x');
assert.ok(IQ.same(IQ.parse('x > -2'), IQ.solve({ a: -1, b: 0, op: '<', c: 0, d: 2 }).sol));
assert.ok(IQ.same(IQ.parse('5/3 >= x'), IQ.parse('x ≤ 5/3')));
assert.ok(IQ.same(IQ.parse('x <= 10/6'), IQ.parse('x ≤ 5/3')), 'equal fractions match');
assert.ok(!IQ.same(IQ.parse('x < 2'), IQ.parse('x ≤ 2')));
assert.equal(IQ.parse('x = 2'), null); assert.equal(IQ.parse('x < 1/0'), null);
for (let i = 0; i < 300; i++) {
  const p = { a: T.rint(-6, 6), b: T.rint(-9, 9), op: T.pick(['<', '≤', '>', '≥']), c: T.rint(-4, 4), d: T.rint(-9, 9) };
  const s = IQ.solve(p).sol;
  // Brute-force: a whole or half number x is in the set exactly when it satisfies the original inequality.
  for (let x2 = -40; x2 <= 40; x2++) {
    const x = x2 / 2, L = p.a * x + p.b, R = p.c * x + p.d, ok = { '<': L < R, '≤': L <= R, '>': L > R, '≥': L >= R }[p.op];
    const X = F(x2, 2), inside = !s.none && (!s.lo || (s.lo.incl ? X.n * s.lo.v.d >= s.lo.v.n * X.d : X.n * s.lo.v.d > s.lo.v.n * X.d)) && (!s.hi || (s.hi.incl ? X.n * s.hi.v.d <= s.hi.v.n * X.d : X.n * s.hi.v.d < s.hi.v.n * X.d));
    assert.equal(inside, ok, JSON.stringify(p) + ' at ' + x);
  }
  IQ.solve(p).steps.forEach(st => assert.ok(!/NaN|undefined/.test(st.text + st.show)));
}

// ---- Simultaneous equations
const SE = T.se, fstr = f => T.F.fs(f);
let r = SE.solve([2, 3, 12], [1, -1, 1]); assert.equal(r.kind, 'one'); assert.equal(fstr(r.x) + ',' + fstr(r.y), '3,2');
r = SE.solve([3, 2, 7], [1, -4, 2]); assert.equal(fstr(r.x) + ',' + fstr(r.y), '16/7,1/14', 'exact fractions');
r = SE.solve([5, 2, -4], [3, -4, 8]); assert.equal(fstr(r.x) + ',' + fstr(r.y), '0,-2');
assert.equal(SE.solve([2, -1, 3], [4, -2, -2]).kind, 'none');
assert.equal(SE.solve([1, 2, 4], [2, 4, 8]).kind, 'many');
assert.equal(SE.solve([0, 2, 4], [0, 3, 6]).kind, 'many');
assert.equal(SE.solve([1, 0, 3], [1, 0, 5]).kind, 'none', 'two vertical lines');
r = SE.solve([1, 0, 3], [2, 1, 4]); assert.equal(fstr(r.x) + ',' + fstr(r.y), '3,-2', 'vertical line x = 3');
assert.ok(SE.solve([0, 0, 5], [1, 1, 2]).error, 'not a line'); assert.ok(SE.solve([1.5, 1, 2], [1, 1, 2]).error);
assert.equal(SE.eqStr([2, -1, 3]), '2x − y = 3'); assert.equal(SE.eqStr([0, 1, -4]), 'y = −4'); assert.equal(SE.eqStr([-1, 0, 0]), '−x = 0');
assert.ok(SE.line([1, 0, 3]).vertical); assert.equal(fstr(SE.line([2, 4, 8]).m), '-1/2');
assert.match(SE.elim([2, -1, 3], [4, -2, -2]).map(s => s.text).join(' '), /parallel/);
assert.match(SE.subst([1, 2, 4], [2, 4, 8]).map(s => s.text).join(' '), /infinitely many/);
for (let i = 0; i < 400; i++) {
  const e1 = [T.rint(-9, 9), T.rint(-9, 9), T.rint(-30, 30)], e2 = [T.rint(-9, 9), T.rint(-9, 9), T.rint(-30, 30)];
  const s = SE.solve(e1, e2);
  if (s.error) { assert.ok((!e1[0] && !e1[1]) || (!e2[0] && !e2[1])); continue; }
  if (s.kind === 'one') for (const [a, b, c] of [e1, e2]) assert.equal((a * s.x.n * s.y.d + b * s.y.n * s.x.d), c * s.x.d * s.y.d, 'solution fits both');
  for (const how of ['elim', 'subst']) {
    const st = SE[how](e1, e2), last = st[st.length - 1], txt = st.map(x => x.text + x.show).join(' ');
    assert.ok(!/NaN|undefined|Infinity/.test(txt), how + ' ' + JSON.stringify([e1, e2]) + txt);
    if (s.kind === 'one') assert.equal(last.show, `(${fstr(s.x)}, ${fstr(s.y)})`.replace(/-/g, '−'), how + ' ends at the solution');
    else assert.match(last.text, s.kind === 'none' ? /no solution/ : /infinitely many/, how + ' ' + JSON.stringify([e1, e2]));
  }
}
console.log('number-algebra-tools checks passed');
