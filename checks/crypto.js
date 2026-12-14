// Checks for encryption and hashing: node checks/crypto.js
const assert = require('assert');
require('../app.js');
require('../tools/crypto.js');
const C = globalThis.TT.crypto;

// ---- Caesar: keeps case and punctuation, wraps round, any integer shift
assert.equal(C.caesar('HELLO', 3), 'KHOOR');
assert.equal(C.caesar('Hello, World!', 3), 'Khoor, Zruog!');
assert.equal(C.caesar('xyz', 3), 'abc');
assert.equal(C.caesar('abc', -3), 'xyz');
assert.equal(C.caesar('abc', 29), C.caesar('abc', 3));
assert.equal(C.caesar('abc', -55), C.caesar('abc', 23));
assert.equal(C.caesar('Same 123', 0), 'Same 123');
assert.equal(C.caesar(C.caesar('Round trip?', 11), -11), 'Round trip?');
assert.equal(C.caesar('', 5), '');

// ---- Vigenère (the textbook example) and key handling
assert.equal(C.vigenere('ATTACKATDAWN', 'LEMON'), 'LXFOPVEFRNHR');
assert.equal(C.vigenere('LXFOPVEFRNHR', 'LEMON', true), 'ATTACKATDAWN');
assert.equal(C.vigenere('Attack at dawn', 'lemon'), 'Lxfopv ef rnhr');                // key skips the spaces
assert.equal(C.vigenere('abc', 'A'), 'abc');
assert.equal(C.vigenere('abc', 'D'), C.caesar('abc', 3));                                // one-letter key = Caesar
assert.equal(C.vigenere('Hi', 'k-3y'), C.vigenere('Hi', 'KY'));                          // non-letters in the key ignored
assert.throws(() => C.vigenere('abc', ''), /at least one letter/);
assert.throws(() => C.vigenere('abc', '123'), /at least one letter/);

// ---- Frequencies and brute force
assert.deepEqual(C.counts('Aab!z').slice(0, 2), [2, 1]); assert.equal(C.counts('Aab!z')[25], 1);
assert.ok(Math.abs(C.EN.reduce((a, b) => a + b, 0) - 100) < 1);                         // typical % add up to about 100
const msg = 'The quick brown fox jumps over the lazy dog while the students learn about encryption in the computing lesson';
[1, 7, 13, 25].forEach(k => assert.equal(C.brute(C.caesar(msg, k)).best, k));
assert.equal(C.brute(C.caesar(msg, 7)).all[7].text, msg);
assert.equal(C.chi(''), Infinity);

// ---- RSA, worked by hand
assert.ok(C.isPrime(2) && C.isPrime(61) && C.isPrime(997) && !C.isPrime(1) && !C.isPrime(0) && !C.isPrime(91) && !C.isPrime(-7) && !C.isPrime(2.5));
const R = C.rsa(61, 53, 17);
assert.equal(R.n, 3233); assert.equal(R.phi, 3120); assert.equal(R.d, 2753);
assert.deepEqual(R.rows.map(r => r.r), [3120, 17, 9, 8, 1]);                             // 3120 = 183×17 + 9, 17 = 1×9 + 8, 9 = 1×8 + 1
assert.deepEqual(R.rows.map(r => r.t), [0, 1, -183, 184, -367]);                         // −367 + 3120 = 2753
assert.equal(C.modPow(65, 17, 3233), 2790);
assert.equal(C.modPow(2790, 2753, 3233), 65);
const r2 = C.rsa(3, 11, 7);
assert.equal(r2.n, 33); assert.equal(r2.phi, 20); assert.equal(r2.d, 3);
assert.equal(C.modPow(4, 7, 33), 16); assert.equal(C.modPow(16, 3, 33), 4);
for (const [p, q, e] of [[17, 23, 3], [101, 113, 3533], [5, 7, 5]]) {                     // every m comes back
  const k = C.rsa(p, q, e); assert.equal(e * k.d % k.phi, 1);
  for (let m = 0; m < k.n; m += Math.max(1, Math.floor(k.n / 97))) assert.equal(C.modPow(C.modPow(m, e, k.n), k.d, k.n), m);
}
assert.throws(() => C.rsa(61, 51, 17), /51 is not a prime/);
assert.throws(() => C.rsa(7, 7, 5), /different/);
assert.throws(() => C.rsa(61, 53, 15), /shares the factor 15/);
assert.throws(() => C.rsa(61, 53, 1), /1 < e/);
assert.throws(() => C.rsa(61, 53, 3120), /1 < e/);
assert.throws(() => C.rsa(1009, 53, 17), /under 1000/);
assert.throws(() => C.rsa(2, 3, 2), /1 < e/);                                             // φ = 2: no e fits
assert.equal(C.pickE(3120), 7); assert.equal(C.pickE(20), 3); assert.equal(C.pickE(2), null);
assert.equal(C.gcd(3120, 17), 1); assert.equal(C.gcd(12, 18), 6);

