// Checks for the Maths rules tool: node checks/mathrules.js
const assert = require('assert');
require('../app.js'); require('../equation.js'); require('../tools/mathrules.js');
const T = globalThis.TT, R = T.mr;
assert.equal(typeof T.tools.mathrules.mount, 'function');

// ---- Order of operations: values, the order of steps, and refusals.
const val = s => { const e = R.evaluate(s); assert.ok(!e.error, s + ': ' + e.error); return R.numStr(e.value); };
assert.equal(val('2 + 3 × 4'), '14');
assert.equal(val('(2 + 3) × 4'), '20');
assert.equal(val('3 + 4 × (6 − 2)²'), '67');
assert.equal(val('20 − 12 ÷ 4 × 2'), '14', '÷ and × left to right');
assert.equal(val('12 / 3 * 2'), '8');
assert.equal(val('10 - 4 - 3'), '3', '− left to right');
assert.equal(val('2^3^2'), '512', 'powers stack from the top');
assert.equal(val('-3^2'), '−9', '−3² is −(3²)');
assert.equal(val('(-3)^2'), '9');
assert.equal(val('−3² + (−3)²'), '0');
assert.equal(val('5 - -3'), '8');
assert.equal(val('-2 × -3'), '6');
assert.equal(val('2(3 + 4)'), '14', 'implied ×');
assert.equal(val('7 − 2 × (4 − 9)'), '17');
assert.equal(val('2 × [10 − (3 + 1)²] ÷ 4'), '−3');
assert.equal(val('7/2'), '3.5');
assert.equal(val('1/3 + 1/6'), '0.5');
assert.equal(val('2 ÷ 3'), '2/3');
assert.equal(val('2^-2'), '0.25');
assert.equal(val('3 + 4 * 2 / (1 - 5)^2'), '3.5');
assert.equal(val('0.1 + 0.2'), '0.3', 'exact decimals');
assert.deepEqual(R.evaluate('2 + 3 × 4').steps.map(s => s.letter), ['DM', 'AS']);
assert.deepEqual(R.evaluate('(2 + 3) × 4').steps.map(s => s.letter), ['B', 'DM']);
assert.deepEqual(R.evaluate('3 + 4 × (6 − 2)²').steps.map(s => s.letter), ['B', 'O', 'DM', 'AS']);
assert.deepEqual(R.evaluate('2 × 3 + 4 × 5').steps.map(s => s.calc), ['2 × 3 = 6', '4 × 5 = 20', '6 + 20 = 26'], 'leftmost first');
assert.match(R.evaluate('2 + 3 × 4').steps[0].html, /<mark class="mr-hl">3 × 4<\/mark>/);
assert.match(R.evaluate('5 - -3').steps[0].html, /5 − \(−3\)/, 'negative shown in brackets');
for (const bad of ['8 ÷ 0', '1 / (2 - 2)', '0^-1', '5 ÷ (3 − 3) + 1']) { const e = R.evaluate(bad); assert.match(e.error || '', /divide by zero/, bad); }
for (const bad of ['', '2 +', '(2 + 3', '2 + 3)', '2 3', 'abc', '()', '× 4', '2^0.5', '0^0', '9^99', 'alert(1)']) assert.ok(R.evaluate(bad).error, 'refused: ' + bad);
// Random expressions agree with a straightforward float evaluation of the same tree.
const fl = n => n.t === 'num' ? n.v.n / n.v.d : n.t === 'neg' ? -fl(n.a) : ({ '+': (a, b) => a + b, '-': (a, b) => a - b, '*': (a, b) => a * b, '/': (a, b) => a / b, '^': (a, b) => a ** b })[n.op](fl(n.a), fl(n.b));
for (let i = 0; i < 400; i++) {
  const nums = () => T.rint(1, 9), ops = ['+', '-', '*', '/'];
  let s = String(nums()); for (let k = 0; k < 4; k++) s += ' ' + T.pick(ops) + ' ' + (Math.random() < .3 ? `(${nums()} ${T.pick(ops)} ${nums()})` : Math.random() < .2 ? nums() + '^2' : nums());
  const e = R.evaluate(s), tree = R.parse(s).tree;
  if (e.error) { assert.match(e.error, /zero/, s); continue; }
  assert.ok(Math.abs(e.value.n / e.value.d - fl(tree)) < 1e-9, s);
}

