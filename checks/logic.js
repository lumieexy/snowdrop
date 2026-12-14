// Checks for the logic gates challenge levels: node checks/logic.js
const assert = require('assert');
require('../app.js');
require('../tools/logic.js');
const T = globalThis.TT;

// Independent evaluator for the question's expression text, e.g. "NOT ((A NAND B) XOR (C OR A))"
const OPS = { AND: (a, b) => a & b, OR: (a, b) => a | b, NAND: (a, b) => 1 - (a & b), NOR: (a, b) => 1 - (a | b), XOR: (a, b) => a ^ b };
const ev = (s, v) => {
  const tk = s.match(/\(|\)|[A-Z]+/g); let i = 0;
  const term = () => { const t = tk[i++]; if (t === 'NOT') return 1 - term(); if (t === '(') { const x = expr(); i++; return x; } return v[t]; };
  const expr = () => { let x = term(); while (OPS[tk[i]]) { const op = tk[i++]; x = OPS[op](x, term()); } return x; };
  return expr();
};
const lcg = s => () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296;
const seen = new Set();
for (const lv of [1, 2, 3]) {
  const rng = lcg(lv * 13 + 1);
  for (let i = 0; i < 300; i++) {
    const q = T.logicMakeQ(lv, rng); seen.add(q.kind);
    assert.ok(!/NaN|undefined|Infinity/.test(q.text + q.answer + q.explain), JSON.stringify(q));
    assert.ok(T.logicCheck(q, q.answer) && T.logicCheck(q, +q.answer) && !T.logicCheck(q, String(+q.answer + 1)), JSON.stringify(q));
    assert.ok(q.type === 'num' || q.answer === '0' || q.answer === '1');
    const e = (q.text.match(/Q = (.+?)\. (If|In|A =)/) || [])[1], v = {};
    (q.text.match(/\b[ABC] = [01]/g) || []).forEach(x => { v[x[0]] = +x[4]; });
    if (q.kind === 'eval' || q.kind === 'heval') assert.equal(String(ev(e, v)), q.answer, q.text);
    if (q.kind === 'hrows') { let n = 0; for (let k = 0; k < 8; k++) n += ev(e, { A: k >> 2, B: (k >> 1) & 1, C: k & 1 }); assert.equal(String(n), q.answer, q.text); }
    if (q.kind === 'hfind') {
      const want = +q.text.match(/for Q = ([01])/)[1], ok = [0, 1].filter(C => ev(e, { ...v, C }) === want);
      assert.deepEqual(ok, [+q.answer], q.text);                        // exactly one C works
    }
  }
}
assert.deepEqual([...seen].sort(), ['egate', 'eval', 'heval', 'hfind', 'hrows']);
// Hand-worked Hard cases
assert.equal(ev('(A NAND B) XOR (B NOR C)', { A: 1, B: 1, C: 0 }), 0);   // 0 XOR 0
assert.equal(ev('NOT ((A OR B) AND (C XOR A))', { A: 0, B: 1, C: 1 }), 0); // NOT (1 AND 1)
const maj = T.truthTable(T.CIRCUITS[7]).filter(r => r.q).length; assert.equal(maj, 4); // majority: 011 101 110 111
assert.equal(T.circuitExpr({ ins: 'ABC', g: [{ t: 'OR', in: ['A', 'B'] }, { t: 'XOR', in: ['C', 'A'] }, { t: 'AND', in: ['g0', 'g1'] }, { t: 'NOT', in: ['g2', 'g2'] }] }), 'NOT ((A OR B) AND (C XOR A))');
console.log('logic ok');

// Printable worksheet questions (TT.qmakers): plain text, clean, safe pictures.
{
  const QM = globalThis.TT.qmakers["logic"], tag = /<\/?[a-z][^>]*>/i, bad = /NaN|undefined|Infinity/;
  for (const lv of [1, 2, 3]) {
    let n = 0;
    for (let i = 0; i < 200; i++) {
      const p = QM.make(lv); if (!p) continue; n++;
      const s = JSON.stringify(p);
      assert.ok(typeof p.q === 'string' && p.q.trim() && typeof p.a === 'string' && p.a.trim(), s);
      assert.ok(!bad.test(p.q + p.a + (p.choices || []).join()) && !tag.test(p.q) && !tag.test(p.a), s);
      if (p.choices) assert.ok(p.choices.includes(p.a), s);
      if (p.svg) assert.ok(p.svg.startsWith('<svg') && /viewBox=/.test(p.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(p.svg), s);
    }
    assert.ok(n >= 160, 'logic level ' + lv + ': ' + n + ' printable');
  }
}
console.log('logic worksheet checks passed');
