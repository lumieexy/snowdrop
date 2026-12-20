// Checks for the map skills tool (Sec 1–4): node checks/mapskills.js
const assert = require('assert');
require('../app.js');
require('../tools/geo-shared.js');
require('../tools/mapskills.js');
const S = globalThis.TT.mapSkills;
const seeded = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const CENTRES = [0, 45, 90, 135, 180, 225, 270, 315];

// Grid references run together: Bank is 2247 and 223476.
const bank = S.PL[0];
assert.equal(S.ref4(bank), '2247', 'Bank four-figure');
assert.equal(S.ref6(bank), '223476', 'Bank six-figure');
assert.equal(new Set(S.PL.map(S.ref4)).size, S.PL.length, 'four-figure references are unique');
assert.equal(new Set(S.PL.map(S.ref6)).size, S.PL.length, 'six-figure references are unique');
for (const p of S.PL) assert.ok(/^\d{4}$/.test(S.ref4(p)) && /^\d{6}$/.test(S.ref6(p)), p.n + ' reference shape');

// Each compass point has at least four place pairs within 12 degrees.
for (const c of CENTRES) assert.ok(S.pairsNear(c).length >= 4, `only ${S.pairsNear(c).length} pairs near ${c}`);
for (const p of S.PL) assert.ok(p.x > 0.5 && p.x < 9.5 && p.y > 0.5 && p.y < 9.5, p.n + ' on the map');

const rules = { dir: 0, route: 0, dist: 0 };
for (const lv of [1, 2, 3]) {
  const rng = seeded(lv * 53);
  for (let i = 0; i < 500; i++) {
    const Q = S.makeQ(lv, rng);
    assert.doesNotMatch(JSON.stringify(Q), /NaN|undefined|Infinity/, JSON.stringify(Q));
    assert.ok(Q.opts.length >= 3 && Q.opts.length <= 4, 'three or four options: ' + Q.q);
    assert.equal(new Set(Q.opts.map(String)).size, Q.opts.length, 'no repeated options: ' + Q.q);
    assert.equal(Q.opts.filter(o => S.ok(Q, o)).length, 1, 'one right answer: ' + Q.q);
    if (Q.meta && Q.meta.bearing !== undefined) {
      assert.ok(S.dd(Q.meta.bearing, Q.meta.centre) <= 12, 'direction within 12 degrees: ' + Q.q);
      rules.dir++;
    }
    if (Q.meta && Q.meta.gap !== undefined) {
      assert.ok(Q.meta.gap > 1, 'route is more than 1 km longer than straight: ' + Q.q);
      rules.route++;
    }
    if (/straight-line distance/.test(Q.q)) {
      const v = Q.opts.map(o => parseFloat(o));
      for (const a of v) for (const b of v) if (a !== b) assert.ok(Math.abs(a - b) >= 0.999, `options 1 km apart: ${v}`);
      rules.dist++;
    }
  }
}
// Every mode and every map style draws at each stage, as inline svg with no leftover values.
const st = { mode: 'grid', place: 3, a: 1, b: 2, route: [0, 1, 6], style: 'choro' };
for (const mode of ['grid', 'dir', 'scale', 'reading']) for (const style of Object.keys(S.STYLES)) for (const t of [0, 0.5, 1]) {
  const svg = S.drawMode({ ...st, mode, style }, t);
  assert.match(svg, /^<svg[\s>][\s\S]*viewBox="0 0 460 540"/, mode + style);
  assert.doesNotMatch(svg, /NaN|undefined|<script|on\w+=/i, mode + style);
}
console.log('mapskills checks passed', JSON.stringify(rules));

// Distance and route options carry the unit, and no two km labels on a scale picture sit within 25 px of each other.
{
  const M = globalThis.TT.mapSkills;
  let dist = 0, route = 0;
  for (let i = 0; i < 400; i++) {
    const Q2 = M.makeQ(2, Math.random);
    if (/straight-line distance/.test(Q2.q)) { assert.match(Q2.ans, /^\d+\.\d km$/, Q2.ans); Q2.opts.forEach(o => assert.match(o, /^\d+\.\d km$/, o)); dist++; }
    const Q3 = M.makeQ(3, Math.random);
    if (/total length/.test(Q3.q)) { assert.match(Q3.ans, /^\d+\.\d km$/, Q3.ans); Q3.opts.forEach(o => assert.match(o, /^\d+\.\d km$/, o)); route++; }
  }
  assert.ok(dist > 0 && route > 0, 'distance and route questions were produced');
  let routes = 0;
  for (let i = 0; i < 300; i++) {
    const idx = [0, 1, 2, 3, 4, 5, 6, 7].sort(() => Math.random() - 0.5).slice(0, 2 + Math.floor(Math.random() * 3));
    const svg = M.drawMode({ mode: 'scale', route: idx }, 1);
    const at = [...svg.matchAll(/<text x="([-\d.]+)" y="([-\d.]+)"[^>]*>\d km<\/text>/g)].map(m => [+m[1], +m[2]]);
    for (let a = 0; a < at.length; a++) for (let b = a + 1; b < at.length; b++) assert.ok(Math.hypot(at[a][0] - at[b][0], at[a][1] - at[b][1]) >= 25, 'km labels clear: ' + JSON.stringify(idx));
    routes++;
  }
  console.log('map units and km labels checked', JSON.stringify({ dist, route, routes }));
}
