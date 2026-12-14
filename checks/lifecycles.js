// Checks for the life cycles challenge (Easy / Medium / Hard): node checks/lifecycles.js
const assert = require('assert');
require('../app.js');
require('../tools/lifecycles.js');
const T = globalThis.TT, L = T.lc;
const seeded = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; // mulberry32

for (const lv of [1, 2, 3]) {
  const rng = seeded(lv * 17);
  for (let i = 0; i < 300; i++) {
    const Q = L.makeQ(lv, rng);
    assert.doesNotMatch(JSON.stringify(Q), /NaN|undefined|Infinity/, JSON.stringify(Q));
    assert.equal(new Set(Q.opts).size, Q.opts.length, Q.q);
    assert.ok(Q.opts.length >= 2, Q.q);
    assert.equal(Q.opts.filter(o => L.ok(Q, o)).length, 1, Q.q);
  }
}
// Medium: the original stage-count question.
for (let i = 0; i < 50; i++) { const Q = L.makeQ(2); assert.deepEqual(Q.opts, ['3 stages', '4 stages']); assert.match(Q.q, /How many stages/); }

// Hard, checked against the stage lists.
const rng = seeded(5), words = s => s.toLowerCase().match(/[a-z]+/g).filter(w => !['in', 'an', 'a', 'with'].includes(w)).map(w => w.replace(/s$/, ''));
for (let i = 0; i < 200; i++) {
  let Q = L.makeQ(3, rng, 0);                    // pupa: exactly one choice has one
  assert.deepEqual(Q.opts.filter(n => Object.values(T.lcCycles).find(c => c.name === n).stages.some(s => /pupa/i.test(s[1]))), [Q.ans]);
  Q = L.makeQ(3, rng, 1);                        // missing stage: the blank is the answer, no choice is a look-alike of another stage
  const c = Object.values(T.lcCycles).find(c => Q.q.includes(`a ${c.name.toLowerCase()}:`)), shown = Q.q.split(': ')[1].replace(' (and back to the start).', '').split(' → ');
  const gap = shown.indexOf('_____'); assert.equal(Q.ans, c.stages[gap][1]);
  Q.opts.filter(o => o !== Q.ans).forEach(o => assert.ok(!c.stages.some(s => words(s[1]).some(w => words(o).includes(w))), Q.q + ' ' + o));
  assert.ok(Q.opts.length >= 3, Q.q);
  Q = L.makeQ(3, rng, 2);                        // description → stage
  const d = Q.q.match(/"(.+)"/)[1]; assert.equal(Q.ans, Object.values(T.lcCycles).flatMap(c => c.stages).find(s => s[2] === d)[1]);
}
assert.equal(L.makeQ(3, () => 0, 0).ans, 'Butterfly');
// Fixed cases: butterfly with the caterpillar blank, mosquito with the larva blank: no other choice mentions a larva or caterpillar.
const order = Object.keys(T.lcCycles), at = k => (order.indexOf(k) + 0.5) / order.length;
for (let s = 0; s < 50; s++) {
  const r = seeded(100 + s);
  let first = [at('butterfly'), 0.3], Q = L.makeQ(3, () => first.length ? first.shift() : r(), 1);   // 4 stages: 0.3 → index 1
  assert.equal(Q.ans, 'Caterpillar (larva)'); assert.ok(Q.opts.filter(o => /larva|caterpillar/i.test(o)).length === 1, Q.opts.join('/'));
  first = [at('mosquito'), 0.3]; Q = L.makeQ(3, () => first.length ? first.shift() : r(), 1);
  assert.equal(Q.ans, 'Larva'); assert.ok(Q.opts.filter(o => /larva|caterpillar/i.test(o)).length === 1, Q.opts.join('/'));
}
// The froglet also has lungs and lives in and out of water, so the adult frog's clue must say what the froglet still has: a tail.
assert.match(T.lcCycles.frog.stages.find(s => s[0] === 'frog')[2], /no tail/i);
console.log('lifecycles checks passed');

// Printable worksheet questions (TT.qmakers): plain text, clean, safe pictures.
{
  const QM = globalThis.TT.qmakers["lifecycles"], tag = /<\/?[a-z][^>]*>/i, bad = /NaN|undefined|Infinity/;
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
    assert.ok(n >= 160, 'lifecycles level ' + lv + ': ' + n + ' printable');
  }
}
console.log('lifecycles worksheet checks passed');
