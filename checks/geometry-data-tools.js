// Checks for angles, areagrid, shapes, datagraph, ratio, probability, stats, transform.
const assert = require('assert');
['angles', 'areagrid', 'shapes', 'datagraph', 'ratio', 'probability', 'stats', 'transform'].forEach(f => require('../tools/' + f + '.js'));
const T = globalThis.TT;
const near = (a, b, msg) => assert.ok(Math.abs(a - b) < 1e-9, `${msg}: ${a} vs ${b}`);

// angles
assert.equal(T.angleType(0), 'zero'); assert.equal(T.angleType(35), 'acute'); assert.equal(T.angleType(90), 'right');
assert.equal(T.angleType(120), 'obtuse'); assert.equal(T.angleType(180), 'straight'); assert.equal(T.angleType(250), 'reflex'); assert.equal(T.angleType(360), 'full');
assert.deepEqual(T.parallelAngles(70), { corresponding: 70, alternate: 70, coInterior: 110, vertOpp: 70 });
assert.equal(T.missingAngle('line', [40, 65]), 75);
assert.equal(T.missingAngle('point', [90, 120, 100]), 50);
assert.equal(T.missingAngle('triangle', [50, 60]), 70);
assert.equal(T.missingAngle('quad', [90, 90, 100]), 80);
assert.equal(T.compassTurn('N', 'E', 'cw'), 90); assert.equal(T.compassTurn('N', 'E', 'acw'), 270);
assert.equal(T.compassTurn('N', 'N', 'cw'), 0); assert.equal(T.compassTurn('SW', 'NE', 'cw'), 180); assert.equal(T.compassTurn('W', 'NW', 'cw'), 45);

// transform
assert.deepEqual(T.reflectPoint([3, 2], 'x-axis'), [3, -2]);
assert.deepEqual(T.reflectPoint([3, 2], 'y-axis'), [-3, 2]);
assert.deepEqual(T.reflectPoint([3, 2], 'y=x'), [2, 3]);
assert.deepEqual(T.reflectPoint([3, 2], 'y=-x'), [-2, -3]);
assert.deepEqual(T.reflectPoint([3, 2], { x: 1 }), [-1, 2]);
assert.deepEqual(T.reflectPoint([3, 2], { y: -1 }), [3, -4]);
assert.deepEqual(T.rotatePoint([3, 1], [0, 0], 90), [-1, 3]);
assert.deepEqual(T.rotatePoint([3, 1], [0, 0], -90), [1, -3]);
assert.deepEqual(T.rotatePoint([3, 1], [0, 0], 180), [-3, -1]);
assert.deepEqual(T.rotatePoint([4, 2], [1, 1], 270), [2, -2]);
assert.deepEqual(T.rotatePoint([4, 2], [1, 1], 360), [4, 2]);
assert.deepEqual(T.enlargePoint([3, 2], [1, 1], 2), [5, 3]);
assert.deepEqual(T.enlargePoint([5, 3], [1, 1], 0.5), [3, 2]);
assert.deepEqual(T.enlargePoint([3, 2], [0, 0], -1), [-3, -2]);
assert.deepEqual(T.translatePoint([1, 2], [3, -4]), [4, -2]);
assert.equal(T.gradient([1, 2], [3, 6]), 2); assert.equal(T.gradient([1, 2], [1, 6]), null);
assert.equal(T.gradientText([0, 0], [2, 3]), '3/2'); assert.equal(T.gradientText([0, 0], [4, -2]), '-1/2');
assert.equal(T.gradientText([0, 1], [5, 1]), '0'); assert.equal(T.gradientText([2, 0], [2, 5]), 'undefined');
assert.equal(T.distance([1, 2], [4, 6]), 5); assert.deepEqual(T.midpoint([1, 2], [4, 6]), [2.5, 4]);
assert.deepEqual(T.vecAdd([1, 2], [3, -5]), [4, -3]); assert.deepEqual(T.vecScale(3, [1, -2]), [3, -6]); assert.equal(T.vecMag([-3, 4]), 5);

// areagrid
const L = ['0,0', '1,0', '2,0', '2,1'];
assert.equal(T.gridArea(L), 4); assert.equal(T.gridPerimeter(L), 10);
assert.equal(T.gridArea(['0,0', '0,0']), 1); assert.equal(T.gridPerimeter(['0,0', '0,1', '1,0', '1,1']), 8);
const ring = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) if (r !== 1 || c !== 1) ring.push(r + ',' + c);
assert.equal(T.gridArea(ring), 8); assert.equal(T.gridPerimeter(ring), 16);
assert.equal(T.areaOf('rectangle', { l: 7, w: 3 }), 21); assert.equal(T.areaOf('square', { s: 5 }), 25);
assert.equal(T.areaOf('triangle', { b: 6, h: 5 }), 15); assert.equal(T.areaOf('parallelogram', { b: 8, h: 3 }), 24);
assert.equal(T.areaOf('trapezium', { a: 4, b: 10, h: 5 }), 35);
near(T.areaOf('circle', { r: 7 }), 49 * Math.PI, 'circle area'); near(T.circumference(7), 14 * Math.PI, 'circumference');