// ---- Divisibility: the digit tests must agree with n % d.
const check = n => { const r = R.divis(String(n)); for (const row of r.rows) assert.equal(row.yes, BigInt(n) % BigInt(row.d) === 0n, `${n} ÷ ${row.d}`); };
for (let n = 0; n <= 30000; n++) check(n);
for (let i = 0; i < 3000; i++) check(String(T.rint(1, 9)) + Array.from({ length: T.rint(5, 14) }, () => T.rint(0, 9)).join(''));
assert.equal(R.divis('7128').rows.filter(r => r.yes).map(r => r.d).join(), '2,3,4,6,8,9,11');
assert.match(R.divis('7128').rows.find(r => r.d === 3).work, /7 \+ 1 \+ 2 \+ 8 = 18/);
assert.match(R.divis('918082').rows.find(r => r.d === 11).work, /−9 \+ 1 − 8 \+ 0 − 8 \+ 2 = −22/);
assert.match(R.divis('1 000').rows.find(r => r.d === 8).work, /000/);
assert.ok(R.divis('12a').error); assert.ok(R.divis('1234567890123456').error); assert.ok(R.divis('').error);

// ---- Indices.
const ix = (law, p) => R.indices(law, p);
assert.equal(ix('mul', { a: 2, m: 3, n: 4 }).index, 7); assert.equal(ix('mul', { a: 2, m: 3, n: 4 }).text, '128');
assert.equal(ix('mul', { a: 3, m: 5, n: -2 }).index, 3); assert.equal(ix('mul', { a: 3, m: 5, n: -2 }).text, '27');
assert.equal(ix('div', { a: 5, m: 7, n: 3 }).index, 4); assert.equal(ix('div', { a: 5, m: 7, n: 3 }).text, '625');
assert.equal(ix('div', { a: 2, m: 2, n: 5 }).text, '0.125');
assert.equal(ix('div', { a: 3, m: 4, n: 4 }).text, '1');
assert.equal(ix('pow', { a: 2, m: 3, n: 2 }).index, 6); assert.equal(ix('pow', { a: 2, m: 3, n: 2 }).text, '64');
assert.equal(ix('zero', { a: 7 }).text, '1');
assert.equal(ix('neg', { a: 2, n: 3 }).text, '0.125'); assert.equal(ix('neg', { a: 3, n: 2 }).text, '1/9');
assert.equal(ix('root', { a: 27, n: 3 }).text, '3'); assert.equal(ix('root', { a: 64, n: 2 }).text, '8'); assert.equal(ix('root', { a: 10, n: 2 }).value, null);
assert.equal(ix('prod', { a: 2, b: 3, n: 2 }).text, '36');
assert.equal(ix('mul', { a: 12, m: 9, n: 9 }).value, null, 'too big is null, not wrong');
for (let a = 1; a <= 6; a++) for (let m = -4; m <= 4; m++) for (let n = -4; n <= 4; n++) {
  const near = (x, y) => Math.abs(x - y) <= 1e-9 * Math.max(1, Math.abs(y)), v = r => r.value.n / r.value.d;
  assert.ok(near(v(ix('mul', { a, m, n })), a ** m * a ** n));
  assert.ok(near(v(ix('div', { a, m, n })), a ** m / a ** n));
  assert.ok(near(v(ix('pow', { a, m, n })), (a ** m) ** n));
}
assert.equal(ix('nope'), null);

// ---- Signs.
const sv = (a, op, b) => R.numStr(R.signs(a, op, b).value);
assert.equal(sv(-3, '*', -4), '12'); assert.equal(sv(-3, '*', 4), '−12'); assert.equal(sv(-12, '/', 3), '−4'); assert.equal(sv(-12, '/', -3), '4');
assert.equal(sv(5, '-', -3), '8'); assert.equal(sv(-2, '+', -5), '−7'); assert.equal(sv(-2, '-', 5), '−7');
assert.ok(R.signs(4, '/', 0).error);
assert.match(R.signs(-3, '*', -4).rule, /same signs give a positive/);
assert.match(R.signs(5, '-', -3).rule, /Subtracting a negative is the same as adding/);
assert.equal(R.signs(5, '-', -3).move, 3); assert.equal(R.signs(5, '+', -3).move, -3);

