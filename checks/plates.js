// Checks for the plate boundaries tool (Sec 4): node checks/plates.js
const assert = require('assert');
require('../app.js');
require('../tools/geo-drawings.js');
require('../tools/geo-shared.js');
require('../tools/plates.js');
const P = globalThis.TT.plates;
const seeded = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

assert.equal(P.B.length, 6, 'six boundaries');
assert.equal(P.STEPS.length, 4, 'four steps for ocean–continent');
// Approved drawings: every moving part the plan names is a group in the drawing, and each Step has its caption.
const D = globalThis.TT.geoDrawings;
const PARTS = { divo: ['left', 'right', 'newcrust', 'magma', 'labels', 'quake', 'arrows'], divc: ['left', 'right', 'block', 'magma', 'volcano', 'labels', 'quake', 'arrows'],
  coc: ['slab', 'over', 'melt', 'magma', 'water', 'labels', 'quake', 'arrows'], coo: ['slab', 'over', 'melt', 'magma', 'water', 'labels', 'quake', 'arrows'], ccc: ['left', 'right', 'folds', 'labels', 'quake', 'arrows'] };
for (const b of P.B.filter(x => x.id !== 'tr')) {
  const svg = D[b.id];
  assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 520 300">/, b.id);
  assert.doesNotMatch(svg, /NaN|undefined|<script/i, b.id);
  for (const part of PARTS[b.id]) assert.match(svg, new RegExp(`<g id="${part}">`), b.id + ' has ' + part);
  const p = P.plan(b);
  assert.equal(p.caps.length, p.N, b.id + ': one caption per step');
  assert.ok(p.fx.every(f => f.stage >= 0 && f.stage < p.N), b.id + ': every part moves within the steps');
}
// The ocean–ocean drawing has its island arc split out, so it can appear last.
assert.ok(P.plan(P.B.find(b => b.id === 'coo')).split, 'coo splits its volcano');
// The transform picture is seen from above: its plates are side by side, with no up-and-down arrows.
const tr = P.pic(P.B.find(b => b.id === 'tr'), 1);
assert.match(tr, /Seen from above/);
assert.doesNotMatch(tr, /x1="(\d+)" y1="(\d+)" x2="\1" y2="\d+"[^>]*marker-end/, 'no vertical arrows on the transform');
// The ocean–ocean text reads as two oceanic plates.
assert.match(P.B.find(b => b.id === 'coo').move, /Two oceanic plates meet; the denser one sinks under the other\./);

// Volcano-like items: a boundary with volcanoes (or a volcanic island arc) has exactly one true option.
const volcanic = b => b.forms.some(f => /volcan/.test(f)) || /volcan/.test(b.note);
const rules = { order: 0, found: 0 };
for (const lv of [1, 2, 3]) {
  const rng = seeded(lv * 71);
  for (let i = 0; i < 500; i++) {
    const Q = P.makeQ(lv, rng);
    assert.doesNotMatch(JSON.stringify(Q), /NaN|undefined/, JSON.stringify(Q));
    assert.ok(Q.opts.length >= 3 && Q.opts.length <= 4, 'three or four options: ' + Q.q);
    assert.equal(new Set(Q.opts).size, Q.opts.length, 'no repeated options: ' + Q.q);
    assert.equal(Q.opts.filter(o => P.ok(Q, o)).length, 1, 'one right answer: ' + Q.q);
    if (lv === 2) {
      const b = P.B.find(x => Q.q.includes(x.name));
      const trueOpts = Q.opts.filter(o => b.forms.includes(o) || (volcanic(b) && /volcan/.test(o)));
      assert.equal(trueOpts.length, 1, 'only one option is true for ' + b.name + ': ' + JSON.stringify(Q.opts));
      if (!/s$/.test(Q.ans)) { assert.match(Q.why, /is found at/, Q.why); rules.found++; }
    }
    if (/→/.test(Q.ans)) {
      // Shuffled letters: the answer is never A → B → C → D.
      assert.notEqual(Q.ans, 'A → B → C → D', 'steps are not always in order A to D');
      rules.order++;
    }
  }
}
console.log('plates checks passed', JSON.stringify(rules));
