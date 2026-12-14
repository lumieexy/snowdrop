// Checks for differential equations: node checks/slopefield.js
const assert = require('assert');
require('../app.js');
require('../tools/slopefield.js');
const F = globalThis.TT.sf;
const near = (a, b, tol = 1e-6, msg = '') => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${msg} ${a} is not ${b} (±${tol})`);
const eq = id => F.eqs.find(q => q.id === id);
const P = q => Object.fromEntries(q.ps.map(r => [r[0], r[5]]));

// ---- RK4 on dy/dx = y from (0, 1): y(1) = e
near(F.rk4((x, y) => y, 0, 1, 1, 0.01).pop()[1], Math.E, 1e-8);
near(F.rk4((x, y) => y, 0, 1, -1, 0.01).pop()[1], 1 / Math.E, 1e-8);          // backwards
assert.ok(F.rk4((x, y) => y * y, 0, 1, 2, 0.001, 1e6).every(([, y]) => isFinite(y) && y <= 1e6));   // y = 1/(1 − x) blows up at 1: stops, no Infinity

// ---- Hand-worked particular solutions
let q = eq('ky'), s = q.sol({ k: 0.5 }, 0, 1); near(s.y(2), Math.E); assert.equal(s.text, 'y = e^(0.5x)');
s = q.sol({ k: -1 }, 1, 2); near(s.y(1), 2); near(s.y(0), 2 * Math.E); assert.equal(s.text, 'y = 5.437 e^(−x)');                       // A = 2e
q = eq('cool'); s = q.sol({ k: 0.1, A: 25 }, 0, 90); near(s.y(10), 25 + 65 / Math.E); assert.equal(s.text, 'y = 25 + 65 e^(−0.1x)');
near(s.y(1e3), 25);                                                                           // settles at A
q = eq('logistic'); s = q.sol({ k: 1, N: 10 }, 0, 1); near(s.y(0), 1); near(s.y(Math.log(9)), 5); assert.equal(s.text, 'y = 10 / (1 + 9 e^(−x))');
assert.equal(q.sol({ k: 1, N: 10 }, 3, 0).text, 'y = 0');                                    // equilibrium start
near(q.sol({ k: 1, N: 10 }, 2, 10).y(7), 10);                                                // the other equilibrium
q = eq('xy'); s = q.sol({}, 0, 2); near(s.y(0), 2); near(s.y(1), 3 / Math.E); assert.equal(s.text, 'y = x − 1 + 3 e^(−x)');
q = eq('sin'); s = q.sol({}, 0, 0); near(s.y(Math.PI), 2); assert.equal(s.text, 'y = −cos x + 1');

// ---- Every formula solves its equation: matches RK4 and dy/dx = f(x, y)
F.eqs.forEach(q => {
  const p = P(q), [x0, y0] = q.start, s = q.sol(p, x0, y0), f = (x, y) => q.f(x, y, p), [a, b] = q.win(p), x1 = x0 + (b - a) / 4;
  near(s.y(x0), y0, 1e-9, q.id + ' start');
  near(F.rk4(f, x0, y0, x1, (b - a) / 4000).pop()[1], s.y(x1), 1e-7, q.id + ' rk4');
  for (const x of [x0 + 0.3, x1]) near((s.y(x + 1e-5) - s.y(x - 1e-5)) / 2e-5, f(x, s.y(x)), 1e-5, q.id + ' ode');
  q.eq(p).forEach(h => { if (q.id !== 'xy') near(f(0.7, h(0.7)), 0, 1e-12, q.id + ' equilibrium'); });
  assert.ok(!/NaN|undefined|Infinity/.test(s.text + q.gen(p) + s.work.flat().join(' ')), q.id + ' text');
});
// k = 0 for growth: y stays constant
near(eq('ky').sol({ k: 0 }, 0, 3).y(5), 3);
s = eq('ky').sol({ k: 0 }, 2, 3); assert.equal(s.text, 'y = 3'); assert.equal(eq('ky').gen({ k: 0 }), 'y = A');
assert.equal(eq('ky').sol({ k: 0 }, 0, 1).text, 'y = 1');
assert.ok(!/e\^\(0/.test(s.text + eq('ky').gen({ k: 0 }) + s.work.flat().join(' ')), 'k = 0 is simplified');
// ---- Challenge: every level, no broken text, the stored answer (and its 3 s.f. form) passes the Check button's test
for (const lvl of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const c = F.makeQ(lvl);
  assert.ok(!/NaN|undefined|Infinity|—|= -|\d-|(^|[^\d.])1x/.test(c.q + c.how) && isFinite(c.ans), `level ${lvl}: ${c.q} | ${c.how}`);
  assert.ok(F.accept(c, String(c.ans)) && F.accept(c, String(+c.ans.toPrecision(3)).replace('-', '−')), `level ${lvl} answer refused: ${c.q}`);
  assert.ok(!F.accept(c, String(c.ans + Math.max(0.1, Math.abs(c.ans) * 0.02))), `level ${lvl} wrong answer accepted: ${c.q}`);
}
// Hard, worked by hand
const H = F.hard;
near(H.coolPredict(90, 25, 70, 5, 15).ans, 25 + 65 * (45 / 65) ** 3, 1e-9);            // e^(−5k) = 45/65, so e^(−15k) = (45/65)³
near(H.coolTime(90, 25, 70, 5, 40).ans, 5 * Math.log(65 / 15) / Math.log(65 / 45), 1e-9);
near(H.logisticHalf(1, 10, 1).ans, Math.log(9), 1e-12);                               // matches y = 10/(1 + 9e^(−x)) above
near(H.subst(2, 1).ans, 3 / Math.E, 1e-12);                                           // y = x − 1 + 3e^(−x)
assert.equal(H.sepXY(3, 4).ans, 5); assert.equal(H.sepXY(5, 12).ans, 13);
assert.ok(F.accept({ ans: 46.568 }, '46.6') && !F.accept({ ans: 46.568 }, '47') && F.accept({ ans: 0.5, tol: 1e-6 }, '1/2'));
// Printable worksheet questions: TT.qmakers.slopefield gives plain text, mostly non-null, safe svg.
for (const lv of [1, 2, 3]) {
  const tag = /<\/?[a-z][^>]*>/i, nan = /NaN|undefined|Infinity/;
  let n = 0;
  for (let i = 0; i < 200; i++) {
    const r = globalThis.TT.qmakers.slopefield.make(lv); if (!r) continue; n++;
    const s = JSON.stringify(r);
    assert.ok(r.q && r.a && !nan.test(r.q + r.a) && !tag.test(r.q + r.a), s);
    if (r.choices) assert.ok(r.choices.includes(r.a) && !nan.test(r.choices.join()), s);
    if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !nan.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), s);
  }
  assert.ok(n >= 160, `slopefield printable questions at level ${lv}: ${n}/200`);
}
console.log('slopefield ok');
