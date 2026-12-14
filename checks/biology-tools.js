// Checks for body, plants, microscope and quadrat.
const assert = require('assert'), path = require('path');
require(path.join(__dirname, '..', 'app.js'));
['body', 'plants', 'microscope', 'quadrat'].forEach(f => require(path.join(__dirname, '..', 'tools', f + '.js')));
const T = globalThis.TT;

// Body: organ lookup and label checking (synonyms, case, spaces, "the", plurals).
assert.equal(T.byOrgan('lv').name, 'Left ventricle'); assert.match(T.byOrgan('lv').fn, /thickest/);
assert.equal(T.byOrgan('nope'), null);
assert.ok(T.byCheck('oesophagus', 'Gullet')); assert.ok(T.byCheck('oesophagus', ' the oesophagus ')); assert.ok(T.byCheck('oesophagus', 'esophagus'));
assert.ok(T.byCheck('trachea', 'windpipe')); assert.ok(T.byCheck('alveoli', 'air sacs')); assert.ok(T.byCheck('alveoli', 'Alveolus'));
assert.ok(T.byCheck('gallbladder', 'gall-bladder')); assert.ok(T.byCheck('lungs', 'LUNG')); assert.ok(T.byCheck('smallint', 'small intestine'));
assert.ok(!T.byCheck('lungs', 'liver')); assert.ok(!T.byCheck('ra', 'left atrium')); assert.ok(!T.byCheck('aorta', '')); assert.ok(!T.byCheck('nope', 'aorta'));
assert.ok(!T.byCheck('pulmart', 'pulmonary vein')); assert.ok(!T.byCheck('largeint', 'small intestine'));
for (const [id, o] of Object.entries(T.BY_ORGANS)) { assert.ok(o[0] && o[1].length > 20, id); assert.ok(T.byCheck(id, o[0]), id + ' accepts its own name'); }

// Plants: rate is in 0–100, monotonic in each factor (up with light, wind, temperature; down with humidity).
const base = { light: 50, wind: 30, humidity: 50, temp: 25 };
assert.equal(T.plRate({ light: 100, wind: 100, humidity: 0, temp: 40 }), 100);
assert.ok(T.plRate({ light: 0, wind: 0, humidity: 100, temp: 10 }) > 0);
for (const k of ['light', 'wind', 'humidity', 'temp']) {
  const [a, b] = k === 'temp' ? [10, 40] : [0, 100];
  let prev = null;
  for (let v = a; v <= b; v += 5) {
    const r = T.plRate({ ...base, [k]: v }); assert.ok(r > 0 && r <= 100, k + v);
    if (prev != null) assert.ok(k === 'humidity' ? r < prev : r > prev, `${k} not monotonic at ${v}`);
    prev = r;
  }
}
assert.equal(T.plRate({ ...base, light: 150 }), T.plRate({ ...base, light: 100 })); // inputs are clamped

// Microscope: total magnification, unit conversion, magnification formula and its rearrangements.
assert.equal(T.miTotal(10, 40), 400); assert.equal(T.miTotal(10, 4), 40);
assert.equal(T.miConvert(0.25, 'mm', 'µm'), 250); assert.equal(T.miConvert(60, 'µm', 'mm'), 0.06); assert.equal(T.miConvert(3, 'cm', 'mm'), 30);
assert.equal(T.miConvert(1, 'µm', 'nm'), 1000); assert.equal(T.miConvert(0.3, 'mm', 'um'), 300);
assert.throws(() => T.miToUm(1, 'km'));
assert.equal(T.miMag(18, 'mm', 60, 'µm'), 300); assert.equal(T.miMag(3, 'cm', 0.1, 'mm'), 300);
assert.equal(T.miActual(18, 'mm', 300), 60); assert.equal(T.miActual(18, 'mm', 300, 'mm'), 0.06);
assert.equal(T.miImage(60, 'µm', 300), 18); assert.equal(T.miImage(25, 'µm', 400, 'µm'), 10000);
assert.equal(T.miFov(4), 4500); assert.equal(T.miFov(40), 450);

// Quadrat: seeded field, half-open counting rule, mean and estimate.
const f1 = T.qdField(42, 300, 25, 15), f2 = T.qdField(42, 300, 25, 15);
assert.deepEqual(f1, f2); assert.notDeepEqual(f1, T.qdField(43, 300, 25, 15));
assert.equal(f1.length, 300); assert.ok(f1.every(p => p.x >= 0 && p.x < 25 && p.y >= 0 && p.y < 15));
const fp = T.qdField(7, 400, 25, 15, true); assert.equal(fp.length, 400); assert.ok(fp.every(p => p.x >= 0 && p.x < 25 && p.y >= 0 && p.y < 15));
const pts = [{ x: 0, y: 0 }, { x: 0.5, y: 0.5 }, { x: 1, y: 0.5 }, { x: 0.5, y: 1 }, { x: 1.5, y: 1.5 }];
assert.equal(T.qdCount(pts, 0, 0, 1), 2); // top-left edge counts, bottom and right edges do not
assert.equal(T.qdCount(pts, 0, 0, 2), 5);
assert.equal(T.qdCount(f1, 0, 0, 25), 300); // a quadrat as big as the field finds every plant
assert.equal(T.qdMean([3, 5, 2, 4, 6]), 4); assert.equal(T.qdMean([]), null);
assert.equal(T.qdEstimate([3, 5, 2, 4, 6], 200, 1), 800); assert.equal(T.qdEstimate([2, 4], 375, 4), 281.25);
assert.equal(T.qdEstimate([], 200, 1), null);
// More quadrats help: averaged over 40 fields, 30 quadrats miss the true count by less than 3 quadrats do.
const err = k => { let tot = 0; for (let sd = 1; sd <= 40; sd++) { const f = T.qdField(sd, 450, 25, 15), R = T.qdRng(sd + 99), c = []; for (let i = 0; i < k; i++) c.push(T.qdCount(f, R() * 23, R() * 13, 2)); tot += Math.abs(T.qdEstimate(c, 375, 4) - 450); } return tot / 40; };
assert.ok(err(30) < err(3));
console.log('biology tools checks passed');
