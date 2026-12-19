// Checks for Character writing and its stroke order: node checks/hanzi.js [built-output-folder]
const assert = require('assert'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
require('../app.js');
require('../langkit.js');
require('../tools/pinyin.js');
require('../tools/hanzi.js');
const H = globalThis.TT.hanziStroke;
const NM = path.join(ROOT, 'node_modules');
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
// Pinned exactly, so the copies never change under us.
assert.equal(pkg.dependencies['hanzi-writer'], '3.7.3', 'hanzi-writer pinned');
assert.equal(pkg.dependencies['hanzi-writer-data'], '2.0.1', 'hanzi-writer-data pinned');
assert.equal(JSON.parse(fs.readFileSync(path.join(NM, 'hanzi-writer', 'package.json'))).version, '3.7.3');
assert.equal(JSON.parse(fs.readFileSync(path.join(NM, 'hanzi-writer-data', 'package.json'))).version, '2.0.1');
// Stroke data comes only from our own site: no outside host in the tool.
const src = fs.readFileSync(path.join(ROOT, 'tools', 'hanzi.js'), 'utf8');
assert.ok(!/https?:|jsdelivr|unpkg|cdn/i.test(src), 'no outside host in tools/hanzi.js');
assert.ok(src.includes('encodeURIComponent'), 'character file names are encoded');
// URL and levels.
assert.equal(H.dataUrl('我'), 'vendor/hanzi-writer/data/' + encodeURIComponent('我') + '.json');
assert.equal(H.hintAfter(1), 1); assert.equal(H.hintAfter(2), 2); assert.equal(H.hintAfter(3), false);
assert.equal(H.outline(1), true); assert.equal(H.outline(2), false); assert.equal(H.outline(3), false);
assert.ok(H.missing('粿').includes('粿'), 'a clear message names the character');
// Every character in the word lists has stroke data, except any listed as missing.
const words = globalThis.TT.zhWords.map(w => w.w).join('');
const noData = [...new Set([...words].filter(c => /[\u3400-\u9fff]/.test(c)))].filter(c => !fs.existsSync(path.join(NM, 'hanzi-writer-data', c + '.json')));
assert.deepEqual(noData, [], 'every word-list character has stroke data');
// Optional: check a built output folder (the one build.py wrote).
const out = (process.argv[2] && !process.argv[2].startsWith('--')) ? process.argv[2] : null;
if (out) {
  for (const site of ['public', 'tutor']) {
    const v = path.join(out, site, 'vendor', 'hanzi-writer'), data = path.join(v, 'data');
    const same = (a, b) => assert.ok(fs.readFileSync(a).equals(fs.readFileSync(b)), `${a} matches ${b}`);
    same(path.join(v, 'hanzi-writer.min.js'), path.join(NM, 'hanzi-writer', 'dist', 'hanzi-writer.min.js'));
    same(path.join(v, 'LICENSE'), path.join(NM, 'hanzi-writer', 'LICENSE'));
    same(path.join(data, 'ARPHICPL.TXT'), path.join(NM, 'hanzi-writer-data', 'ARPHICPL.TXT'));
    const files = fs.readdirSync(data).filter(f => f.endsWith('.json'));
    assert.ok(files.length > 1000, `${site}: data copied (${files.length} characters)`);
    for (const f of files.filter((_, i) => i % 97 === 0)) same(path.join(data, f), path.join(NM, 'hanzi-writer-data', f));
    console.log(`${site}: ${files.length} character files, licences present`);
  }
} else console.log('built output not checked (pass the output folder to check it)');
console.log('hanzi ok');
