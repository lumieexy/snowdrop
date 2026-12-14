// Checks for the food web challenge (Easy / Medium / Hard): node checks/foodweb.js
const assert = require('assert');
require('../app.js');
require('../tools/foodweb.js');
const T = globalThis.TT, F = T.fw;
const seeded = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; // mulberry32

for (const h in T.fwHabitats) for (const lv of [1, 2, 3]) {
  const rng = seeded(lv * 13 + h.length);
  for (let i = 0; i < 300; i++) {
    const Q = F.makeQ(lv, h, rng);
    assert.doesNotMatch(JSON.stringify(Q), /NaN|undefined|Infinity/, JSON.stringify(Q));
    assert.equal(new Set(Q.opts).size, Q.opts.length, Q.q);
    assert.ok(Q.opts.length >= (lv === 2 ? 2 : 3), Q.q);
    assert.equal(Q.opts.filter(o => F.ok(Q, o)).length, 1, Q.q);
  }
}

// Food chains, counted by hand from the garden web.
assert.deepEqual(T.fwChains('garden', 'grasshopper'), [['grass', 'grasshopper']]);
assert.equal(T.fwChains('garden', 'spider').length, 2);          // grass→grasshopper→spider, hibiscus→caterpillar→spider
assert.equal(T.fwChains('garden', 'lizard').length, 4);          // 2 direct + 2 through the spider
assert.equal(T.fwChains('garden', 'mynah').length, 6);           // grasshopper, caterpillar, snail ×2, spider ×2
assert.equal(T.fwChains('garden', 'snake').length, 10);          // lizard 4 + mynah 6
const rng = seeded(7);
for (let i = 0; i < 100; i++) {
  let Q = F.makeQ(3, 'garden', rng, 2), who = Q.q.match(/end with the (.+)\?/)[1];
  assert.equal(+Q.ans, { grasshopper: 1, caterpillar: 1, snail: 2, spider: 2, 'changeable lizard': 4, 'mynah bird': 6, snake: 10 }[who] ?? +Q.ans, Q.q);
  Q = F.makeQ(3, 'garden', rng, 0);                              // role = position in the written chain
  const ch = Q.q.match(/chain (.+), what is the (.+)\?/), names = ch[1].split(' → ').map(s => s.toLowerCase());
  assert.equal(Q.ans, ['producer', 'primary consumer', 'secondary consumer', 'tertiary consumer'][names.indexOf(ch[2])], Q.q);
  Q = F.makeQ(3, 'pond', rng, 1);                                // energy: ×10 or ÷10 per step
  const steps = Q.q.match(/chain (.+?), /)[1].split(' → ').length - 1, [a] = Q.q.match(/[\d.]+ kJ/).map(parseFloat);
  assert.equal(parseFloat(Q.ans), /how much energy reaches/.test(Q.q) ? +(a / 10 ** steps).toFixed(3) : a * 10 ** steps, Q.q);
}
// Knock-on effect: no spiders → more grasshoppers and caterpillars → less grass and hibiscus.
const seen = new Set();
const id = n => T.fwHabitats.garden.orgs.find(o => o[1].toLowerCase() === n)[0];
for (let i = 0; i < 300; i++) {
  const Q = F.makeQ(3, 'garden', rng, 3), [g, t] = Q.q.match(/every (.+) is removed.* the (.+) population/).slice(1), direct = T.fwEats('garden', id(g), id(t));
  assert.equal(Q.ans, direct ? 'increase' : 'decrease', Q.q);   // direct prey rise; two links away (via a prey that rose) fall
  seen.add(g + '>' + t + '>' + Q.ans);
}
assert.ok(seen.has('spider>grass>decrease') || seen.has('spider>hibiscus plant>decrease'), [...seen].join(' '));
assert.ok(!seen.has('spider>grasshopper>decrease'));
assert.ok([...seen].some(s => s.endsWith('increase')));
console.log('foodweb checks passed');

// Printable worksheet questions (TT.qmakers): plain text, clean, safe pictures.
{
  const QM = globalThis.TT.qmakers["foodweb"], tag = /<\/?[a-z][^>]*>/i, bad = /NaN|undefined|Infinity/;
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
    assert.ok(n >= 160, 'foodweb level ' + lv + ': ' + n + ' printable');
  }
}
console.log('foodweb worksheet checks passed');
