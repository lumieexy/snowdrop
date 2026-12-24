// node checks/toolids.js : a tool's answer box, result line or picture must not share an id with one of its generated fields,
// because $('id') then finds the wrong one and right answers are marked wrong (found 24 Dec 2026 in fractions, bar models and others).
const assert = require('assert'), fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
const NEW = { 'tools/fractions.js': ['fr-ans', 'fr-big'], 'tools/barmodel.js': ['bm-ans', 'bm-ns'], 'tools/graphtransform.js': ['gt-ans'], 'tools/calculus.js': ['ca-ans'], 'tools/circular.js': ['cm-res'], 'tools/crypto.js': ['cr-qt'], 'tools/numberline.js': ['nl-res'], 'graph.js': ['gr-canvas'] };
const OLD = { 'tools/fractions.js': ['fr-a', 'fr-d'], 'tools/barmodel.js': ['bm-a', 'bm-n'], 'tools/graphtransform.js': ['gt-a'], 'tools/calculus.js': ['ca-a'], 'tools/circular.js': ['cm-r'], 'graph.js': ['gr-c'] };
for (const [f, ids] of Object.entries(NEW)) { const s = fs.readFileSync(path.join(ROOT, f), 'utf8'); for (const id of ids) assert.strictEqual(s.split(`id="${id}"`).length, 2, `${f}: ${id} must be there once`); for (const id of OLD[f] || []) assert(!s.includes(`id="${id}"`) && !s.includes(`$('${id}')`), `${f}: ${id} clashes with a field`); }
assert(!/(^|[\n}]) *\.ln\{/.test(fs.readFileSync(path.join(ROOT, 'site.css'), 'utf8')), '.ln must stay inside .lcard: the times table uses the same class');
// The drawing menu sits inside each tool, so its labels must be its own: a tool's [data-c] once caught the pen colours.
assert(!/data-(?!ink)[a-z]+=/.test(fs.readFileSync(path.join(ROOT, 'ink.js'), 'utf8')), 'ink.js: use data-ink-… labels only');
console.log('tool ids ok');