// shapes
assert.deepEqual(['cube', 'cuboid', 'triangular prism', 'square pyramid', 'cylinder', 'cone', 'sphere'].map(n => { const s = T.solidInfo(n); return [s.faces, s.edges, s.vertices]; }),
  [[6, 12, 8], [6, 12, 8], [5, 9, 6], [5, 8, 5], [3, 2, 0], [2, 1, 1], [1, 0, 0]]);
for (const n of ['cube', 'cuboid', 'triangular prism', 'square pyramid']) { const s = T.solidInfo(n); assert.equal(s.faces + s.vertices - s.edges, 2, 'Euler ' + n); }
assert.equal(T.cuboidVolume(4, 3, 2), 24);
const sym = { square: 4, rectangle: 2, rhombus: 2, parallelogram: 0, trapezium: 0, kite: 1, 'equilateral triangle': 3, 'isosceles triangle': 1, 'scalene triangle': 0 };
for (const [n, k] of Object.entries(sym)) assert.equal(T.shapeProps(n).symmetry, k, n + ' symmetry');
assert.equal(T.shapeProps('trapezium').parallelPairs, 1); assert.equal(T.shapeProps('kite').parallelPairs, 0); assert.equal(T.shapeProps('rhombus').sides, 4);

// datagraph
assert.deepEqual(T.pieAngles([1, 2, 3, 6]), [30, 60, 90, 180]);
const ds = T.dataSummary([{ label: 'Apple', value: 8 }, { label: 'Pear', value: 3 }, { label: 'Kiwi', value: 8 }]);
assert.equal(ds.total, 19); assert.equal(ds.most, 'Apple'); assert.equal(ds.least, 'Pear'); assert.equal(ds.max, 8); assert.equal(ds.min, 3);

// stats
assert.deepEqual(T.parseNums('3, 4\n5  x 6,,'), [3, 4, 5, 6]);
assert.deepEqual(T.quartiles([1, 2, 3, 4, 5, 6, 7, 8]), { q1: 2.5, median: 4.5, q3: 6.5 });
assert.deepEqual(T.quartiles([7, 1, 3, 2, 6, 4, 5]), { q1: 2, median: 4, q3: 6 });
let st = T.stats([2, 4, 4, 4, 5, 5, 7, 9]);
assert.equal(st.n, 8); assert.equal(st.mean, 5); assert.equal(st.median, 4.5); assert.deepEqual(st.modes, [4]);
assert.equal(st.range, 7); assert.equal(st.q1, 4); assert.equal(st.q3, 6); assert.equal(st.iqr, 2); near(st.variance, 4, 'variance'); near(st.sd, 2, 'sd');
st = T.stats([1, 2, 3]); assert.deepEqual(st.modes, []); near(st.sd, Math.sqrt(2 / 3), 'sd 1,2,3');
assert.deepEqual(T.stemLeaf([23, 12, 15, 41]), [{ stem: 1, leaves: [2, 5] }, { stem: 2, leaves: [3] }, { stem: 3, leaves: [] }, { stem: 4, leaves: [1] }]);
const h = T.histogram([0, 5, 9, 10, 19, 20], 0, 10);
assert.deepEqual(h.map(c => [c.lo, c.hi, c.f]), [[0, 10, 3], [10, 20, 2], [20, 30, 1]]);
assert.deepEqual(T.cumFreq(h), [3, 5, 6]);

// ratio
assert.equal(T.gcd(12, 18), 6);
assert.deepEqual(T.simplifyRatio([12, 18, 30]), [2, 3, 5]); assert.deepEqual(T.simplifyRatio([1.5, 2]), [3, 4]); assert.deepEqual(T.simplifyRatio([0.2, 0.25]), [4, 5]);
assert.deepEqual(T.shareRatio(60, [2, 3, 5]), [12, 18, 30]);
assert.equal(T.ratioSpeed(150, 2.5), 60); assert.equal(T.distanceFrom(60, 1.5), 90); assert.equal(T.timeFrom(90, 60), 1.5); assert.equal(T.unitRate(12, 4), 3);

// probability
assert.equal(T.frac(6, 36), '1/6'); assert.equal(T.frac(0, 5), '0'); assert.equal(T.frac(4, 4), '1');
const d2 = T.diceSumProbs(); assert.equal(d2[7], 6); assert.equal(d2[2], 1); assert.equal(d2[12], 1);
assert.equal(Object.values(d2).reduce((a, b) => a + b, 0), 36);
const fr = r => r.map(x => x.path.join('-') + ' ' + x.num + '/' + x.den);
assert.deepEqual(fr(T.treeProbs({ red: 3, blue: 2 }, false)), ['red-red 3/10', 'red-blue 3/10', 'blue-red 3/10', 'blue-blue 1/10']);
assert.deepEqual(fr(T.treeProbs({ red: 3, blue: 2 }, true)), ['red-red 9/25', 'red-blue 6/25', 'blue-red 6/25', 'blue-blue 4/25']);
assert.deepEqual(fr(T.treeProbs({ red: 1, blue: 1 }, false)), ['red-blue 1/2', 'blue-red 1/2']);
assert.deepEqual(T.spinnerProbs([{ label: 'A', size: 1 }, { label: 'B', size: 3 }]), [0.25, 0.75]);
