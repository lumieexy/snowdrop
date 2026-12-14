// Checks for the Python lab challenge levels: node checks/code.js
const assert = require('assert');
require('../app.js');
require('../tools/code.js');
const T = globalThis.TT;
const lcg = seed => () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;

// Each level has several tasks, and every task's model program and its output pass the task's own checker.
for (const lv of [1, 2, 3]) assert.ok(T.pyChallenges.filter(c => (c.lv || 2) === lv).length >= 4, 'level ' + lv);
T.pyChallenges.forEach(c => {
  assert.ok(c.task && c.model && c.out && !/NaN|undefined|Infinity/.test(c.task + c.out), c.task);
  assert.ok(c.ok(c.out, c.model), c.task);
  assert.ok(!c.ok(['wrong'], c.model), c.task);
});
for (const lv of [1, 2, 3]) {
  const r = lcg(lv * 11); let prev = null;
  for (let i = 0; i < 300; i++) { const c = T.pyPick(lv, prev, r); assert.ok(c && (c.lv || 2) === lv && c !== prev); prev = c; }
}
// Hard outputs worked by hand
const hard = t => T.pyChallenges.find(c => c.lv === 3 && c.task.includes(t));
assert.ok(hard('mean').ok(['66.4'], ''));                        // (56 + 78 + 91 + 45 + 62) / 5 = 332 / 5
assert.ok(!hard('mean').ok(['66'], ''));
assert.ok(hard('vowels').ok(['3'], 'for ch in w:'));              // p-r-O-g-r-A-m-m-I-n-g
assert.ok(hard('prime').ok(['2 3 5 7 11 13 17 19 23 29'], 'def is_prime(n):'));   // one line also accepted
assert.ok(!hard('position').ok(['2'], 'print(names.index(t))')); // .index() is not allowed
assert.ok(!hard('Validation').ok(['Valid: 85'], 'print("Valid: 85")'));          // needs a while loop
console.log('code checks passed');

// Printable worksheet questions (TT.qmakers): plain text, clean, safe pictures.
{
  const QM = globalThis.TT.qmakers["code"], tag = /<\/?[a-z][^>]*>/i, bad = /NaN|undefined|Infinity/;
  for (const lv of [1, 2, 3]) {
    let n = 0;
    for (let i = 0; i < 200; i++) {
      const p = QM.make(lv); if (!p) continue; n++;
      const s = JSON.stringify(p);
      assert.ok(typeof p.q === 'string' && p.q.trim() && typeof p.a === 'string' && p.a.trim(), s);
      assert.ok(!bad.test(p.q + p.a + (p.choices || []).join()) && !tag.test(p.q) && !tag.test(p.a), s);
      if (p.choices) assert.ok(p.choices.includes(p.a), s);
      if (p.svg) assert.ok(p.svg.startsWith('<svg') && /viewBox=/.test(p.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(p.svg), s);
    }
    assert.ok(n >= 160, 'code level ' + lv + ': ' + n + ' printable');
  }
}
console.log('code worksheet checks passed');
