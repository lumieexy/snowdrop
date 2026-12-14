// Checks for handrules (Fleming's rules, grip rule, Lenz's law): node checks/handrules.js
// Frame: x = right, y = up, z = out of the page (⊙). Expected values are worked out here independently of the tool.
const assert = require('assert');
require('../app.js');
require('../tools/handrules.js');
const T = globalThis.TT, H = T.hr;
const E = { up: [0, 1, 0], down: [0, -1, 0], left: [-1, 0, 0], right: [1, 0, 0], out: [0, 0, 1], in: [0, 0, -1] };
const D = Object.keys(E), opp = d => D.find(k => E[k].every((c, i) => c === -E[d][i]));
const x = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const det3 = ns => dt(E[ns[0]], x(E[ns[1]], E[ns[2]]));

// ---- Textbook anchors
assert.equal(H.leftHand('right', 'in'), 'down');   // N left, S right, current ⊗: field adds above the wire, pushed down
assert.equal(H.leftHand('right', 'out'), 'up');
assert.equal(H.leftHand('in', 'right'), 'up');     // field ⊗, current → : I × B = x × (−z) = +y
assert.equal(H.rightHand('up', 'right'), 'in');    // wire pushed up through a field →: induced current ⊗
assert.equal(H.rightHand('down', 'right'), 'out');
assert.equal(H.wireField('out', 'right'), 'up');   // current ⊙: anticlockwise circles
assert.equal(H.wireField('out', 'up'), 'left');

// ---- Every (field, current) and (motion, field) pair: 24 perpendicular, 12 parallel
let perp = 0;
for (const a of D) for (const b of D) {
  const par = Math.abs(dt(E[a], E[b])) === 1;
  const F = H.leftHand(a, b), I = H.rightHand(a, b);
  if (par) { assert.equal(F, null, `${a},${b}`); assert.equal(I, null); assert.equal(H.handFrame('left', a, b), null); continue; }
  perp++;
  // left-hand rule (field a, current b): F along I × B, a unit direction at right angles to both
  assert.deepEqual(E[F].map(Math.abs), x(E[b], E[a]).map(Math.abs)); assert.ok(x(E[b], E[a]).every((c, i) => c === E[F][i] || (c === 0 && E[F][i] === 0)));
  assert.equal(dt(E[F], E[a]), 0); assert.equal(dt(E[F], E[b]), 0);
  // right-hand rule (motion a, field b): induced current along v × B
  assert.ok(x(E[a], E[b]).every((c, i) => c === E[I][i] || (c === 0 && E[I][i] === 0)), `rh ${a},${b}`);
  // reversing one input reverses the result; reversing both keeps it
  assert.equal(H.leftHand(opp(a), b), opp(F)); assert.equal(H.leftHand(a, opp(b)), opp(F)); assert.equal(H.leftHand(opp(a), opp(b)), F);
  assert.equal(H.rightHand(opp(a), b), opp(I)); assert.equal(H.rightHand(a, opp(b)), opp(I)); assert.equal(H.rightHand(opp(a), opp(b)), I);
  // the missing-direction solvers used by the challenges invert the rules
  assert.equal(H.lhField(F, b), a); assert.equal(H.lhCurrent(F, a), b);
  assert.equal(H.rhMotion(I, b), a); assert.equal(H.rhField(I, a), b);
  // Lenz for a moving wire: the motor force on the induced current opposes the motion
  assert.equal(H.leftHand(b, I), opp(a));
  // hand frames [thumb, first, second]: left rule is a left-handed triple (the right-hand mesh mirrors into a left hand)
  assert.deepEqual(H.handFrame('left', a, b), [F, a, b]); assert.equal(det3(H.handFrame('left', a, b)), -1);
  assert.deepEqual(H.handFrame('right', a, b), [a, b, I]); assert.equal(det3(H.handFrame('right', a, b)), 1);
}
assert.equal(perp, 24);

// ---- Grip rule: straight wire
assert.equal(H.wireSense('out'), 'anticlockwise'); assert.equal(H.wireSense('in'), 'clockwise'); assert.equal(H.wireSense('up'), null);
const ring = ['right', 'up', 'left', 'down']; // anticlockwise order round the wire
ring.forEach((at, i) => {
  assert.equal(H.wireField('out', at), ring[(i + 1) % 4]);
  assert.equal(H.wireField('in', at), ring[(i + 3) % 4]);
});
// ---- Grip rule: solenoid (front = current on the near side of a horizontal coil)
assert.equal(H.gripSolenoid('down'), 'right'); assert.equal(H.gripSolenoid('up'), 'left');
// Same answer from the straight-wire rule: the near-side wire's field just behind it (inside the coil) points to N.
for (const f of ['up', 'down']) assert.equal(H.wireField(f, 'in'), H.gripSolenoid(f));

