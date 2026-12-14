// Checks for graph transformations: node checks/graphtransform.js
const assert = require('assert');
require('../app.js');
require('../tools/graphtransform.js');
const G = globalThis.TT.gt;
const near = (a, b, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol, `${a} is not ${b} (±${tol})`);
const B = k => G.BASE.find(b => b.k === k);

// ---- The point map agrees with the formula: if (x₀, y₀) is on f, its image is on g = af(bx + c) + d
for (let i = 0; i < 400; i++) {
  const T = { a: [-3, -2, -1, -0.5, 0.5, 1, 2, 3][i % 8], b: [-3, -1, -0.5, 0.5, 1, 2, 3][i % 7], c: (i % 11) - 5, d: (i % 9) - 4 };
  G.BASE.forEach(b => b.pts.forEach(p => { const q = G.mapPoint(p, T); near(G.apply(b.f, T)(q[0]), q[1], 1e-9); }));
}
assert.deepEqual(G.mapPoint([0, 0], { a: 2, b: 1, c: 3, d: 1 }), [-3, 1]);          // y = 2f(x + 3) + 1: vertex (0,0) → (−3, 1)
assert.deepEqual(G.mapPoint([4, 2], { a: -1, b: 2, c: 0, d: 0 }), [2, -2]);
assert.deepEqual(G.mapPoint([1, 5], { a: 1, b: -1, c: 0, d: 0 }), [-1, 5]);         // reflect in y-axis
assert.equal(G.mapPoint([1, 1], { a: 1, b: 0, c: 0, d: 0 }), null);                 // b = 0 is not allowed
assert.equal(G.words({ a: 1, b: 0, c: 0, d: 0 }), null);

// ---- Words: the order is translate x, scale x (reflect first), scale y (reflect first), translate y
let w = G.words({ a: 2, b: 3, c: 1, d: -4 });
assert.equal(w.length, 4);
assert.match(w[0], /Translate 1 unit in the negative x-direction/);
assert.match(w[1], /parallel to the x-axis by factor 1\/3/);
assert.match(w[2], /parallel to the y-axis by factor 2/);
assert.match(w[3], /Translate 4 units in the negative y-direction/);
w = G.words({ a: -1, b: -1, c: -2, d: 0 });
assert.deepEqual(w.map(t => t.split(' ')[0]), ['Translate', 'Reflect', 'Reflect']);
assert.match(w[0], /positive x-direction/);
assert.deepEqual(G.words({ a: 1, b: 1, c: 0, d: 0 }), []);
// Following the words in order gives the same graph: replace x by x + c, then x by bx, then ×a, then +d.
{ const T = { a: -2, b: 0.5, c: 3, d: 1 }, f = B('x3').f, s1 = x => f(x + T.c), s2 = x => s1(T.b * x), s3 = x => T.a * s2(x), s4 = x => s3(x) + T.d;
  [-4, -1, 0, 2.5, 7].forEach(x => near(s4(x), G.apply(f, T)(x), 1e-9)); }

// ---- Asymptotes move like points
let A = G.asymptotes(B('rec'), { a: 2, b: 1, c: -3, d: 1 });
assert.deepEqual(A.va, [3]); assert.deepEqual(A.ha, [{ y: 1, side: 0 }]);              // y = 2/(x − 3) + 1
A = G.asymptotes(B('rat'), { a: 1, b: 2, c: 0, d: 0 });
assert.deepEqual(A.va, [1]); assert.equal(A.ha[0].y, 1);
A = G.asymptotes(B('exp'), { a: 3, b: -1, c: 0, d: 2 });                               // y = 3e^(−x) + 2: y → 2 as x → +∞
assert.deepEqual(A.ha, [{ y: 2, side: 1 }]);
A = G.asymptotes(B('ln'), { a: 1, b: 1, c: 2, d: 0 });                                 // ln(x + 2): x = −2
assert.deepEqual(A.va, [-2]);
// Extras
A = G.asymptotes(B('rat'), { a: 1, b: 1, c: 0, d: -3 }, 'abs');                       // |(x+1)/(x−2) − 3|: y = |1 − 3| = 2
assert.equal(A.ha[0].y, 2);
A = G.asymptotes(B('rec'), { a: 1, b: 1, c: -2, d: 0 }, 'absx');                       // 1/(|x| − 2): x = ±2
assert.deepEqual(A.va, [-2, 2]);
A = G.asymptotes(B('exp'), { a: 1, b: 1, c: 0, d: 0 }, 'absx');                        // e^|x|: the y → 0 tail is on the deleted side
assert.deepEqual(A.ha, []);
A = G.asymptotes(B('x2'), { a: 1, b: 1, c: 0, d: -4 }, 'recip', [-2, 2]);               // 1/(x² − 4)
assert.deepEqual(A.va, [-2, 2]); assert.deepEqual(A.ha, [{ y: 0, side: 0 }]);
A = G.asymptotes(B('rat'), { a: 1, b: 1, c: 0, d: 0 }, 'recip', [-1]);                 // (x − 2)/(x + 1)
assert.deepEqual(A.va, [-1]); assert.equal(A.ha[0].y, 1);

