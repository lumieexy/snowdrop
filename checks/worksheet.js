// Checks for the printable worksheet builder: node checks/worksheet.js
const assert = require('assert');
require('../app.js');
require('../worksheet.js');
const TT = globalThis.TT, W = TT.worksheet;

// Two fake tools: one with few different questions, bold-tag text, choices and good/bad pictures; one that always fails.
let k = 0;
const good = '<svg viewBox="0 0 10 10"><circle cx="5" cy="5" r="4"/></svg>';
const bads = ['<svg viewBox="0 0 9 9"><script>alert(1)</script></svg>', '<svg viewBox="0 0 9 9" onload="x()"></svg>',
  '<svg viewBox="0 0 9 9"><foreignObject/></svg>', '<svg viewBox="0 0 9 9"><a href="javascript:x()">a</a></svg>',
  '<svg viewBox="0 0 9 9"><use href="https://evil.example/x.svg#a"/></svg>', '<div>not svg</div>'];
TT.qmakers.__ws1 = { make(lv) {
  const i = k++ % 8;
  if (i === 7) return null;
  if (i === 6) throw new Error('broken kind');
  return { q: `Q${i % 4} level ${lv} <b>bold</b>\nline two`, a: `A${i % 4} <b>`, choices: i % 2 ? [`A${i % 4} <b>`, 'x', 'y', 'z'] : undefined, svg: i % 4 === 0 ? good : i % 4 === 2 ? bads[k % bads.length] : undefined };
} };
TT.qmakers.__ws2 = { make: () => null };

try {
  const w = W.build('__ws1', 2, 10, 7);
  assert.equal(w.title, '__ws1 — Medium practice');
  assert.equal(w.items.length, 4, 'only the 4 different questions, nulls and throws skipped');
  assert.equal(new Set(w.items.map(i => i.q)).size, w.items.length, 'no duplicates');
  for (let i = 1; i <= w.items.length; i++) assert.ok(w.html.includes(`<b>${i}.</b>`), 'numbered ' + i);
  assert.ok(!w.html.includes('<b>bold</b>') && w.html.includes('&lt;b&gt;bold&lt;/b&gt;'), 'q text escaped');
  assert.ok(!/A\d <b>/.test(w.html) && w.html.includes('A1 &lt;b&gt;'), 'answers and choices escaped');
  assert.ok(w.html.includes(good), 'safe svg kept');
  for (const b of bads) assert.equal(W.safeSvg(b), '', 'unsafe svg dropped: ' + b);
  assert.ok(!/<script|onload|foreignObject|javascript:|evil/.test(w.html), 'no unsafe svg on the sheet');
  assert.ok(w.html.includes('<ol class="wskey">') && /Answers/.test(w.html), 'answer key present');
  assert.equal((w.html.match(/<ol class="wskey">(.*?)<\/ol>/)[1].match(/<li>/g) || []).length, w.items.length, 'one answer per question');
  assert.ok(w.html.includes('A. <span class="wst">A1 &lt;b&gt;'), 'multiple choice answer shows its letter');
  assert.ok(w.html.includes('class="wsbreak"') && !W.build('__ws1', 2, 3, 7, false).html.includes('wsbreak'), 'page break only when asked');
  assert.ok(w.html.includes('snowdrop-learning.netlify.app'), 'footer');
  const r = Math.random; W.build('__ws1', 1, 2, 9); assert.equal(Math.random, r, 'Math.random restored after a seeded build');
  const e = W.build('__ws2', 3, 5); assert.equal(e.items.length, 0); assert.ok(e.title.endsWith('Hard practice'));
  // A seed gives the same sheet (questions made with Math.random).
  TT.qmakers.__ws3 = { make: () => ({ q: 'n = ' + Math.floor(Math.random() * 1e6), a: 'ok' }) };
  assert.deepEqual(W.build('__ws3', 1, 5, 3).items, W.build('__ws3', 1, 5, 3).items);
} finally { delete TT.qmakers.__ws1; delete TT.qmakers.__ws2; delete TT.qmakers.__ws3; }
console.log('worksheet checks passed');
