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

// ---- Challenges at each level: every answer is one of the offered options, no broken text
for (const lv of [1, 2, 3]) for (const m of ['L', 'R', 'G', 'Z']) for (let i = 0; i < 300; i++) {
  const c = H.makeQ(m, lv), vals = c.opts.map(o => o[0]);
  assert.ok(vals.includes(c.ans), `${m}${lv} answer ${c.ans} not offered: ${c.q}`);
  assert.equal(new Set(vals).size, vals.length, `${m}${lv} duplicate options`);
  assert.ok(!/NaN|undefined|null|Infinity/.test(c.q + c.why + c.ans + JSON.stringify(c.opts)), `${m}${lv} ${c.q}`);
  assert.equal(typeof c.show, 'function');
}
// Hard answers worked out here from the question text with this file's own vectors
const LABTXT = { 'up ↑': 'up', 'down ↓': 'down', 'left ←': 'left', 'right →': 'right', 'out of the page ⊙': 'out', 'into the page ⊗': 'in' };
const cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dn = v => D.find(k => E[k].every((c, i) => c === v[i] + 0));
const neg = v => v.map(c => -c);
const seen = { beam: 0, gen: 0, page: 0 };
for (let i = 0; i < 600; i++) {
  let c = H.makeQ('L', 3), m;
  if ((m = c.q.match(/electrons travels (.+?) through a magnetic field pointing (.+?)\. /))) { seen.beam++; assert.equal(c.ans, dn(cr(neg(E[LABTXT[m[1]]]), E[LABTXT[m[2]]])), c.q); } // F = qv × B with q < 0
  c = H.makeQ('R', 3);
  if ((m = c.q.match(/is moving (.+?)\. Which way/))) { seen.gen++; assert.equal(c.ans, dn(cr(E[LABTXT[m[1]]], E.right)), c.q); }
  c = H.makeQ('G', 3);
  if ((m = c.q.match(/current (.+?)\. Which way does the magnetic field point at a spot just (above|below|to the left of|to the right of) the wire/))) {
    seen.page++; const r = { above: 'up', below: 'down', 'to the left of': 'left', 'to the right of': 'right' }[m[2]];
    assert.equal(c.ans, dn(cr(E[LABTXT[m[1]]], E[r])), c.q);
  }
}
assert.ok(seen.beam && seen.gen && seen.page, JSON.stringify(seen));
// Fixed hard cases by hand: electron → in a field ⊗ is pushed down; generator side moving up in field → gives current ⊗; motor with ⊙ on the left turns clockwise
assert.equal(dn(cr(neg(E.right), E.in)), 'down'); assert.equal(H.rightHand('up', 'right'), 'in'); assert.equal(H.motor('out').turn, 'clockwise'); assert.equal(H.wireField('up', 'right'), 'in');
// Open circuit: never a force; magnet falling through: the swing reverses on the way out
for (let i = 0; i < 300; i++) { const c = H.makeQ('Z', 3); if (/switch/.test(c.q)) assert.equal(c.ans, 'neither'); const f = c.q.match(/enters the coil the galvanometer swings (left|right)/); if (f) assert.equal(c.ans, f[1] === 'left' ? 'right' : 'left'); }

assert.equal(T.tools.handrules.subject, 'Physics'); assert.equal(typeof T.tools.handrules.mount, 'function');
console.log('handrules ok');

// ---- Printable worksheet maker (TT.qmakers.handrules): mostly printable, plain text, choices hold the answer, safe svg
{
  const tag = /<\/?[a-z][^>]*>/i, bad = /\bNaN\b|undefined|Infinity|\de[+-]?\d/, screen = /\b(tap|drag) (the|on|it|a|an|X)\b|\bslider|\bclick/i;
  for (const lv of [1, 2, 3]) {
    let n = 0, mc = 0, first = 0;
    for (let i = 0; i < 200; i++) {
      const r = globalThis.TT.qmakers.handrules.make(lv); if (!r) continue; n++; const m = JSON.stringify(r);
      assert.ok(typeof r.q === 'string' && r.q.trim() && typeof r.a === 'string' && r.a.trim(), m);
      assert.ok(!bad.test(r.q + r.a) && !tag.test(r.q) && !tag.test(r.a) && !screen.test(r.q), m);
      if (r.choices) {
        assert.ok(r.choices.includes(r.a) && new Set(r.choices).size === r.choices.length && r.choices.every(c => typeof c === 'string' && c && !tag.test(c)), m);
        if (r.choices.length >= 3) { mc++; first += r.choices[0] === r.a; }
      }
      if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), m);
    }
    assert.ok(mc < 20 || first < 0.6 * mc, 'handrules level ' + lv + ': the answer is nearly always choice A');
    assert.ok(n >= 160, 'handrules level ' + lv + ': only ' + n + ' of 200 printable');
  }
}
