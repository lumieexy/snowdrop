// node checks/jc5.js [out.html]: checks the five JC tools, with answers worked out a second way (listing, stepping through time, solving again).
const a = require('assert');
const ctx = {}; new Function('globalThis', require('fs').readFileSync(require('path').join(__dirname, '..', 'tools', 'jc-kit.js'), 'utf8'))(ctx);
const E = ctx.TT.jcKit, { bank, make } = E;
const N = s => +String(s).replace(/ (?=\d{3}(\D|$))/g, '').match(/[\d.]+/)[0], close = (x, y, tol, m) => a(Math.abs(x - y) <= tol, `${m}: ${x} against ${y}`), S = v => v.reduce((x, y) => x + y, 0), R = d => d * Math.PI / 180;
const cnt = (n, r, ordered) => { let c = 0; const go = (from, used, k) => { if (k === r) return c++; for (let i = ordered ? 0 : from; i < n; i++) if (!used.includes(i)) go(i + 1, [...used, i], k + 1); }; go(0, [], 0); return c; }, memo = {}, count = (...x) => memo[x] ??= cnt(...x);
const lines = (n, ok) => { let c = 0; const go = l => { if (l.length === n) { if (ok(l)) c++; return; } for (let i = 0; i < n; i++) if (!l.includes(i)) go([...l, i]); }; go([]); return c; }, lm = {}, listed = (k, n, ok) => lm[k] ??= lines(n, ok);
// Small time steps, no formula for the landing time.
const fly = (u, th, h = 0) => { let x = 0, y = h, vy = u * Math.sin(R(th)), top = h, t = 0; const vx = u * Math.cos(R(th)), dt = 2e-4; do { vy -= 9.81 * dt / 2; y += vy * dt; vy -= 9.81 * dt / 2; x += vx * dt; t += dt; top = Math.max(top, y); } while (y > 0); return { x, t, top }; }, fm = {}, flew = (...k) => fm[k] ??= fly(...k);
const W = { two: 2, three: 3, Two: 2, Three: 3 };
const rules = {
  line: [/^(\d) different books/, (m, r) => a.equal(r, listed('l' + m[1], +m[1], () => true))],
  prize: [/^(\w+) different prizes go to \w+ of (\d+)/, (m, r) => a.equal(r, count(+m[2], W[m[1]], true))],
  team: [/^A team of (\w+) is chosen from (\d+)/, (m, r) => a.equal(r, count(+m[2], W[m[1]], false))],
  block: [/^(\d) different people.*\. (\w+) of them must/, (m, r) => { const k = W[m[2]]; a.equal(r, listed('b' + m[1] + k, +m[1], l => { const p = l.map((v, i) => v < k ? i : -1).filter(i => i >= 0); return p.at(-1) - p[0] === k - 1; })); }],
  gap: [/^(\d) boys and (\d) girls stand/, (m, r) => a.equal(r, listed('g' + m[1] + m[2], +m[1] + +m[2], l => l.every((v, i) => !i || v >= +m[2] || l[i - 1] >= +m[2])))],
  comm: [/from (\d) boys and (\d) girls/, (m, r) => a.equal(r, S([1, 2, 3, 4].map(k => count(+m[2], k, false) * count(+m[1], 4 - k, false))))],
  split: [/launched at (\d+) m s⁻¹ at (\d+)° above the horizontal\. Find the (\w+) part/, (m, r) => close(r, m[1] * (m[3] === 'vertical' ? Math.cos(R(90 - m[2])) : Math.sin(R(90 - m[2]))), .051, m[0])],
  fall: [/edge ([\d.]+) m above.*How long/, (m, r) => close(r, flew(5, 0, +m[1]).t, .0055, m[0])],
  land: [/ledge ([\d.]+) m high.*velocity of (\d+)/, (m, r) => close(r, flew(+m[2], 0, +m[1]).x, .055, m[0])],
  range: [/ground at (\d+) m s⁻¹ at (\d+)°\. Find its range/, (m, r) => close(r, flew(+m[1], +m[2]).x, .07, m[0])],
  top: [/ground at (\d+) m s⁻¹ at (\d+)°\. Find its greatest/, (m, r) => close(r, flew(+m[1], +m[2]).top, .07, m[0])],
  node: [/^A string (\d+) cm long vibrates with (\d)/, (m, r) => a.equal(m[2] * r / 2, +m[1])],
  slit: [/wavelength (\d+) nm.*slits ([\d.]+) mm.*is ([\d.]+) m away/, (m, r) => close(r * m[2] / m[3] * 1000, +m[1], 5, m[0])],
  order: [/wavelength (\d+) nm.*with (\d+) lines.*highest order/, (m, r) => a(r * m[1] * m[2] <= 1e6 && (r + 1) * m[1] * m[2] > 1e6, m[0])],
  angle: [/wavelength (\d+) nm.*with (\d+) lines.*first-order/, (m, r) => close(Math.sin(R(r)), m[1] * m[2] / 1e6, .002, m[0])],
  freq: [/^A population of (\d+) diploid animals has (\d+)/, (m, r) => close(r * 2 * m[1], +m[2], .06, m[0])],
  copy: [/^A tube starts with (\d) .*after (\d+) cycles/, (m, r) => { let x = +m[1]; for (let i = 0; i < m[2]; i++) x += x; a.equal(r, x); }],
  cut: [/cuts a (circular|linear).*at (\d) sites/, (m, r) => a.equal(r, E.cut(Array.from({ length: +m[2] }, (_, i) => 1000 + i * 1300), m[1] === 'circular').length)]
};
let n = 0; const seen = {};
for (const [tool, lv] of Object.entries(bank)) {
  a.deepStrictEqual(Object.keys(lv), ['easy', 'medium', 'hard']);
  for (const s of Object.values(lv).flat()) if (Array.isArray(s)) { a(s[0].includes('{}') && new Set(s[1]).size === s[1].length); a.equal(new Set(s[2].map(i => i[0])).size, s[2].length); s[2].forEach(i => { a(i.length === 3 && s[1][i[1]] && i[2], i[0]); n++; }); }
  for (let l = 1; l <= 3; l++) for (let k = 0; k < 2500; k++) {
    const r = make(tool, l), v = r.opts[r.ans];
    a(v && r.opts.length >= 2 && new Set(r.opts).size === r.opts.length && !/NaN|undefined|Infinity|\{\}/.test(r.q + r.opts + r.why), JSON.stringify(r));
    for (const [k2, [re, f]] of Object.entries(rules)) { const m = re.exec(r.q); if (m) { f(m, N(v)); seen[k2] = 1; a.equal(r.opts.length, 4, r.q); } }
  }
}
a.deepStrictEqual(Object.keys(seen).sort(), Object.keys(rules).sort());
// Arrangements: listing every line gives the same count as the steps.
for (const x of E.RULES) { a.equal(E.arrangements(x).filter(x.ok).length, x.ans, x.id); a(x.steps.some(s => s.endsWith(`= ${x.ans}`)), x.id); }
for (let i = 1; i <= 5; i++) for (let r = 1; r <= i; r++) { const t = E.table(i, r); a.equal(t.length, count(i, r, false)); a.equal(S(t.map(x => x.orders.length)), count(i, r, true)); }
for (let b = 0; b <= 8; b++) for (let g = 0; g <= 6; g++) for (let r = 0; r <= 5; r++) for (let m = 0; m <= r; m++) { const c = E.committee(b, g, r, m); a.equal(S(c.cases.map(x => x.ways)), c.total); a.equal(c.wanted + c.unwanted, c.total); }
// Projectiles, against small time steps.
for (const [u, th, h] of [[20, 30, 0], [3, 0, 1.25], [25, 60, 10], [40, 80, 0], [5, 10, 30]]) { const F = E.flight(u, th, h), z = flew(u, th, h); close(F.R, z.x, .02, 'range'); close(F.T, z.t, .002, 'time'); close(F.top, z.top, .01, 'top'); close(F.vEnd ** 2, u * u + 2 * 9.81 * h, 1e-6, 'energy'); }
close(E.flight(20, 30).R, 35.3, .05, 'lesson range'); close(E.flight(3, 0, 1.25).R, 1.5, .05, 'lesson'); for (const d of [10, 25, 40]) close(E.flight(30, d).R, E.flight(30, 90 - d).R, 1e-9, 'pair');
// Superposition, against the lesson and the shape of the waves.
const g = E.grating(589, 300); a.equal(g.max, 5); close(g.angles[1], 10.2, .05, 'lesson grating');
for (const p of [-120, -60, 0, 37, 120]) { const r = E.paths(p); let best = 0; for (let t = 0; t < 1; t += .001) best = Math.max(best, Math.abs(Math.sin(2 * Math.PI * (t - r.n1)) + Math.sin(2 * Math.PI * (t - r.n2)))); close(best, r.amp, .01, 'amp'); }
a.equal(E.paths(0).diff, 0); a(/Loud/.test(E.soundSay(0)));
{ const say = new Set(Array.from({ length: 241 }, (_, i) => E.soundSay(i - 120).split('.')[0])); a.deepStrictEqual([...say].sort(), ['In between', 'Loud', 'Very quiet']); }
// Selection
{ let r = 4, l = [4]; for (let i = 0; i < 12; i++) { const x = E.round(r, true); a.equal(x.killed + x.left + r, 40); a(x.next >= r); r = x.next; l.push(r); } a.equal(r, 40, l); a.equal(E.round(0, true).next, 0); a.equal(E.round(7, false).next, 7); console.log('bacteria', l.join(' ')); }
{ const on = E.sickle(.05, true, 400).at(-1), off = E.sickle(.2, false, 400).at(-1); close(on, .15 / (.15 + .9), .001, 'balance'); a(off < .01); console.log('HbS', E.sickle(.05, true).at(-1).toFixed(3), E.sickle(.2, true).at(-1).toFixed(3), E.sickle(.2, false).at(-1).toFixed(3)); }
E.CASES.forEach(c => a.equal(c.steps.length, E.CHAIN.length));
// Gels: every choice of cuts adds up, bands can be told apart, matches are true.
for (let i = 0; i < 8; i++) { const s = E.SITES.filter((_, j) => i >> j & 1); for (const c of [false, true]) { const f = E.cut(s, c); a.equal(S(f), 10000); a(f.every(x => x > 0)); a.equal(f.length, s.length ? s.length + !c : 1); const o = [...f].sort((x, y) => x - y); o.forEach((x, j) => a(!j || x / o[j - 1] > 1.09, `bands ${o}`)); } }
for (const q of E.MATCH) { const hit = q.people.map(p => q.sample.every(b => p[1].includes(b)) && p[1].length === q.sample.length); a.equal(hit.indexOf(true), q.ans); a(hit.filter(Boolean).length <= 1); console.log('shared', q.people.map(p => p[1].filter(b => q.sample.includes(b)).length).join(',')); }
a.equal(E.copies(30), 1073741824);
// Pictures
const P = { ...Object.fromEntries(E.RULES.map(r => ['a-' + r.id, E.arrange(r.id)])), l1: E.launch(20, 30, 0, .5), l2: E.launch(25, 60, 10, 3), l3: E.launch(40, 80, 0, 0), l4: E.launch(12, 0, 20, 9), l5: E.launch(5, 45, 0, .36), d1: E.dropThrow(12, 20, 1.2), d2: E.dropThrow(2, 20, 2), t1: E.twoAngles(25, 30), t2: E.twoAngles(25, 45), t3: E.twoAngles(25, 10), s1: E.stationary(1, 0), s2: E.stationary(3, .1), s3: E.stationary(5, .25), w1: E.twoSources(0, .3), w2: E.twoSources(66, .3), w3: E.twoSources(-120, 0), f1: E.fringes(650, .5, 2), f2: E.fringes(450, 1, 1), f3: E.fringes(532, .25, 3), g1: E.gratingPic(532, 300), g2: E.gratingPic(650, 600), g3: E.gratingPic(450, 250), r1: E.resolve(.5), r2: E.resolve(1), r3: E.resolve(2), b0: E.bacteria(4, true, 0), b1: E.bacteria(4, true, 1), b2: E.bacteria(4, true, 2), q1: E.sicklePic(.05, true), q2: E.sicklePic(.2, false), q3: E.sicklePic(.2, true, 0), p0: E.pcr(0, 0), p1: E.pcr(0, 1), p2: E.pcr(1, .3), p3: E.pcr(1, 1), p4: E.pcr(2, .5), p5: E.pcr(2, 1), e1: E.gel([['linear', E.cut(E.SITES, false)], ['circular', E.cut(E.SITES, true)]]), e2: E.gel([['sample', E.MATCH[0].sample], ...E.MATCH[0].people], .4), e3: E.gel([['sample', E.MATCH[2].sample], ...E.MATCH[2].people]) };
for (const [k, s] of Object.entries(P)) { const ids = [...s.matchAll(/ id="([^"]+)"/g)].map(m => m[1]); a(new Set(ids).size === ids.length && !/NaN|undefined|Infinity/.test(s), k); }
if (process.argv[2]) require('fs').writeFileSync(process.argv[2], '<body style="margin:0;display:flex;flex-wrap:wrap">' + Object.entries(P).map(([k, s]) => `<div style="width:390px;margin:4px;font:12px sans-serif">${k}${s}</div>`).join(''));
console.log('all right', n, 'fixed questions,', Object.keys(rules).length, 'kinds of sum,', Object.keys(P).length, 'pictures');
