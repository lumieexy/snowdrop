// Checks for the Sec 3-4 Geography tools: every question item, and every picture's groups. node checks/geo34.js
const assert = require('assert');
require('../app.js');
require('../tools/geo-questions-2.js');
require('../tools/geo-drawings-2.js');
require('../tools/geo-shared.js');
const { bank, make, speedQ } = globalThis.TT.geoBank;
const D = globalThis.TT.geoDrawings2;
let items = 0;
// Every item of every set: a right answer exists, options are distinct, and a reason is shown for any answer.
for (const tool of Object.keys(bank)) for (const lv of ['easy', 'medium', 'hard']) {
  const sets = bank[tool][lv];
  if (sets === 'speed') { const Q = speedQ(() => 0.3); assert.ok(Q.opts.length >= 2 && Q.why, `${tool} ${lv} speed question`); continue; }
  for (const [q, opts, list] of sets) {
    assert.ok(q.includes('{}'), `${tool} ${lv}: question has a slot`);
    assert.equal(new Set(opts).size, opts.length, `${tool} ${lv}: distinct options`);
    for (const [text, ans, why] of list) {
      items++;
      assert.ok(text && ans >= 0 && ans < opts.length, `${tool} ${lv}: "${text}" has a right option`);
      assert.ok(why && why.length > 10, `${tool} ${lv}: reason for "${text}"`);
    }
  }
  // make() draws from this level and returns the same options order.
  const Q = make(tool, ['easy', 'medium', 'hard'].indexOf(lv) + 1, () => 0.5);
  assert.ok(Q.q && Q.opts.length >= 2 && Q.ans < Q.opts.length, `${tool} ${lv}: make() works`);
}
// Pictures: every group named by a step exists in its drawing.
const groups = k => new Set([...D[k].matchAll(/<g id="([^"]+)"/g)].map(m => m[1]));
const need = { seabreeze: ['pressure', 'rise', 'wind', 'return', 'sink'], landbreeze: ['pressure', 'rise', 'wind', 'return', 'sink'],
  relief: ['s1', 's2', 's3', 's4', 's5'], convection: ['s1', 's2', 's3', 's4'], monsoonNE: ['pressure', 'wind', 'bend', 'bendlabel'],
  monsoonSW: ['pressure', 'wind', 'bend', 'bendlabel'], greenhouse: ['in', 'reflect', 'gas', 'out', 'escape', 'back'], enhanced: ['in', 'reflect', 'gas', 'out', 'escape', 'back'],
  strato: ['magma', 'ash', 'pyro', 'labels'], shield: ['magma', 'fountain', 'lava', 'labels'], quake: ['fault', 'slip', 'waves', 'focus', 'epicentre', 'town'],
  seafloor: ['band1', 'band2', 'band3', 'band4', 'ridge', 'spread', 'age', 'sediment'], lifecycle: ['s1', 's2', 's3', 's4', 's5', 's6a', 's6b', 'key'] };
for (const [k, parts] of Object.entries(need)) for (const p of parts) assert.ok(groups(k).has(p), `${k} has group ${p}`);
console.log('geo34 checks passed', { items, pictures: Object.keys(need).length });
// Reduced motion: the player draws the finished picture itself, so no tool may call draw(0) after it.
const fs = require('fs');
for (const f of ['windrain', 'greenhouse', 'tectonics', 'tourismcycle', 'seafloor']) {
  const src = fs.readFileSync(`tools/${f}.js`, 'utf8');
  assert.ok(!/draw\(0\)/.test(src), `${f}.js has no draw(0) call`);
}
// Dashed paths: draws() must keep their dashes (it fades a dashed part, it does not rewrite its dasharray).
const shared = fs.readFileSync('tools/geo-shared.js', 'utf8');
assert.ok(/stroke-dasharray.*fade|dashed/.test(shared) || /getAttribute\("stroke-dasharray"\)/.test(shared), 'draws() handles dashed paths');
console.log('geo34 reduced-motion source checks passed');