// ---- Toy hash: fixed length, deterministic, salt changes it, tiny change changes a lot
const h = C.hash('sunshine');
assert.match(h, /^[0-9a-f]{8}$/); assert.equal(C.hash('sunshine'), h);
assert.notEqual(C.hash('x7Q2' + 'sunshine'), h);
assert.notEqual(C.hash('x7Q2sunshine'), C.hash('abcdsunshine'));
const diff = (a, b) => [...a].filter((c, i) => c !== b[i]).length;
assert.ok(diff(C.hash('password'), C.hash('passwore')) >= 5);
assert.match(C.hash(''), /^[0-9a-f]{8}$/);
assert.equal(new Set(C.COMMON.map(C.hash)).size, C.COMMON.length);                     // no clashes in the demo table
console.log('crypto ok');

// ---- Challenge levels: 300 seeded questions per level, all clean and accepted by the tool's own checker
{
  let seed = 12345; const rng = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  const kinds = { 1: ['caesar', 'n', 'gcd'], 2: ['caesar', 'phi', 'd'], 3: ['vig', 'crib', 'pqd', 'enc', 'dec'] };
  for (const lv of [1, 2, 3]) {
    const seen = new Set();
    for (let i = 0; i < 300; i++) {
      const q = C.makeQ(lv, rng); seen.add(q.kind);
      assert.ok(kinds[lv].includes(q.kind), lv + ' ' + q.kind);
      assert.ok(!/NaN|undefined|Infinity|null/.test(q.q + q.ans + q.how), JSON.stringify(q));
      assert.ok(C.check(q, q.ans) && C.check(q, ' ' + q.ans.toLowerCase() + ' '), JSON.stringify(q));
      assert.ok(!C.check(q, q.ans + '1'));
    }
    assert.equal(seen.size, kinds[lv].length, 'level ' + lv + ' uses every kind');
  }
  assert.ok(['caesar', 'phi', 'd'].includes(C.makeQ(undefined, rng).kind));               // default level is Medium
  // Hard answers worked by hand
  let q = C.Q.vig('CAT', 'KEY'); assert.match(q.q, /: MER$/); assert.equal(q.ans, 'CAT');   // C+10 = M, A+4 = E, T(19)+24 = 43 − 26 = 17 = R
  q = C.Q.crib('BINARY', 3); assert.match(q.q, /ELQDUB/); assert.ok(C.check(q, 'binary'));
  assert.equal(C.Q.pqd(11, 13, 7).ans, '103');                                               // φ = 120, 7 × 103 = 721 = 6 × 120 + 1
  assert.equal(C.Q.pqd(61, 53, 17).ans, '2753');                                             // the textbook example
  assert.equal(C.Q.enc(5, 11, 3, 8).ans, '17');                                              // 8³ = 512 = 9 × 55 + 17
  assert.equal(C.Q.dec(5, 11, 3, 17).ans, '8');                                              // φ = 40, d = 27, and decrypting 17 gives 8 back
  assert.equal(C.Q.gcd(6, 20).ans, '2'); assert.equal(C.Q.n(7, 13).ans, '91');               // Easy
}
console.log('crypto challenges ok');

// Printable worksheet questions (TT.qmakers): plain text, clean, safe pictures.
{
  const QM = globalThis.TT.qmakers["crypto"], tag = /<\/?[a-z][^>]*>/i, bad = /NaN|undefined|Infinity/;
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
    assert.ok(n >= 160, 'crypto level ' + lv + ': ' + n + ' printable');
  }
}
console.log('crypto worksheet checks passed');