// ---- Roots, including a touching root and none across an asymptote
const r = (h, a = -8, b = 8) => G.roots(h, a, b).map(x => +x.toFixed(6));
assert.deepEqual(r(x => x * x - 4), [-2, 2]);
assert.deepEqual(r(x => (x - 1.3) ** 2), [1.3]);
assert.deepEqual(r(x => 1 / x), []);
assert.deepEqual(r(x => (x + 1) / (x - 2)), [-1]);
assert.equal(r(Math.sin).length, 5);                                                  // −2π, −π, 0, π, 2π
// Extra steps
const g = G.apply(B('x2').f, { a: 1, b: 1, c: 0, d: -4 });
assert.equal(G.extra(g, 'abs')(0), 4);
assert.equal(G.extra(x => x - 1, 'absx')(-3), 2);
assert.equal(G.extra(g, 'recip')(1), -1 / 3);
{ const T = { a: 2, b: 3, c: 1, d: 0 }, f = B('sin'), dg = x => T.a * T.b * f.df(T.b * x + T.c), h = G.apply(f.f, T);
  [-1, 0, 0.7].forEach(x => near(dg(x), (h(x + 1e-6) - h(x - 1e-6)) / 2e-6, 1e-5)); }
G.BASE.forEach(b => [0.5, 1.5, 3].forEach(x => near(b.df(x), (b.f(x + 1e-6) - b.f(x - 1e-6)) / 2e-6, 1e-4)));
// ---- Challenge levels: 300 questions each; stored answers pass the checker; Hard answers recomputed by hand
{ const rnd = Math.random; let seed = 5150; Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const kinds = new Set();
  try {
    for (const lvl of [1, 2, 3]) for (let i = 0; i < 300; i++) {
      const ch = G.makeQ(lvl), [u, v] = ch.ans;
      assert.ok(!/NaN|undefined|Infinity/.test(ch.q + ch.ans + ch.how), JSON.stringify(ch));
      assert.ok(Number.isFinite(u) && Number.isFinite(v), JSON.stringify(ch));
      assert.ok(G.isRight(ch, `${u}, ${v}`) && G.isRight(ch, `(${(+u.toFixed(3)).toString().replace('-', '−')}, ${+v.toFixed(3)})`), JSON.stringify(ch));
      assert.ok(!G.isRight(ch, `${u + 1}, ${v}`) && !G.isRight(ch, `${u}`));
      if (lvl !== 3) continue;
      kinds.add(ch.kind); const T = ch.T, img = (ch.q.match(/\((−?[\d.]+), (−?[\d.]+)\)/g) || []).map(s => s.replace(/−/g, '-').match(/-?[\d.]+/g).map(Number));
      if (ch.kind === 'back') { const [X, Y] = img[0]; near(T.b * X + T.c, u, 1e-3); near((Y - T.d) / T.a, v, 1e-3); }
      if (ch.kind === 'words' || ch.kind === 'find') { const [p, q] = ch.kind === 'words' ? [img[0], [u, v]] : img; const S = ch.kind === 'words' ? T : { a: T.a, b: 1, c: u, d: v };
        near(S.b * q[0] + S.c, p[0], 1e-3); near(S.a * p[1] + S.d, q[1], 1e-3); }
      if (ch.kind === 'rat') { near(T.b * u + T.c, 2, 1e-6); near(v, T.a + T.d, 1e-6); }   // f has x = 2, y = 1
      if (ch.kind === 'recip') { const [p] = img; near(T.b * u + T.c, p[0], 1e-9); near(v * p[1], 1, 1e-9); }
    }
  } finally { Math.random = rnd; }
  assert.equal(kinds.size, 5); }
// Fixed Hard cases by hand: (3, 4) on y = 2f(x − 1) + 3 came from (2, 0.5); 1/f(2x + 1) moves (3, 4) to (1, 0.25)
assert.deepEqual(G.mapPoint([2, 0.5], { a: 2, b: 1, c: -1, d: 3 }), [3, 4]);
assert.ok(G.isRight({ ans: [1, 0.25] }, '1, 1/4') && !G.isRight({ ans: [1, 0.25] }, '1, 4'));
assert.ok(G.isRight({ ans: [-2, 3] }, 'c = −2, d = 3'));
// Printable worksheet questions: TT.qmakers.graphtransform gives plain text, mostly non-null, safe svg.
for (const lv of [1, 2, 3]) {
  const tag = /<\/?[a-z][^>]*>/i, nan = /NaN|undefined|Infinity/;
  let n = 0;
  for (let i = 0; i < 200; i++) {
    const r = globalThis.TT.qmakers.graphtransform.make(lv); if (!r) continue; n++;
    const s = JSON.stringify(r);
    assert.ok(r.q && r.a && !nan.test(r.q + r.a) && !tag.test(r.q + r.a), s);
    if (r.choices) assert.ok(r.choices.includes(r.a) && !nan.test(r.choices.join()), s);
    if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !nan.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), s);
  }
  assert.ok(n >= 160, `graphtransform printable questions at level ${lv}: ${n}/200`);
}
console.log('graphtransform ok');
