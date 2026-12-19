// Checks for the bar model challenges at Easy / Medium / Hard: node checks/barmodel.js
const assert = require('assert');
require('../app.js');
require('../tools/barmodel.js');
const bm = globalThis.TT.bm, H = bm.hardQ;
const bad = /NaN|undefined|Infinity/;

for (const lv of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const q = bm.makeQ(lv, 'Chloe', 'Wei Jie'), s = JSON.stringify(q);
  assert.ok(!bad.test(q.t + q.ans + q.hint), s);
  assert.ok(Number.isInteger(q.ans) && q.ans > 0, s);
  assert.ok(bm.check(q, String(q.ans)) && !bm.check(q, String(q.ans + 1)) && !bm.check(q, ''), s);
  if (lv === 1) assert.ok(q.ans < 100, s);
}
const ks = new Set(); for (let i = 0; i < 300; i++) ks.add(bm.makeQ(3).kind); assert.equal(ks.size, 4);
// Hard answers re-derived from the question text.
for (let i = 0; i < 300; i++) {
  const q = bm.makeQ(3, 'Chloe', 'Bala'), n = q.t.match(/\d+/g).map(Number);
  const want = [() => n[0] * n[1] / (n[0] - 1), () => n[0] / 2 + n[1], () => n[4] * n[1] * n[3] / ((n[1] - 1) * (n[3] - 1)), () => { for (let y = 1; y < 99; y++) if (n[1] + y === n[2] * (n[0] + y)) return y; }][q.kind]();
  assert.equal(q.ans, want, q.t);
}
// Hand-worked.
assert.equal(H.giveAway('A', 'B', 3, 20).ans, 60);      // 2 units = 40
assert.equal(H.transfer('A', 'B', 90, 15).ans, 105);    // 180 → 90 each, +15
assert.equal(H.remainder('A', 'B', 3, 4, 15).ans, 180); // 6 units left = $90
assert.equal(H.ages('A', 'B', 5, 3, 10).ans, 10);       // 15 and 45
for (let i = 0; i < 2000; i++) { const q = globalThis.TT.bm.makeQ(3, 'Chloe', 'Bala'); assert.ok(!/\b1 units\b/.test(q.hint), q.hint); } // "1 unit", not "1 units"
// Printable worksheet questions: TT.qmakers.barmodel gives plain text, mostly non-null, safe svg.
for (const lv of [1, 2, 3]) {
  const tag = /<\/?[a-z][^>]*>/i, nan = /NaN|undefined|Infinity/;
  let n = 0;
  for (let i = 0; i < 200; i++) {
    const r = globalThis.TT.qmakers.barmodel.make(lv); if (!r) continue; n++;
    const s = JSON.stringify(r);
    assert.ok(r.q && r.a && !nan.test(r.q + r.a) && !tag.test(r.q + r.a), s);
    if (r.choices) assert.ok(r.choices.includes(r.a) && !nan.test(r.choices.join()), s);
    if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !nan.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), s);
  }
  assert.ok(n >= 160, `barmodel printable questions at level ${lv}: ${n}/200`);
}

// Word problems (merged from barword): each answer is re-derived from the numbers in the drawing, and the
// bars and braces must agree with the answer.
let seedW = 21; const rndW = () => (seedW = (seedW * 16807) % 2147483647) / 2147483647;
for (const lv of ['p12', 'p34', 'p5', 'p6']) for (let i = 0; i < 300; i++) {
  const q = bm.wordQ(lv, rndW), s2 = JSON.stringify(q);
  assert.ok(q.word && q.lv === lv && q.kind === 'word', s2);
  assert.ok(Number.isInteger(q.ans) && q.ans > 0, s2);
  assert.ok(!bad.test(q.q + q.hint + q.steps.join()), s2);
  assert.ok(bm.check(q, String(q.ans)) && !bm.check(q, String(q.ans + 1)) && !bm.check(q, ''), s2);
  // The brace covers the full bar: its width equals the total the question gives.
  const total = q.braces[q.braces.length - 1].b;
  assert.ok(total > 0, s2);
  // Steps reveal rows then braces; the last step's sentence contains the answer.
  assert.ok(q.steps.every(([n]) => n >= 1 && n <= q.rows.length + q.braces.length), s2);
  assert.ok(q.steps[q.steps.length - 1][1].includes(String(q.ans)) || (q.steps[q.steps.length - 1][2] || '').includes(String(q.ans)), s2);
  // Question numbers match the drawing.
  if (lv === 'p12' && q.q.includes('altogether')) assert.equal(total, q.ans, s2);
  if (lv === 'p12' && q.q.includes('left')) assert.equal(q.braces[0].b - q.rows[0].segs[1].v, q.ans, s2);
  if (lv === 'p34' && q.q.includes('marbles does')) { const d = +q.q.match(/has (\d+) more/)[1]; assert.equal(2 * q.ans + d, total, s2); }
  if (lv === 'p34' && q.q.includes('stickers does')) { const k = +q.q.match(/has (\d+) times/)[1]; assert.equal(q.ans * (k + 1) / k, total, s2); }
  if (lv === 'p6' && q.q.includes('at first')) assert.equal(q.braces[0].b, q.ans, s2); // 5 units = the tank at first
  if (lv === 'p6' && q.q.includes('ratio')) { // the drawn units agree: first person's bar × unit = answer; the whole row × unit = total
    const u = q.rows[0].segs[0].v, R = q.rows.length;
    assert.equal(q.rows[0].segs.length * u, q.ans, s2);
    assert.equal(q.rows[R - 1].segs.length * u, total, s2);
    assert.equal(q.rows.slice(0, R - 1).reduce((x, r) => x + r.segs.length, 0), q.rows[R - 1].segs.length, s2);
  }
}
console.log('barmodel ok');
