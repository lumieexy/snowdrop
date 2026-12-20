// Checks for the climate graphs tool (Sec 1–4): node checks/climategraph.js
const assert = require('assert');
require('../app.js');
require('../tools/climategraph.js');
const C = globalThis.TT.cg;
const seeded = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const [E, MO, D] = C.PRESETS;

// Sums from the example data.
assert.equal(C.sum(E.rain), 2360, 'equatorial rain');
assert.equal(C.sum(MO.rain), 1960, 'monsoon rain');
assert.equal(C.sum(D.rain), 15, 'desert rain');
assert.equal(C.mean(E.temp), 26.8, 'equatorial mean');
assert.equal(C.range(MO.temp), 7, 'monsoon range');
assert.equal(C.range(D.temp), 20, 'desert range');
assert.equal(C.wettest(MO.rain), 6, 'monsoon wettest is July');
assert.equal(C.wettest(D.rain), 2, 'desert wettest is March');
assert.equal(C.wettest([1, 5, 5, 0, 0, 0, 0, 0, 0, 0, 0, 0]), null, 'tie gives no single wettest');
// Monsoon reason: June to September, with September 260 mm.
assert.equal(MO.rain[8], 260, 'September is 260 mm');
assert.ok(MO.rain.slice(5, 9).every(v => v > 250), 'June to September over 250 mm');
assert.ok(MO.rain.filter((_, i) => i < 5 || i > 8).every(v => v < 100), 'other months under 100 mm');
// Axes: whole steps (rain 50, 100 or 200 mm; temperature 5, 10 or 20 °C), four to six intervals, covering the data.
const axisOk = (A, lo, hi, step, name) => {
  assert.ok(lo <= hi && [50, 100, 200, 5, 10, 20].includes(step), name + ' step');
  assert.ok((hi - lo) / step >= 4 && (hi - lo) / step <= 6, name + ' four to six intervals');
  assert.ok(A.lo === undefined || A.lo % step === 0, name + ' whole steps');
};
for (const p of C.PRESETS) {
  const R = C.rAxis(p.rain), T = C.tAxis(p.temp);
  assert.ok(R.max >= Math.max(...p.rain), p.name + ' rain axis');
  assert.ok((R.max / R.s) >= 4 && (R.max / R.s) <= 6 && R.max % R.s === 0, p.name + ' rain axis in whole steps');
  assert.ok(T.lo <= Math.min(...p.temp) && T.hi >= Math.max(...p.temp), p.name + ' temperature axis');
  axisOk(T, T.lo, T.hi, T.s, p.name + ' temperature');
  const svg = C.svg(p.rain, p.temp);
  assert.doesNotMatch(svg, /NaN|undefined/);
  // Half a bar at both ends: every bar sits between the axes with 11 px to spare.
  const xs = [...svg.matchAll(/<rect x="([\d.]+)" y="[\d.]+" width="22"/g)].map(m => +m[1]);
  assert.equal(xs.length, 12, p.name + ' twelve bars');
  assert.ok(Math.min(...xs) >= 81 && Math.max(...xs) + 22 <= 439, p.name + ' bars clear of both axes');
  // A dot on the line at each month.
  assert.equal((svg.match(/<circle /g) || []).length, 12, p.name + ' a dot for each month');
}
// Build my own: 1,000 mm and 45 °C, and −5 °C, still draw.
const big = C.svg([1000, ...Array(11).fill(0)], [45, -5, ...Array(10).fill(10)]);
assert.match(big, /<svg class="cg-svg" viewBox="0 0 520 320"/);
assert.doesNotMatch(big, /NaN/);
assert.deepEqual(C.rAxis([1000]), { max: 1000, s: 200 }, 'rain axis for 1000 mm');
const tb = C.tAxis([45, -5]);
assert.ok(tb.lo <= -5 && tb.hi >= 45, 'temperature axis for −5 and 45');
assert.ok((tb.hi - tb.lo) / tb.s >= 4 && (tb.hi - tb.lo) / tb.s <= 6, 'temperature axis for −5 and 45 has four to six steps');
// Table for the medium questions lists all twelve values.
assert.equal((C.table(E.rain, E.temp).match(/<td/g) || []).length, 24, 'table lists 12 rain and 12 temperature values');

const rules = { hard: 0, table: 0, months: 0 };
for (const lv of [1, 2, 3]) {
  const rng = seeded(lv * 59);
  for (let i = 0; i < 500; i++) {
    const Q = C.makeQ(lv, rng);
    assert.doesNotMatch(JSON.stringify(Q), /NaN|undefined|Infinity/, JSON.stringify(Q));
    assert.ok(Q.opts.length >= 3 && Q.opts.length <= 4, 'three or four options: ' + Q.q);
    assert.equal(new Set(Q.opts.map(String)).size, Q.opts.length, 'no repeated options: ' + Q.q);
    assert.equal(Q.opts.filter(o => C.ok(Q, o)).length, 1, 'one right answer: ' + Q.q);
    if (Q.table) rules.table++;
    if (lv === 2 && /months have less than 60 mm/.test(Q.q)) {
      // Never more than 12 months.
      assert.ok(Q.opts.every(o => Number(o) >= 0 && Number(o) <= 12), 'month count 0 to 12: ' + Q.opts);
      rules.months++;
    }
    if (lv === 3) {
      // Each hard option gives the climate and two reasons, and only the one that matches the graph is right.
      assert.ok(Q.opts.every(o => /: .*, and /.test(o)), 'hard options give climate and two reasons');
      rules.hard++;
    }
  }
}
console.log('climategraph checks passed', JSON.stringify(rules));
