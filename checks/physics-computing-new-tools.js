// Checks for moments, spectrum, halflife, flowchart, pixels and spreadsheet: node checks/physics-computing-new-tools.js
const assert = require('assert');
require('../app.js');
['moments', 'spectrum', 'halflife', 'flowchart', 'pixels', 'spreadsheet'].forEach(f => require('../tools/' + f + '.js'));
const T = globalThis.TT;
const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} is not ${b}`);

// ---- Moments: W = mg with g = 10 N/kg; clockwise = weights right of the pivot.
let m = T.mmMoments([{ m: 2, d: -0.3 }, { m: 1, d: 0.2 }, { m: 1, d: 0.4 }]);
assert.deepEqual(m, { cw: 6, acw: 6, net: 0 }); // 20 N × 0.3 m = 10 × 0.2 + 10 × 0.4
m = T.mmMoments([{ m: 2, d: -0.3 }, { m: 1, d: 0.2 }]);
assert.deepEqual(m, { cw: 2, acw: 6, net: -4 });
assert.equal(T.mmMoments([]).net, 0);
assert.equal(T.mmBalanceDist([{ m: 2, d: -0.3 }], 1), null); // 6 N m needs 0.6 m: off a 0.5 m half-beam
assert.equal(T.mmBalanceDist([{ m: 2, d: -0.3 }], 2), 0.3);
assert.equal(T.mmBalanceDist([{ m: 1, d: 0.4 }], 2), -0.2); // clockwise excess: hang it on the left
assert.equal(T.mmBalanceDist([{ m: 1, d: 0.2 }, { m: 1, d: -0.2 }], 2), 0);
assert.equal(T.mmBalanceForce([{ m: 2, d: -0.3 }], 0.4), 15);
assert.equal(T.mmBalanceForce([{ m: 2, d: -0.3 }], -0.4), null); // pulling down on the same side cannot balance

// ---- Spectrum: c = 3.0 × 10⁸ m/s, f = c/λ.
near(T.spFreq(5e-7), 6e14); near(T.spWavelength(6e14), 5e-7); near(T.spWavelength(T.spFreq(0.03)), 0.03);
near(T.spFreq(1500), 2e5);
const reg = l => T.spRegion(l).name;
assert.equal(reg(1500), 'Radio waves'); assert.equal(reg(0.1), 'Radio waves'); assert.equal(reg(0.0999), 'Microwaves');
assert.equal(reg(1e-3), 'Microwaves'); assert.equal(reg(9.9e-4), 'Infrared'); assert.equal(reg(7e-7), 'Infrared');
assert.equal(reg(5e-7), 'Visible light'); assert.equal(reg(4e-7), 'Visible light'); assert.equal(reg(3.9e-7), 'Ultraviolet');
assert.equal(reg(1e-10), 'X-rays'); assert.equal(reg(1e-11), 'X-rays'); assert.equal(reg(1e-12), 'Gamma rays');
assert.equal(T.spRegion(0), null); assert.equal(T.spRegion(-1), null);
assert.deepEqual(T.SP_BANDS.map(b => b.short), ['Radio', 'Micro', 'Infrared', 'Visible', 'UV', 'X-rays', 'Gamma']);
assert.equal(T.spSci(6e14), '6.0 × 10¹⁴'); assert.equal(T.spSci(5e-7), '5.0 × 10⁻⁷'); assert.equal(T.spSci(9.99e5), '1.0 × 10⁶');
near(T.spParse('5 × 10^-7'), 5e-7); near(T.spParse('5x10^-7'), 5e-7); near(T.spParse('5e-7'), 5e-7); near(T.spParse('5.0 × 10⁻⁷'), 5e-7);
near(T.spParse('3*10^8'), 3e8); near(T.spParse('0.03'), 0.03); assert.ok(Number.isNaN(T.spParse('abc'))); assert.ok(Number.isNaN(T.spParse('')));

// ---- Half-life: N = N0 × (½)^(t/T½).
assert.equal(T.hlRemaining(800, 9, 3), 100); assert.equal(T.hlRemaining(400, 0, 5), 400);
near(T.hlRemaining(100, 1.5, 1), 100 / 2 ** 1.5); assert.equal(T.hlCount(12, 4), 3); assert.equal(T.hlCount(6, 4), 1.5);
near(T.hlDecayP(5, 5), 0.5);
const r1 = T.hlRng(42), r2 = T.hlRng(42), a1 = Array.from({ length: 5 }, r1);
assert.deepEqual(a1, Array.from({ length: 5 }, r2)); assert.ok(a1.every(x => x >= 0 && x < 1));
assert.notDeepEqual(a1, Array.from({ length: 5 }, T.hlRng(43)));
const sim = T.hlSimulate(10000, 20, 1, 40, 7);
assert.deepEqual(sim, T.hlSimulate(10000, 20, 1, 40, 7)); // seeded: same every run
assert.equal(sim[0], 10000); assert.ok(sim.every((n, i) => !i || n <= sim[i - 1]));
assert.ok(Math.abs(sim[20] - 5000) < 250 && Math.abs(sim[40] - 2500) < 200, `random decay should roughly halve: ${sim[20]}, ${sim[40]}`);
assert.ok(T.hlStops('alpha', 'paper') && !T.hlStops('beta', 'paper') && T.hlStops('beta', 'al') && T.hlStops('beta', 'lead'));
assert.ok(!T.hlStops('gamma', 'lead')); // only reduced, never fully stopped

// ---- Flowchart interpreter: no eval, tokenizer + recursive descent.
assert.equal(T.fcEval('2 + 3 * 4'), 14); assert.equal(T.fcEval('(2 + 3) * 4'), 20); assert.equal(T.fcEval('-2 + 5'), 3);
assert.equal(T.fcEval('17 MOD 5'), 2); assert.equal(T.fcEval('17 DIV 5'), 3); assert.equal(T.fcEval('7 / 2'), 3.5);
assert.equal(T.fcEval('a > b ?', { a: 7, b: 3 }), true); assert.equal(T.fcEval('a = b', { a: 2, b: 2 }), true); assert.equal(T.fcEval('a <> b', { a: 2, b: 2 }), false);
assert.equal(T.fcEval('n MOD 2 = 0', { n: 6 }), true); assert.equal(T.fcEval('i ≤ n', { i: 5, n: 5 }), true);
assert.equal(T.fcEval('x > 1 AND NOT x > 5 OR FALSE', { x: 3 }), true);
assert.equal(T.fcEval('"Hi " + name', { name: 'Ali' }), 'Hi Ali');
assert.throws(() => T.fcEval('y + 1', {}), /no value yet/); assert.throws(() => T.fcEval('1 / 0'), /zero/);
assert.throws(() => T.fcEval('2 +'), /missing/); assert.throws(() => T.fcEval('alert(1); 2'), /understand|Unexpected/);
const vars = { total: 3, i: 3 };
assert.equal(T.fcExec('total ← total + i; i ← i + 1', vars), 'total = 6, i = 4'); assert.deepEqual(vars, { total: 6, i: 4 });
assert.throws(() => T.fcExec('total + 1', {}), /name ← value/);
const run = (k, ins) => T.fcRun(T.FC_PRESETS[k], ins);
assert.deepEqual(run('larger', ['7', '3']).outputs, ['7']); assert.deepEqual(run('larger', ['2', '9']).outputs, ['9']);
assert.deepEqual(run('evenodd', ['6']).outputs, ['Even']); assert.deepEqual(run('evenodd', ['7']).outputs, ['Odd']);
let s5 = run('sum', ['5']); assert.deepEqual(s5.outputs, ['15']); assert.deepEqual(s5.vars, { n: 5, total: 15, i: 6 }); assert.ok(s5.done && !s5.error);
assert.deepEqual(run('sum', ['100']).outputs, ['5050']);
assert.match(run('larger', ['7']).error, /No input value left for b/);
assert.match(T.fcRun({ start: 's', nodes: { s: { type: 'start', next: 'p' }, p: { type: 'process', text: 'x ← 1', next: 'p' } } }, []).error, /500 steps/);
// Stepping visits the decision and records the branch taken.
let st = T.fcInit(T.FC_PRESETS.larger, ['7', '3']);
st = T.fcStep(T.FC_PRESETS.larger, st); st = T.fcStep(T.FC_PRESETS.larger, st); assert.equal(st.at, 'd');
st = T.fcStep(T.FC_PRESETS.larger, st); assert.equal(st.edge, 'yes'); assert.equal(st.at, 'o1'); assert.match(st.msg, /TRUE/);

// ---- Pixels: size = w × h × depth bits; kB = 1000 B, KiB = 1024 B.
assert.deepEqual(T.pxSize(16, 12, 4), { bits: 768, bytes: 96, kB: 0.096, KiB: 0.09375 });
assert.equal(T.pxSize(1920, 1080, 24).bytes, 6220800); assert.equal(T.pxSize(640, 480, 8).kB, 307.2); assert.equal(T.pxSize(32, 32, 8).KiB, 1);
assert.deepEqual([1, 2, 4, 8, 24].map(T.pxColours), [2, 4, 16, 256, 16777216]);
assert.deepEqual([2, 3, 4, 5, 16, 17, 256, 1].map(T.pxBitsFor), [1, 2, 2, 3, 4, 5, 8, 1]);
assert.equal(T.pxCode(5, 4), '0101'); assert.equal(T.pxCode(1, 1), '1'); assert.equal(T.pxCode(255, 8), '11111111');
assert.deepEqual([1, 2, 4, 8].map(b => T.pxPalette(b).length), [2, 4, 16, 256]); assert.equal(T.pxPalette(24), null);
assert.equal(T.pxNearest([250, 250, 250], 1), 1); assert.equal(T.pxNearest([10, 10, 10], 1), 0);
assert.equal(T.pxNearest([255, 0, 0], 8), 0b11100000); assert.equal(T.pxNearest([1, 2, 3], 24), 0x010203);
assert.deepEqual(T.pxColourOf(0x010203, 24), [1, 2, 3]);

// ---- Spreadsheet: parser/evaluator (no eval) and reference shifting.
const sh = T.ssCompute({ A1: '2', A2: '3', A3: 'Item', A4: '', B1: '=SUM(A1:A4)', B2: '=AVERAGE(A1:A3)', B3: '=COUNT(A1:A4)', B4: '=MAX(A1:A2, 10)', B5: '=MIN(A1:A2)',
  C1: '=IF(A1>1,"big","small")', C2: '=IF(A1>=5,"big","small")', C3: '=A1+A2*2', C4: '=(A1+A2)*2', C5: '=-A1^2', C6: '=A1/0', C7: '=AVERAGE(A3:A4)',
  D1: '=D2', D2: '=D1', D3: '=D1+1', D4: '=A3+1', D5: '=FOO(1)', D6: '=SUM(A3)', D7: '=A1=2', E1: '=10%', E2: '=a1*$A$2', E3: '=B1-B3', E4: '=Z9+1' });
assert.equal(sh.B1, 5); assert.equal(sh.B2, 2.5); assert.equal(sh.B3, 2); assert.equal(sh.B4, 10); assert.equal(sh.B5, 2);
assert.equal(sh.C1, 'big'); assert.equal(sh.C2, 'small'); assert.equal(sh.C3, 8); assert.equal(sh.C4, 10); assert.equal(sh.C5, 4); // like Excel, -2^2 = 4
assert.deepEqual(sh.C6, { err: '#DIV/0!' }); assert.deepEqual(sh.C7, { err: '#DIV/0!' });
assert.deepEqual(sh.D1, { err: '#CIRC!' }); assert.deepEqual(sh.D2, { err: '#CIRC!' }); assert.deepEqual(sh.D3, { err: '#CIRC!' });
assert.deepEqual(sh.D4, { err: '#VALUE!' }); assert.deepEqual(sh.D5, { err: '#NAME?' }); assert.equal(sh.D6, 0); assert.equal(sh.D7, true);
assert.equal(sh.E1, 0.1); assert.equal(sh.E2, 6); assert.equal(sh.E3, 3); assert.equal(sh.E4, 1);
assert.equal(T.ssEval('=3+4*2', () => 0), 11); assert.throws(() => T.ssEval('=alert(1)', () => 0), /#NAME\?/); assert.throws(() => T.ssEval('=1+', () => 0));
assert.deepEqual(T.ssRange('A1', 'B2'), ['A1', 'B1', 'A2', 'B2']);
assert.equal(T.ssShift('=B2*C2', 1, 0), '=B3*C3');
assert.equal(T.ssShift('=D2*(1-$B$9)', 3, 0), '=D5*(1-$B$9)');
assert.equal(T.ssShift('=$A1+A$1+$A$1+A1', 2, 1), '=$A3+B$1+$A$1+B3');
assert.equal(T.ssShift('=SUM(B2:B5)', 1, 2), '=SUM(D3:D6)');
assert.equal(T.ssShift('=IF(A1>0,"A1","B2")', 1, 0), '=IF(A2>0,"A1","B2")'); // text in quotes never shifts
assert.equal(T.ssShift('=A1', -1, 0), '=#REF!');
assert.equal(T.ssShift('=AVERAGE(A2:C2)', 4, 0), '=AVERAGE(A6:C6)');
assert.deepEqual(T.ssRefs('=SUM(A1:B2)+$C$3'), ['A1', 'B1', 'A2', 'B2', 'C3']);
// Filling the shop bill down gives the right totals; forgetting the $ loses the discount.
const bill = { B2: '1.5', C2: '4', B3: '0.8', C3: '2', B9: '0.1', D2: '=B2*C2', E2: '=D2*(1-$B$9)' };
bill.D3 = T.ssShift(bill.D2, 1, 0); bill.E3 = T.ssShift(bill.E2, 1, 0);
let bv = T.ssCompute(bill); near(bv.D3, 1.6); near(bv.E3, 1.44);
bill.E3 = T.ssShift('=D2*(1-B9)', 1, 0); assert.equal(bill.E3, '=D3*(1-B10)'); near(T.ssCompute(bill).E3, 1.6);

console.log('physics-computing-new-tools: all checks passed');
