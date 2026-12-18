// Checks the calculator's reader, its answers and the tools below the keys.
const assert = require('assert');
const C = globalThis.TT.calc, near = (a, b, m, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${m}: ${a}, expected ${b}`);
const is = (src, v, o) => near(C.run(src, o), v, src), no = (src, re, o) => assert.throws(() => C.run(src, o), re, src), rad = { deg: false };

// Order of work
is('1+2×3', 7); is('2-3-4', -5); is('12÷3÷2', 2); is('-3²', -9); is('(-3)²', 9); is('2^-1', .5); is('2^3^2', 512); is('-2^2', -4); is('3×-2', -6); is('5--2', 7);
is('1÷2π', 1 / (2 * Math.PI)); is('6÷2(1+2)', 1); is('2(3)(4)', 24); is('2√(9)', 6); is('√9+1', 4); is('∛(-8)', -2); is('3*4/6', 2); is('2(3+4', 14); is('1.5E3+.5', 1500.5); is('6E-2', .06); is('2e^(0)', 2);
is('4⁻¹', .25); is('5!', 120); is('3!²', 36); is('50%', .5); is('200×15%', 30); is('5C2', 10); is('5P2', 20); is('10C3×2', 240); is('52C5', 2598960); is('3C5', 0); is('5 nCr 2', 10); is('Ans+1', 8, { ans: 7 }); is('2Ans', 14, { ans: 7 });
// Angles, logs and tidy zeros
is('sin(30)', .5); is('cos(60)', .5); is('tan(45)', 1); is('sin⁻¹(0.5)', 30); is('tan⁻¹(1)', 45); is('asin(1)', 90); is('sin(π÷6)', .5, rad); is('cos⁻¹(0)', Math.PI / 2, rad); is('log(1000)', 3); is('ln(e)', 1); is('abs(-4)', 4); is('2sin(30)²', .5);
for (const z of ['sin(180)', 'cos(90)', 'tan(180)', '0.1+0.2-0.3', '1-0.9-0.1']) assert.equal(C.run(z), 0, z);
assert.equal(C.run('sin(π)', rad), 0); near(C.run('sin(E1)'.replace('E1', '1E-9'), rad) * 1e9, 1, 'small sine');
// Clear errors instead of wrong answers
no('1÷0', /divide by 0/); no('1÷sin(180)', /divide by 0/); no('0^-1', /divide by 0/); no('tan(90)', /no value/); no('√(-4)', /square root/); no('(-8)^0.5', /real value/); no('ln(0)', /above 0/); no('sin⁻¹(2)', /−1 to 1/); no('171!', /too big/); no('2.5!', /whole/); no('10^400', /too big/);
no('', /first/); no('2+', /missing/); no('2 3', /missing/); no('2)', /extra/); no('×2', /before/); no('sin30', /brackets/); no('x+1', /tools below/); no('alert(1)', /do not know/); no('constructor', /./); no('1;2', /do not know/);
// How answers are shown
const fr = { '0.75': '3/4', '1÷3': '1/3', '-1.4': '−7/5', '2÷7+1÷3': '13/21' }; for (const k in fr) assert.equal(C.frac(C.run(k)), fr[k]);
assert.equal(C.frac(3), null); assert.equal(C.frac(Math.PI), null); assert.equal(C.frac(Math.SQRT2), null);
assert.equal(C.show(.1 + .2), '0.3'); assert.equal(C.show(-2), '−2'); assert.equal(C.show(-0), '0'); assert.equal(C.show(6.02e23), '6.02 × 10²³'); assert.equal(C.show(1.6e-19), '1.6 × 10⁻¹⁹'); assert.equal(C.sci(45000), '4.5 × 10⁴');
// Solver
const R = (s, a, b, want, o = {}) => { const r = C.roots(C.compile(s, o), a, b); assert.equal(r.length, want.length, `${s}: ${r}`); r.forEach((x, i) => near(x, want[i], s, 1e-6)); };
R('x² - 3x + 2', -10, 10, [1, 2]); R('x²-4x+4', -10, 10, [2]); R('x²+1', -10, 10, []); R('1÷x', -10, 10, []); R('1÷(x-0.123)', -10, 10, []); R('tan(x)', -100, 100, [0]); R('sin(x)-0.5', 0, 360, [30, 150]); R('ln(x)-1', -10, 10, [Math.E]); R('e^(x)-3x', 0, 5, [.6190612867, 1.5121345517], rad); R('x³-x', -10, 10, [-1, 0, 1]); R('(x-0.1234)²', -10, 10, [.1234]);
// Tools below the keys
const go = (id, v, f, deg = true) => C.use(id, f, v, deg), tx = (...a) => go(...a).text;
assert.deepEqual(go('table', { a: '-1', b: '1', h: '1' }, '1÷x').rows, [['−1', '−1'], ['0', 'no value'], ['1', '1']]); assert.equal(go('table', { a: '0', b: '1', h: '0.1' }, 'x').rows.length, 11);
assert.match(tx('solve', { a: '-10', b: '10' }, 'x²-5x+6'), /x = 2,\s+x = 3$/); assert.match(tx('solve', { a: '0', b: '1' }, 'x²+1'), /No real/);
assert.equal(tx('grad', { a: '2' }, 'x³-2x'), 'dy/dx = 10'); assert.equal(tx('grad', { a: '0' }, 'sin(x)'), 'dy/dx = 1'); // radians even in degree mode
assert.equal(tx('area', { a: '0', b: '3' }, 'x²'), '∫ f(x) dx = 9'); assert.equal(tx('area', { a: '0', b: 'π' }, 'sin(x)'), '∫ f(x) dx = 2'); assert.throws(() => go('area', { a: '-1', b: '1' }, '1÷x'), /divide by 0/);
assert.equal(tx('sum', { a: '1', b: '10' }, 'x²'), 'Sum = 385'); assert.throws(() => go('sum', { a: '1', b: '1E9' }, 'x'), /most/);
assert.equal(tx('norm', { a: '', b: '1.96', m: '0', d: '1' }), 'Probability = 0.975002'); assert.equal(tx('norm', { a: '-1', b: '1', m: '0', d: '1' }), 'Probability = 0.682689'); assert.equal(tx('inv', { p: '0.975', m: '0', d: '1' }), 'a = 1.95996');
assert.equal(tx('bin', { a: '3', b: '3', n: '10', p: '0.2' }), 'Probability = 0.201327'); assert.equal(tx('bin', { a: '0', b: '10', n: '10', p: '1/6' }), 'Probability = 1');
assert.equal(tx('reg', { p: '1,2,3', q: '3,5,7' }), 'y = 1 + 2x'); assert.match(go('reg', { p: '1 2 3', q: '6 4 2' }).note, /r = −1\./); assert.throws(() => go('reg', { p: '1,2', q: '1' }), /2 x values but 1/); assert.throws(() => go('reg', { p: '2,2', q: '1,3' }), /same/);
// Graph screen
const Y = (...f) => f.map((x, i) => ({ i, f: C.compile(x, rad) })), pic = (gs, a = -4, b = 4) => { const [lo, hi] = C.fit(gs, a, b); assert.ok(lo < 0 && hi > 0 || lo < hi); return C.plot(gs, { a, b, lo, hi }, 1); };
assert.deepEqual(C.analyse(Y('x³-3x', 'x'), -4, 4), ['Y1 zeros: x: −1.73205,  0,  1.73205', 'Y1 turning points: maximum (−1, 2),  minimum (1, −2)', 'Y2 zeros: x: 0', 'Y1 and Y2 meet at: (−2, −2),  (0, 0),  (2, 2)']);
assert.deepEqual(C.analyse(Y('x+1', 'x+1'), 2, 4), []); assert.deepEqual(C.analyse(Y('1÷x'), -4, 4), []); // the same line twice, and an asymptote, give no points
for (const f of ['1÷x', 'tan(x)', 'ln(x)', '5', '0', 'e^(x²)', 'x']) { const v = pic(Y(f)); assert.ok(!/NaN|Infinity|undefined/.test(v) && /<path d="M[^"]+L/.test(v), f); }
assert.match(pic(Y('1÷x')), /d="M[^"L]+L[^"]+M/); assert.equal((pic(Y('x', 'x²', '2')).match(/<circle/g) || []).length, 3); // broken at x = 0; one trace dot on each curve
assert.ok(!/NaN/.test(pic([]))); assert.ok(!/NaN/.test(pic(Y('√(-1-x²)'))));
assert.equal(tx('stats', { v: '2, 4 4,4;5 5 7 9' }), 'Mean = 5, σ = 2, s = 2.13809'); assert.equal(tx('stats', { v: '3' }), 'Mean = 3, σ = 0'); assert.throws(() => go('stats', { v: '1, cat' }), /do not know/);
assert.throws(() => go('norm', { a: '1', b: '2', m: '', d: '1' }), /Fill in/); assert.throws(() => go('table', { a: '0', b: '9', h: '0' }, 'x'), /step/);
for (const [id, t] of Object.entries(C.more)) assert.ok(go(id, Object.fromEntries(t.in.map(([k, , v]) => [k, v])), t.f), id); // every starting example works
console.log('calculator ok');