// ---- Polygons and angle helpers.
for (const [n, sum, int, ext] of [[3, 180, '60', '120'], [4, 360, '90', '90'], [5, 540, '108', '72'], [6, 720, '120', '60'], [8, 1080, '135', '45'], [10, 1440, '144', '36'], [12, 1800, '150', '30'], [7, 900, '900/7', '360/7']]) {
  const p = R.poly(n); assert.equal(p.sum, sum, n + ' sides'); assert.equal(R.numStr(p.interior), int); assert.equal(R.numStr(p.exterior), ext);
}
assert.equal(R.poly(2), null); assert.equal(R.poly(4.5), null);
assert.equal(R.sidesFromExterior(24), 15); assert.equal(R.sidesFromExterior(7), null); assert.equal(R.sidesFromExterior(180), null);
assert.equal(R.angle([1, 0], [0, 0], [0, 1]), 90);
assert.deepEqual(R.roundTo([59.6, 60.6, 59.8], 180), [60, 60, 60]);
assert.equal(R.roundTo([33.4, 33.4, 113.2], 180).reduce((a, b) => a + b), 180);
// Circle theorem behind the diagrams: arc not containing P = 2 × angle at P.
const on = t => [Math.cos(t * Math.PI / 180), Math.sin(t * Math.PI / 180)];
for (let i = 0; i < 2000; i++) {
  const [A, B, P] = [T.rint(-180, 179), T.rint(-180, 179), T.rint(-180, 179)];
  if (new Set([A, B, P].map(x => (x + 360) % 360)).size < 3) continue;
  assert.ok(Math.abs(R.arcAway(A, B, P) - 2 * R.angle(on(A), on(P), on(B))) < 1e-6, `${A} ${B} ${P}`);
}

// ---- Surds.
const ss = n => { const s = R.surd(n); return R.sstr(s.k, s.r); };
assert.equal(ss(72), '6√2'); assert.equal(ss(50), '5√2'); assert.equal(ss(49), '7'); assert.equal(ss(12), '2√3');
assert.equal(ss(7), '√7'); assert.equal(ss(1), '1'); assert.equal(ss(0), '0'); assert.equal(ss(1000000), '1000'); assert.equal(ss(999999), '3√111111');
for (let n = 1; n <= 5000; n++) { const { k, r } = R.surd(n); assert.equal(k * k * r, n); assert.equal(R.surd(r).k, 1, n + ': r has no square factor'); }
assert.equal(R.mulRoot(6, 8).str, '4√3'); assert.equal(R.mulRoot(2, 8).str, '4');
assert.equal(R.divRoot(8, 2).str, '2'); assert.equal(R.divRoot(3, 12).str, '1/2'); assert.equal(R.divRoot(6, 3).str, '√2'); assert.equal(R.divRoot(2, 3).str, '√6/3');
assert.equal(R.rationalise(6, 3).str, '2√3'); assert.equal(R.rationalise(1, 2).str, '√2/2'); assert.equal(R.rationalise(10, 8).str, '5√2/2'); assert.equal(R.rationalise(4, 4).str, '2');
assert.deepEqual(R.surdSteps(72), ['Find the biggest square factor: 72 = 36 × 2.', '√72 = √36 × √2', '= 6√2']);

