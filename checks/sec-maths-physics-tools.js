// Checks for the secondary maths and physics tools: node test.js
const assert = require('assert');
const T = globalThis.TT, near = (a, b, tol = 1e-6, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg || ''} expected ${b}, got ${a}`);

// Trigonometry
near(T.pythag(3, 4), 5); near(T.pythagLeg(13, 5), 12);
near(T.sineRule(10, 30, 90), 20, 1e-9, 'sine rule');
near(T.cosineRule(3, 4, 90), 5, 1e-9, 'cosine rule');
near(T.cosineAngle(5, 3, 4), 90, 1e-9);
near(T.triArea(6, 8, 30), 12, 1e-9);
near(T.trigSolve({ theta: 30, hyp: 10 }, 'opp').value, 5, 1e-9);
near(T.trigSolve({ theta: 45, adj: 7 }, 'opp').value, 7, 1e-9);
near(T.trigSolve({ theta: 60, adj: 4 }, 'hyp').value, 8, 1e-9);
near(T.trigSolve({ opp: 1, hyp: 2 }, 'theta').value, 30, 1e-9);
assert.equal(T.trigSolve({ opp: 3, adj: 4 }, 'theta').fn, 'tan');
assert.equal(T.fmtBearing(T.bearing(1, 0)), '090°'); assert.equal(T.fmtBearing(T.bearing(0, -1)), '180°');
assert.equal(T.fmtBearing(T.bearing(-1, 1)), '315°'); assert.equal(T.backBearing(300), 120);

// Calculus: numerical differentiation and integration
const cube = x => x ** 3 - 3 * x;
near(T.deriv(x => x * x, 3), 6, 1e-5); near(T.deriv(Math.sin, 0), 1, 1e-6);
near(T.integrate(x => x * x, 0, 3), 9, 1e-9, 'Simpson x²');
near(T.integrate(Math.sin, 0, Math.PI), 2, 1e-9, 'Simpson sin');
near(T.integrate(Math.exp, 0, 1), Math.E - 1, 1e-9);
near(T.integrate(x => 1 / x, 1, Math.E), 1, 1e-8);
const sp = T.stationary(cube, -3, 3);
assert.equal(sp.length, 2); near(sp[0].x, -1, 1e-4); assert.equal(sp[0].nature, 'maximum'); near(sp[1].x, 1, 1e-4); assert.equal(sp[1].nature, 'minimum');
const inf = T.stationary(x => x ** 3, -2, 2.1); assert.equal(inf.length, 1); assert.equal(inf[0].nature, 'point of inflexion');
near(T.secantGrad(x => x * x, 2, 0.001), 4.001, 1e-9);

// Kinematics and forces (g = 10)
let k = T.kin(4, 1.5, 4); near(k.v, 10); near(k.s, 28);
k = T.kin(10, -2, 8); near(k.v, 0); near(k.s, 25); near(k.tStop, 5);
near(T.suvat.v2(0, 10, 20), 20); near(T.drivingForce(1000, 2, 500), 2500);
near(T.terminalV(80, 2), 20);
let v = 0; for (let i = 0; i < 20000; i++) v = T.fallStep(v, 80, 2, 0.002); near(v, 20, 1e-3, 'reaches terminal velocity');
near(T.balanceDistance(40, 1.5, 30), 2); near(T.moment(400, 1.5), 600);

// Energy
near(T.ke(2, 10), 100); near(T.gpe(2, 5), 100); near(T.speedFromDrop(45), 30);
near(T.power(T.work(500, 10), 20), 250); near(T.efficiency(25, 100), 25);
near(T.kwh(2000, 3), 6); near(T.elecCost(1000, 8, 30, 0.3), 72, 1e-9);

// Light: Snell's law, critical angle, lens equation
near(T.snell(1, 1.5, 30), Math.asin(1 / 3) * 180 / Math.PI, 1e-9);
near(T.snell(1, 1.5, 0), 0); assert.equal(T.snell(1.5, 1, 60), null, 'total internal reflection');
near(T.criticalAngle(1.5), 41.8103, 1e-3); near(T.criticalAngle(Math.SQRT2), 45, 1e-9);
let L = T.lens(10, 30); near(L.v, 15); near(L.m, 0.5); assert.ok(L.real && L.diminished);
L = T.lens(10, 20); near(L.v, 20); near(L.m, 1); assert.ok(L.real && !L.magnified && !L.diminished);
L = T.lens(10, 15); near(L.v, 30); assert.ok(L.real && L.magnified);
L = T.lens(10, 5); near(L.v, -10); near(L.m, 2); assert.ok(!L.real && L.upright && L.magnified);
assert.equal(T.lens(10, 10).v, Infinity);
near(T.shadowSize(10, 20, 60), 30);

// Waves
near(T.waveSpeed(50, 2), 100); near(T.period(4), 0.25); near(T.echoDistance(330, 2), 330);
assert.equal(T.emBand(5e-7).name, 'Visible light'); assert.equal(T.emBand(1e-2).name, 'Microwaves'); assert.equal(T.emBand(1e-12).name, 'Gamma rays');

// Magnetism: F = BIL and its direction (x right, y up, z out of the page)
near(T.wireForce(0.5, 2, 0.1), 0.1);
assert.deepEqual(T.wireForceDir([0, 0, -1], [1, 0, 0]).map(x => x + 0), [0, -1, 0]); // current in, field right → down
assert.deepEqual(T.wireForceDir([0, 0, 1], [1, 0, 0]).map(x => x + 0), [0, 1, 0]);
const [bx] = T.magField([{ x: 0, y: 0, q: 1 }, { x: 10, y: 0, q: -1 }], 5, 0); assert.ok(bx > 0, 'field runs N to S');
assert.ok(T.clips(100, 3, 'iron') > T.clips(100, 3, 'air')); assert.equal(T.clips(50, 2, 'iron', false), 0); assert.ok(T.clips(50, 2, 'steel', false) > 0);

// Density and pressure
near(T.density(54, 20), 2.7); assert.ok(T.floats(0.92, 1)); assert.ok(!T.floats(7.9, 1)); near(T.submerged(0.5, 1), 0.5);
near(T.pressure(40, 0.005), 8000); near(T.liquidPressure(10, 1000), 1e5);
