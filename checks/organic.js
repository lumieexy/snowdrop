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
console.log('organic ok');
