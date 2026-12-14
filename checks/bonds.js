// Checks for number bonds: node checks/bonds.js
const assert = require('assert');
require('../app.js');
require('../tools/bonds.js');
const bd = globalThis.TT.bd;
const bad = /NaN|undefined|Infinity/;

assert.deepEqual(bd.factFamily(3, 7), ['3 + 7 = 10', '7 + 3 = 10', '10 − 3 = 7', '10 − 7 = 3']);
for (const lv of [1, 2, 3]) for (const W of [10, 20, 100]) for (let i = 0; i < 300; i++) {
  const q = bd.makeQ(lv, W);
  assert.ok(!bad.test(q.text + q.ans), JSON.stringify(q));
  assert.equal(q.a + q.b, q.w, q.text); assert.ok(q.a > 0 && q.b > 0, q.text);
  assert.ok(bd.ok(q, String(q.ans)) && !bd.ok(q, String(q.ans + 1)) && !bd.ok(q, ''), q.text);
  if (lv === 1) assert.ok(q.w <= 10);
  if (lv === 2) assert.equal(q.w, W);
}
// Hard, worked by hand: whole 100, one part 18 more than the other → 41 and 59.
const n = { w: 100, a: 41, b: 59, hide: 'a', both: true, ans: 41 };
assert.equal((100 - 18) / 2, n.ans); assert.ok(bd.ok(n, '41'));
// Every Hard kind turns up, and each answer re-derives from its own text.
const seen = new Set();
for (let i = 0; i < 400; i++) {
  const q = bd.makeQ(3, 10), nums = q.text.match(/\d+/g).map(Number);
  if (/more than/.test(q.text)) { seen.add('more'); assert.equal(q.ans, (nums[0] - nums[1]) / 2); }
  else if (/parts are/.test(q.text)) { seen.add('sum'); assert.equal(q.ans, nums[0] + nums[1]); }
  else if (/1000/.test(q.text)) { seen.add('big'); assert.equal(q.ans, 1000 - nums[1]); }
  else { seen.add('word'); assert.equal(q.ans, 100 - nums.find(x => x !== 100)); }
}
assert.equal(seen.size, 4);
// Printable worksheet questions: TT.qmakers.bonds gives plain text, mostly non-null, safe svg.
for (const lv of [1, 2, 3]) {
  const tag = /<\/?[a-z][^>]*>/i, nan = /NaN|undefined|Infinity/;
  let n = 0;
  for (let i = 0; i < 200; i++) {
    const r = globalThis.TT.qmakers.bonds.make(lv); if (!r) continue; n++;
    const s = JSON.stringify(r);
    assert.ok(r.q && r.a && !nan.test(r.q + r.a) && !tag.test(r.q + r.a), s);
    if (r.choices) assert.ok(r.choices.includes(r.a) && !nan.test(r.choices.join()), s);
    if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !nan.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), s);
  }
  assert.ok(n >= 160, `bonds printable questions at level ${lv}: ${n}/200`);
}
console.log('bonds ok');
