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
console.log('slopefield ok');