// ---- Lenz's law (magnet on the right of the coil)
const L = (p, m, s) => H.lenz(p, m, s);
assert.deepEqual([L('N', 'in').near, L('N', 'in').force], ['N', 'repel']);
assert.deepEqual([L('N', 'out').near, L('N', 'out').force], ['S', 'attract']);
assert.deepEqual([L('S', 'in').near, L('S', 'in').force], ['S', 'repel']);
assert.deepEqual([L('S', 'out').near, L('S', 'out').force], ['N', 'attract']);
assert.ok(L("N", "in").deflect > 0); // convention: pushing N in swings the needle right (the Lenz challenge says so)
assert.equal(L('N', 'in').deflect, L('S', 'out').deflect);    // push N = pull S
assert.equal(L('N', 'in').deflect, -L('N', 'out').deflect);   // reverse the motion
assert.equal(L('N', 'in').deflect, -L('S', 'in').deflect);    // reverse the pole
assert.ok(Math.abs(L('N', 'in', 2).deflect) > Math.abs(L('N', 'in', 1).deflect)); // faster, bigger
assert.equal(L('N', 'in', 0).deflect, 0); assert.equal(L('N', 'still').deflect, 0); assert.equal(L('N', 'still').near, null);
for (const p of ['N', 'S']) for (const m of ['in', 'out']) { // the coil current (grip rule) makes the near end the stated pole
  const r = L(p, m); assert.equal(H.gripSolenoid(r.front), r.near === 'N' ? 'right' : 'left');
}

// ---- d.c. motor, N left and S right: the ⊙ side goes up, the ⊗ side goes down
assert.deepEqual(H.motor('out'), { left: 'up', right: 'down', turn: 'clockwise' });
assert.deepEqual(H.motor('in'), { left: 'down', right: 'up', turn: 'anticlockwise' });

// ---- Hand rotation: rotTo carries one frame onto another, including 180° turns
const fr = ns => ns.map(n => E[n].slice());
for (const [a, b] of [[['right', 'up', 'out'], ['left', 'down', 'out']], [['right', 'up', 'out'], ['up', 'out', 'right']], [['down', 'right', 'in'], ['down', 'right', 'in']]]) {
  const M0 = fr(a), M1 = fr(b), r = H.rotTo(M0, M1);
  M0.forEach((v, i) => H.rod(v, r.k, r.th).forEach((c, j) => assert.ok(Math.abs(c - M1[i][j]) < 1e-9, `rotTo ${a} → ${b}`)));
}

// ---- Every picture builds without NaN / undefined
const bad = s => /NaN|undefined|Infinity/.test(s);
for (const a of D) for (const b of D) {
  const F = H.leftHand(a, b), I = H.rightHand(a, b), axis = I || 'right';
  assert.ok(!bad(H.svg.flemSetup('L', a, b, b, F)), `L ${a} ${b}`);
  assert.ok(!bad(H.svg.flemSetup('R', b, axis, I, a)), `R ${a} ${b}`);
  if (F) assert.ok(!bad(H.svg.flemHand(fr(H.handFrame('left', a, b)), 'L', [F, a, b])));
  if (I) assert.ok(!bad(H.svg.flemHand(fr(H.handFrame('right', a, b)), 'R', [a, b, I])));
}
for (const c of ['out', 'in']) assert.ok(!bad(H.svg.gripWire(c)));
for (const f of ['up', 'down']) assert.ok(!bad(H.svg.solenoid(f)));
for (const u of ['up', 'down', 'left', 'right']) assert.ok(!bad(H.svg.gripHand(fr([u, 'out', D.find(d => x(E[u], E.out).every((c, i) => c === E[d][i] || (c === 0 && E[d][i] === 0)))]), 'wire')));
assert.ok(!bad(H.svg.motorSvg('out', .7)) && !bad(H.svg.lenzSvg('N', 150, L('N', 'in'), 'in', 20)) && !bad(H.svg.lenzSvg('S', 236, null, 'still', 0)));

assert.equal(T.tools.handrules.subject, 'Physics'); assert.equal(typeof T.tools.handrules.mount, 'function');
console.log('handrules ok');
