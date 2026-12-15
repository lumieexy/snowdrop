// Checks for the shared motion helper (motion.js): node checks/motion-core.js
const assert = require('assert');
require('../motion.js');
const { tween, match } = globalThis.TT.motionCore;
assert.equal(tween('10', '20', 'x')(0.5), '15');
assert.equal(tween('10', '20.50', 'x')(1), '20.50'); // ends on the tool's own text
assert.equal(tween('M0 0L10 10', 'M0 0L20 30', 'd')(0.5), 'M0 0L15 20');
assert.equal(tween('M0 0L1 1', 'M0 0Q1 1 2 2', 'd'), null);
assert.equal(tween('5', '5', 'x'), null);
assert.equal(tween('M0 0A5 5 0 0 1 9 9', 'M0 0A5 5 0 1 1 5 5', 'd'), null); // flag changes: no blending
assert.equal(tween('M0 0A5 5 0 0 1 9 9', 'M0 0A5 5 0 0 1 5 5', 'd')(0.5), 'M0 0A5 5 0 0 1 7 7');
assert.equal(tween('rotate(350)', 'rotate(10)', 'transform')(0.5), 'rotate(0)');
assert.equal(tween('rotate(10)', 'rotate(350)', 'transform')(0), 'rotate(370)');
assert.equal(tween('rotate(0 5 5)', 'rotate(90 5 5)', 'transform')(0.5), 'rotate(45 5 5)');
const E = (nodeName, k, id, fill = null) => ({ nodeName, id, children: [], getAttribute: a => a === 'data-k' ? k : a === 'fill' ? fill : null });
const run = (o, n) => { const p = [], f = []; match(o, n, p, f); return [p.map(([a, b]) => a.id + b.id).join(' '), f.map(x => x.id).join('')]; };
assert.deepEqual(run([E('rect', '3', 'a'), E('rect', '7', 'b')], [E('rect', '7', 'c'), E('rect', '3', 'd')]), ['bc ad', '']); // a swap
assert.deepEqual(run([E('rect', null, 'a'), E('text', null, 'b')], [E('rect', null, 'c'), E('circle', null, 'd'), E('text', null, 'e')]), ['ac be', 'd']);
assert.deepEqual(run([E('circle', null, 'a', 'none')], [E('circle', null, 'b', 'green'), E('circle', null, 'c', 'green')]), ['', 'bc']); // added shapes: no blending unlike ones
console.log('motion ok');
