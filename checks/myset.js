// Checks the pure parts of "My questions".
const assert = require('assert');
require('../worksheet.js'); require('../myset.js');
const T = globalThis.TT, M = T.myset;

for (const id of Object.keys(T.qmakers)) for (const lv of [1, 2, 3]) { const q = M.draw(id, lv); assert.ok(q && q.q.trim() && q.a.trim() && q.lv === lv, `${id} level ${lv} gives no question`); }
const set = [M.draw('grammar', 1), M.draw('grammar', 2)]; assert.notEqual(M.draw('grammar', 2, set).q, set[1].q);
const up = M.harder('grammar', set, 0); assert.equal(up[0].lv, 2); assert.equal(up[1], set[1]); assert.equal(M.harder('grammar', [{ ...set[0], lv: 3 }], 0)[0].lv, 3);
const u = M.usable([{ q: 'a', a: '', ch: [] }, { q: 'a', a: 'x ', ch: ['x', ' y', ''] }, { q: 'b', a: 'z', ch: ['x', 'y'] }]);
assert.equal(u.length, 2); assert.deepEqual(u[0].choices, ['x', 'y']); assert.equal(u[1].choices, null); // choices without the answer are dropped
const get = T.store.get; // a damaged or hostile saved set must not break the page
for (const bad of ['x', null, {}, [null, 5, { q: 1, ch: 'no', svg: '<img src=x onerror=alert(1)>' }]]) { T.store.get = () => bad; const s = M.load('x'); assert.ok(Array.isArray(s) && s.every(x => typeof x.q === 'string' && !/onerror/.test(x.svg))); }
T.store.get = get;
console.log('my questions ok');