// ---- Challenges: every generator gives a question whose answer the marker accepts, many times over.
const subs = { order: [undefined], divis: [undefined], signs: [undefined], indices: R.LAWS, angles: ['line', 'point', 'vert', 'tri', 'quad', 'par', 'poly'], surds: ['simp', 'mul', 'div', 'rat'], circles: ['centre', 'semi', 'seg', 'cyclic', 'tan'] };
for (const [rule, list] of Object.entries(subs)) for (const sub of list) for (let i = 0; i < 150; i++) {
  const q = R.gen[rule](sub), w = rule + '/' + sub + ': ' + JSON.stringify(q);
  assert.ok(q.q && q.how && !/NaN|undefined|Infinity|\[object/.test(q.q + q.how + JSON.stringify(q.ans)), w);
  if (q.kind === 'yn') { assert.equal(R.mark(q, q.ans ? 'yes' : 'no'), true, w); assert.equal(R.mark(q, q.ans ? 'no' : 'yes'), false, w); }
  else if (q.kind === 'surd') { assert.equal(R.mark(q, [q.ans.k, q.ans.r]), true, w); assert.equal(R.surd(q.ans.r).k, 1, w); }
  else { assert.ok(Number.isInteger(q.ans), w); assert.equal(R.mark(q, String(q.ans).replace('-', '−')), true, w); assert.equal(R.mark(q, String(q.ans + 1)), false, w); if (rule === 'angles' || rule === 'circles') assert.ok(q.ans > 0 && q.ans <= 1800, w); }
}
assert.equal(R.mark({ kind: 'surd', ans: { k: 6, r: 2 } }, ['3', '8']), 'simpler');
assert.equal(R.mark({ kind: 'surd', ans: { k: 6, r: 2 } }, ['', '2']), null);
assert.equal(R.mark({ kind: 'num', ans: 14 }, ' 14 '), true);
assert.equal(R.mark({ kind: 'num', ans: 14 }, 'fourteen'), null);
assert.equal(R.readNum('7/2').n, 7); assert.equal(R.readNum('3.5').d, 2); assert.equal(R.readNum('1/0'), null);
// ---- Easy / Hard challenges (Medium is gen, above): accepted keys, wrong answers refused, every Hard kind used.
for (const lv of [1, 2, 3]) for (const [rule, list] of Object.entries(subs)) for (const sub of list) for (let i = 0; i < (lv === 2 ? 20 : 300 / list.length); i++) {
  const q = R.makeQ(rule, sub, lv), w = lv + ' ' + rule + '/' + sub + ': ' + JSON.stringify(q);
  assert.ok(q.q && q.how && !/NaN|undefined|Infinity|\[object/.test(q.q + q.how + JSON.stringify(q.ans)), w);
  if (q.kind === 'yn') { assert.equal(R.mark(q, q.ans ? 'yes' : 'no'), true, w); assert.equal(R.mark(q, q.ans ? 'no' : 'yes'), false, w); }
  else if (q.kind === 'surd') { assert.ok(q.ans.k >= 1, w); assert.equal(R.mark(q, [q.ans.k, q.ans.r]), true, w); assert.equal(R.surd(q.ans.r).k, 1, w); assert.notEqual(R.mark(q, [q.ans.k + 1, q.ans.r]), true, w); }
  else { assert.ok(Number.isInteger(q.ans), w); assert.equal(R.mark(q, String(q.ans).replace('-', '−')), true, w); assert.equal(R.mark(q, String(q.ans + 1)), false, w); if (rule === 'angles' || rule === 'circles') assert.ok(q.ans > 0 && q.ans <= 1800, w); }
}
for (const rule of Object.keys(subs)) { const ks = new Set(); for (let i = 0; i < 300; i++) ks.add(R.makeQ(rule, undefined, 3).hk); assert.equal(ks.size, R.hard[rule].length, rule); }
// Hard, worked by hand.
const HQ = R.hardQ;
assert.equal(HQ.fracPow(8, 2, 3).ans, 4); assert.equal(HQ.fracPow(16, 3, 4).ans, 8);
assert.equal(HQ.negFrac(2, 3).ans, 8);
assert.equal(HQ.solveX(2, 3).ans, -3); assert.equal(R.mark(HQ.solveX(2, 3), '−3'), true);
assert.equal(HQ.laws(5, 4, 2, 4, 3).ans, 9);                 // 8 + 4 − 3
assert.equal(HQ.digit('3', '52', 9).ans, 8);                 // 3 + 5 + 2 = 10, + 8 = 18
assert.equal(HQ.digit('3', '52', 3).ans, 2);                 // 10 + 2 = 12
assert.equal(HQ.both(3 * 4 * 77, 3, 4).ans, true); assert.equal(HQ.both(3 * 101, 3, 4).ans, false);
assert.equal(HQ.mixSigns(-4, -3, -12, 3).ans, 16);           // 12 − (−4)
assert.equal(HQ.powSigns(2, 3, 3).ans, -17);                 // −8 − 9
assert.equal(HQ.sides(10).ans, 10); assert.equal(HQ.quadX([1, 2, 3, 4]).ans, 144);
assert.equal(HQ.isoExt(40).ans, 110);                        // base ∠s 70°, 180 − 70
assert.equal(HQ.isoCentre(130).ans, 25); assert.equal(HQ.twoTan(86).ans, 94); assert.equal(HQ.centreCyc(50).ans, 130);
assert.deepEqual(HQ.sSum(5, 2, 2, false).ans, { k: 7, r: 2 }); // √50 + √8
assert.deepEqual(HQ.sProd(2, 6, 3, 3).ans, { k: 18, r: 2 });   // 6√18
// Printable worksheet questions: TT.qmakers.mathrules gives plain text, mostly non-null, safe svg.
for (const lv of [1, 2, 3]) {
  const tag = /<\/?[a-z][^>]*>/i, nan = /NaN|undefined|Infinity/;
  let n = 0;
  for (let i = 0; i < 200; i++) {
    const r = globalThis.TT.qmakers.mathrules.make(lv); if (!r) continue; n++;
    const s = JSON.stringify(r);
    assert.ok(r.q && r.a && !nan.test(r.q + r.a) && !tag.test(r.q + r.a), s);
    if (r.choices) assert.ok(r.choices.includes(r.a) && !nan.test(r.choices.join()), s);
    if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !nan.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), s);
  }
  assert.ok(n >= 160, `mathrules printable questions at level ${lv}: ${n}/200`);
}
console.log('mathrules ok');
