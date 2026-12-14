// Checks for the Data and graphs challenge levels: node checks/datagraph.js
const assert = require('assert');
require('../app.js');
require('../tools/datagraph.js');
const Q = globalThis.TT.dgQ;
const S = (mode, key, unit, rows) => ({ mode, key, unit, title: 't', rows: rows.map(([label, value]) => ({ label, value })) });
const STATES = [
  S('pic', 2, 'pupils', [['Apple', 8], ['Banana', 5], ['Orange', 6], ['Grapes', 3], ['Mango', 4]]),
  S('bar', 10, 'books', [['Jan', 120], ['Feb', 85], ['Mar', 140], ['Apr', 95], ['May', 60]]),
  S('pie', 2, 'pupils', [['Bus', 14], ['MRT', 10], ['Car', 6], ['Walk', 10]]),
  S('line', 5, '°C', [['9 am', 26], ['10 am', 28]]),
  S('bar', 1, 'kg', [['A', 0], ['B', 2.5], ['C', 0]])];
const rnd = Math.random; let seed = 99;
Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const kinds = new Set();
try {
  for (const lvl of [1, 2, 3]) for (let i = 0; i < 300; i++) {
    const st = STATES[i % STATES.length], q = Q.make(lvl, st), V = st.rows.map(r => r.value), T = V.reduce((a, b) => a + b, 0);
    assert.ok(q && !/NaN|undefined|Infinity/.test(q.t + q.a + q.h), JSON.stringify(q));
    const shown = typeof q.a === 'number' ? (q.tol ? q.a.toFixed(1) : String(q.a)) : q.a;
    assert.ok(Q.isRight(q, shown), 'own answer rejected ' + JSON.stringify(q));
    if (typeof q.a === 'number') assert.ok(!Q.isRight(q, String(q.a + 1)));
    if (lvl === 3) {
      kinds.add(q.k);
      if (q.k === 'avg') assert.ok(Math.abs(q.a - T / V.length) < 1e-9);
      if (q.k === 'frac') assert.ok(Q.isRight(q, `${q.n * 3}/${q.d * 3}`) && !Q.isRight(q, `${q.n + 1}/${q.d}`));
    }
  }
} finally { Math.random = rnd; }
['avg', 'angle', 'pct', 'frac', 'pctmore', 'combine'].forEach(k => assert.ok(kinds.has(k), k));
// A line graph (temperature over a day) is not parts of a whole: never ask its total, share, angle or sum of two.
const temp = S('line', 5, '°C', [['9 am', 26], ['10 am', 28], ['11 am', 30], ['12 pm', 32]]);
for (const lvl of [2, 3]) for (let i = 0; i < 2000; i++) assert.ok(!['total', 'pct', 'angle', 'frac', 'pctmore', 'combine'].includes(Q.make(lvl, temp).k), 'line graph ' + lvl);
// Fixed Hard cases by hand (travel pie: Bus 14 of 40)
assert.ok(Q.isRight({ k: 'angle', a: 14 / 40 * 360, tol: .05 }, '126'));
assert.ok(Q.isRight({ k: 'frac', a: '7/20', n: 7, d: 20 }, '7/20'));
assert.ok(Q.isRight({ k: 'pctmore', a: (14 - 10) / 10 * 100, tol: .05 }, '40%'));       // Bus vs MRT
assert.ok(Q.isRight({ k: 'pctmore', a: (8 - 6) / 6 * 100, tol: .05 }, '33.3'));        // Apple vs Orange
assert.ok(!Q.isRight({ k: 'most', a: 'Apple' }, 'banana') && Q.isRight({ k: 'most', a: 'Apple' }, ' apple '));
// Printable worksheet questions: TT.qmakers.datagraph gives plain text, mostly non-null, safe svg.
for (const lv of [1, 2, 3]) {
  const tag = /<\/?[a-z][^>]*>/i, nan = /NaN|undefined|Infinity/;
  let n = 0;
  for (let i = 0; i < 200; i++) {
    const r = globalThis.TT.qmakers.datagraph.make(lv); if (!r) continue; n++;
    const s = JSON.stringify(r);
    assert.ok(r.q && r.a && !nan.test(r.q + r.a) && !tag.test(r.q + r.a), s);
    if (r.choices) assert.ok(r.choices.includes(r.a) && !nan.test(r.choices.join()), s);
    if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !nan.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), s);
  }
  assert.ok(n >= 160, `datagraph printable questions at level ${lv}: ${n}/200`);
}
console.log('datagraph checks passed');
