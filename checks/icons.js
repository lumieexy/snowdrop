// Checks icons.js: every toolbox id has a safe, non-empty icon and no two icons share an element id.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ctx = { TT: {} };
ctx.globalThis = ctx;
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'icons.js'), 'utf8'), ctx);
const icons = ctx.TT.icons;

const ids = ('datastruct recursion bigo hashing sql network crypto volrev slopefield binomial regression efield induction binding titration organic transition chisquare hardyweinberg complex normaldist ecell quantum vectors3d series graphtransform circular shm energetics equilibrium vsepr celldivision dnaprotein handrules mathrules chemrules biorules chemlab physlab biolab algorithms angles areagrid atom balance barmodel binary board bonds calculus cells circuit clock code datagraph density diagrams energy enzymes equation foodweb formulas fractions genetics graph lifecycles light logic magnets measure moles money motion numberline particles percent periodic ph photosynthesis placevalue probability ptable quiz rates ratio shapes stats timestables transform trig watercycle waves ' +
  'timer picker groups dice scoreboard exitticket flashcards columns factors algtiles inequal simeq quadratic nets bearings piechart stdform body plants microscope quadrat heating separation bonding electrolysis moments spectrum halflife flowchart pixels spreadsheet ' +
  'calculator spelling wordorder grammar editing synthesis vocab compo summary oral pinyin hanzi radicals liangci duanju cihui tingxie zuowen kouyu planner alscore').split(' ');

const seen = new Map();
for (const id of ids) {
  const s = icons[id];
  assert.ok(typeof s === 'string' && s.trim(), `${id}: missing or empty icon`);
  for (const bad of ['<script', 'foreignObject', 'href="http', '<image', '<svg', '$']) assert.ok(!s.includes(bad), `${id}: contains ${bad}`);
  assert.ok(s.length < 2600, `${id}: ${s.length} bytes, over budget`);
  for (const [, el] of s.matchAll(/\sid="([^"]+)"/g)) {
    assert.ok(!seen.has(el), `duplicate id "${el}" in ${id} and ${seen.get(el)}`);
    assert.ok(el.startsWith(id + '-'), `${id}: id "${el}" not prefixed`);
    seen.set(el, id);
  }
  for (const [, ref] of s.matchAll(/url\(#([^)]+)\)/g)) assert.ok(seen.get(ref) === id, `${id}: url(#${ref}) has no matching id`);
}
console.log(`icons ok: ${ids.length} icons, ${seen.size} unique ids`);
