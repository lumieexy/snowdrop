// Checks for the Expert questions card: node checks/expert-questions.js
// Every tool in the bank exists on the site, every question has four different options, only <b>/<sub>/<sup> tags, and right and wrong answers both work.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
require('../app.js');
// Load the tools the way test.js does: a file that needs another one loaded first is skipped, not fatal.
for (const f of fs.readdirSync(path.join(__dirname, '..', 'tools')).filter(x => x.endsWith('.js')).sort()) { try { require(path.join(__dirname, '..', 'tools', f)); } catch {} }
require('../atom.js');
require('../circuit.js');
const T = globalThis.TT;

const bank = require(path.join(__dirname, '..', 'expert-questions.json'));
const OK_TAGS = /<(?!\/?(?:b|sub|sup)>)/i;
let count = 0;

for (const [id, qs] of Object.entries(bank)) {
  assert.ok(T.tools && T.tools[id], `bank tool "${id}" is not on the site`);
  assert.ok(Array.isArray(qs) && qs.length > 0, `${id} has no questions`);
  qs.forEach((q, n) => {
    const where = `${id} #${n + 1}`;
    count++;
    assert.ok(q.topic && q.q && q.right && q.why, `${where} is missing a field`);
    assert.strictEqual(q.wrong.length, 3, `${where} needs exactly 3 wrong options`);
    for (const level of q.levels) assert.ok(['G1', 'G2', 'G3'].includes(level), `${where} has level ${level}`);
    for (const s of [q.q, q.right, ...q.wrong, q.why]) assert.ok(!OK_TAGS.test(s), `${where} has a tag other than b, sub or sup: ${s.slice(0, 60)}`);
    const texts = [q.right, ...q.wrong].map(T.expertPlain);
    assert.strictEqual(new Set(texts.map(x => x.trim().toLowerCase())).size, 4, `${where} has two identical options`);

    // Judging: with a fixed order, tapping the right option is right, and every wrong option is wrong.
    const opts = T.expertOptions(q, () => 0.5);
    assert.strictEqual(opts.length, 4, `${where} does not give 4 options`);
    assert.strictEqual(opts.filter(o => o.ok).length, 1, `${where} must have exactly one right option`);
    opts.forEach((o, k) => {
      const r = T.expertJudge(opts, k);
      assert.strictEqual(r.ok, !!o.ok, `${where} judged option ${k} wrongly`);
      assert.strictEqual(r.right, q.right, `${where} shows the wrong right answer`);
    });
  });
}

// The safe-HTML helper keeps <b>, <sub> and <sup> and escapes anything else.
assert.strictEqual(T.expertSafe('H<sub>2</sub>O <b>water</b> <script>x</script>'), 'H<sub>2</sub>O <b>water</b> &lt;script&gt;x&lt;/script&gt;');
assert.strictEqual(T.expertSafe('x <i>y</i> & z'), 'x &lt;i&gt;y&lt;/i&gt; &amp; z');

// The shuffle keeps all four options and still puts the right one somewhere.
{
  const q = bank[Object.keys(bank)[0]][0];
  const seen = new Set();
  for (let s = 0; s < 200; s++) {
    const opts = T.expertOptions(q);
    assert.strictEqual(opts.length, 4);
    seen.add(opts.findIndex(o => o.ok));
  }
  assert.ok(seen.size > 1, 'the right answer never moves');
}

console.log(`expert questions ok (${Object.keys(bank).length} tools, ${count} questions)`);
