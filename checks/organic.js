// Checks for the organic reaction map: node checks/organic.js
const assert = require('assert');
require('../app.js');
require('../tools/organic.js');
const O = globalThis.TT.org;
const path = (a, b) => { const r = O.route(a, b); return r && [a, ...r.map(e => e.to)].join('>'); };

// ---- Every edge joins two known groups, and every group has tests
O.E.forEach(e => assert.ok(O.G[e.from] && O.G[e.to] && e.reag && e.cond && e.type, JSON.stringify(e)));
Object.keys(O.G).forEach(k => assert.ok(O.TESTS[k] && O.TESTS[k].length, k));
assert.deepEqual(O.ROWS.flatMap(r => r[1]).sort(), Object.keys(O.G).sort());

// ---- Routes worked by hand (fewest steps)
assert.equal(path('alkene', 'ester'), 'alkene>alc1>ester');
assert.equal(path('halo', 'acid'), 'halo>alc1>acid');
assert.equal(path('alkane', 'ald'), 'alkane>halo>alc1>ald');
assert.equal(path('arene', 'amine'), 'arene>nitro>amine');
assert.equal(path('acid', 'amide'), 'acid>acyl>amide');
assert.equal(path('alc2', 'ket'), 'alc2>ket');
assert.equal(path('ald', 'amine'), 'ald>alc1>halo>amine');
assert.equal(path('ester', 'phenol'), 'ester>phenol');
assert.deepEqual(O.route('acid', 'acid'), []);

// ---- Syllabus facts on specific steps
const step = (a, b) => O.E.find(e => e.from === a && e.to === b);
assert.match(step('alc1', 'alkene').reag, /H₃PO₄/);                 // not conc. H₂SO₄ in 9476
assert.match(step('acid', 'acyl').reag, /PCl₅/);
assert.match(step('arene', 'nitro').cond, /50 °C.*30 °C/);
assert.match(step('alc1', 'ald').cond, /distil/);
assert.match(step('halo', 'nitrile').note, /one carbon/);
assert.ok(!step('alc2', 'ald') && !step('alc2', 'acid'));            // a secondary alcohol never gives an aldehyde
assert.ok(!O.E.some(e => e.reag.includes('NaBH')));                  // only LiAlH₄ or H₂/Ni in the syllabus
assert.ok(!step('acid', 'phenol') && !step('phenol', 'ester').reag.includes('carboxylic'));

// ---- No route where the syllabus has none
assert.equal(O.route('alc1', 'phenol'), null);              // not via an ester: hydrolysis gives the ethanol back
assert.equal(path('alc1', 'alc2'), 'alc1>alkene>alc2');
assert.equal(O.route('acid', 'arene'), null);
assert.equal(O.route('amine', 'alkane'), null);
// A secondary alcohol only reaches an aldehyde by losing a carbon
assert.equal(path('alc2', 'ald'), 'alc2>alkene>acid>alc1>ald');      // propene is cleaved to ethanoic acid (one carbon lost)
assert.equal(O.route('arene', 'alkene'), null);                     // C₆H₅CH₂OH and C₆H₅CH₂Cl cannot eliminate
assert.equal(path('arene', 'ald'), 'arene>acid>alc1>ald');

// ---- Tests
assert.ok(O.TESTS.ald.some(([t, r]) => /Tollens/.test(t) && /silver mirror/.test(r)));
assert.ok(O.TESTS.ket.some(([t]) => /DNPH/.test(t)));
assert.ok(O.TESTS.phenol.some(([t, r]) => /FeCl₃/.test(t) && /not in the syllabus/.test(r)));

// ---- Challenge: sound questions at every level, exactly one right button
const bad = /NaN|undefined|Infinity/;
for (const lv of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const q = O.makeQ(lv);
  assert.ok(!bad.test(q.q + q.a + q.o + q.why), JSON.stringify(q));
  assert.equal(q.o.filter(o => o === q.a).length, 1, JSON.stringify(q)); assert.equal(new Set(q.o).size, q.o.length); assert.ok(q.o.length >= 3);
}
// Answers worked out independently from the reaction table.
const nm = k => O.G[k][0];
for (let i = 0; i < 600; i++) {
  const q = O.makeQ(2), e = O.E.filter(x => q.q.includes(`is treated with ${x.reag}; conditions: ${x.cond}.`) && q.q.startsWith(nm(x.from) + ' '));
  assert.equal(new Set(e.map(x => x.to)).size, 1, q.q); assert.equal(q.a, nm(e[0].to));
  for (const o of q.o) if (o !== q.a) assert.ok(!e.some(x => nm(x.to) === o));
  const h = O.makeQ(3); let m;
  if ((m = h.q.match(/turns an? (.+) into an? (.+)\. Step 1 uses/))) {
    const f = Object.keys(O.G).find(k => nm(k).toLowerCase() === m[1]), s1 = O.E.filter(x => x.from === f && h.q.includes(`Step 1 uses ${x.reag} (${x.cond}); step 2`));
    assert.ok(s1.length && s1.some(x => nm(x.to) === h.a), h.q);
    for (const o of h.o) if (o !== h.a) assert.ok(!s1.some(x => nm(x.to) === o) || !O.E.some(x => nm(x.from) === o && nm(x.to).toLowerCase() === m[2]), h.q);
  }
  if (/Propene reacts with HBr/.test(h.q)) assert.equal(h.a, '2-bromopropane');
  if (/ethanal from propanone/.test(h.q)) assert.equal(h.a, 'Tollens’ reagent, warm');
}
console.log('organic ok');

// ---- Printable worksheet maker (TT.qmakers.organic): mostly printable, plain text, choices hold the answer, safe svg
{
  const tag = /<\/?[a-z][^>]*>/i, bad = /\bNaN\b|undefined|Infinity|\de[+-]?\d/, screen = /\b(tap|drag) (the|on|it|a|an|X)\b|\bslider|\bclick/i;
  for (const lv of [1, 2, 3]) {
    let n = 0, mc = 0, first = 0;
    for (let i = 0; i < 200; i++) {
      const r = globalThis.TT.qmakers.organic.make(lv); if (!r) continue; n++; const m = JSON.stringify(r);
      assert.ok(typeof r.q === 'string' && r.q.trim() && typeof r.a === 'string' && r.a.trim(), m);
      assert.ok(!bad.test(r.q + r.a) && !tag.test(r.q) && !tag.test(r.a) && !screen.test(r.q), m);
      if (r.choices) {
        assert.ok(r.choices.includes(r.a) && new Set(r.choices).size === r.choices.length && r.choices.every(c => typeof c === 'string' && c && !tag.test(c)), m);
        if (r.choices.length >= 3) { mc++; first += r.choices[0] === r.a; }
      }
      if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), m);
    }
    assert.ok(mc < 20 || first < 0.6 * mc, 'organic level ' + lv + ': the answer is nearly always choice A');
    assert.ok(n >= 160, 'organic level ' + lv + ': only ' + n + ' of 200 printable');
  }
}
