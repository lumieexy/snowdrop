// Checks for IP addressing: node checks/network.js
const assert = require('assert');
require('../app.js');
require('../tools/network.js');
const N = globalThis.TT.net;
const err = (f, re) => assert.throws(f, e => re.test(e.message));
const sum = (ip, p) => { const c = N.calc(N.parseIP(ip), p); return [N.str(c.network), N.str(c.broadcast), N.str(c.first), N.str(c.last), c.hosts]; };

// ---- Parsing
assert.equal(N.parseIP('192.168.1.37'), 0xC0A80125);
assert.equal(N.parseIP(' 255.255.255.255 '), 4294967295);
assert.equal(N.str(N.parseIP('0.0.0.0')), '0.0.0.0');
err(() => N.parseIP(''), /Type an IP/);
err(() => N.parseIP('192.168.1'), /exactly 4/);
err(() => N.parseIP('192.168..1'), /Part 3 is empty/);
err(() => N.parseIP('192.168.1.256'), /0 to 255/);
err(() => N.parseIP('192.168.1.-1'), /whole number/);
err(() => N.parseIP('a.b.c.d'), /whole number/);
assert.equal(N.parsePrefix('/24'), 24); assert.equal(N.parsePrefix('8'), 8); assert.equal(N.parsePrefix('/0'), 0);
assert.equal(N.parsePrefix('255.255.255.0'), 24); assert.equal(N.parsePrefix('255.255.240.0'), 20);
assert.equal(N.parsePrefix('255.255.255.192'), 26); assert.equal(N.parsePrefix('0.0.0.0'), 0); assert.equal(N.parsePrefix('255.255.255.255'), 32);
err(() => N.parsePrefix('/33'), /0 to \/32/);
err(() => N.parsePrefix('255.0.255.0'), /1s must all come first/);
err(() => N.parsePrefix(''), /Type a prefix/);
err(() => N.parsePrefix('abc'), /not a prefix/);

// ---- Masks: /0 must be 0 (JS << 32 is a no-op)
assert.equal(N.mask(0), 0); assert.equal(N.mask(32), 0xFFFFFFFF); assert.equal(N.str(N.mask(20)), '255.255.240.0'); assert.equal(N.str(N.mask(27)), '255.255.255.224');

// ---- Worked by hand
assert.deepEqual(sum('192.168.1.37', 24), ['192.168.1.0', '192.168.1.255', '192.168.1.1', '192.168.1.254', 254]);
assert.deepEqual(sum('172.16.5.200', 20), ['172.16.0.0', '172.16.15.255', '172.16.0.1', '172.16.15.254', 4094]);
assert.deepEqual(sum('203.0.113.77', 27), ['203.0.113.64', '203.0.113.95', '203.0.113.65', '203.0.113.94', 30]);
assert.deepEqual(sum('192.168.10.130', 26), ['192.168.10.128', '192.168.10.191', '192.168.10.129', '192.168.10.190', 62]);
assert.deepEqual(sum('10.20.30.40', 8), ['10.0.0.0', '10.255.255.255', '10.0.0.1', '10.255.255.254', 16777214]);
assert.deepEqual(sum('10.1.2.3', 30), ['10.1.2.0', '10.1.2.3', '10.1.2.1', '10.1.2.2', 2]);
assert.deepEqual(sum('10.1.2.3', 31), ['10.1.2.2', '10.1.2.3', '10.1.2.2', '10.1.2.3', 2]);
assert.deepEqual(sum('8.8.8.8', 32), ['8.8.8.8', '8.8.8.8', '8.8.8.8', '8.8.8.8', 1]);
assert.deepEqual(sum('200.1.2.3', 0), ['0.0.0.0', '255.255.255.255', '0.0.0.1', '255.255.255.254', 2 ** 32 - 2]);
assert.equal(N.bin(N.parseIP('192.168.1.37')), '11000000.10101000.00000001.00100101');

// ---- Private or public
const k = ip => N.kind(N.parseIP(ip))[0];
['10.0.0.1', '172.16.0.1', '172.31.255.254', '192.168.0.1'].forEach(ip => assert.equal(k(ip), 'Private', ip));
['172.15.0.1', '172.32.0.1', '8.8.8.8', '203.0.114.10', '11.0.0.1', '192.169.0.1'].forEach(ip => assert.equal(k(ip), 'Public', ip));
assert.equal(k('127.0.0.1'), 'Loopback'); assert.equal(k('169.254.3.4'), 'Link-local'); assert.equal(k('224.0.0.5'), 'Multicast');
assert.equal(k('255.255.255.255'), 'Broadcast'); assert.equal(k('203.0.113.10'), 'Documentation'); assert.equal(k('0.0.0.0'), 'Reserved');

// ---- Challenge levels: 300 seeded questions per level, every answer accepted by the tool's own checker
const lcg = s => () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296;
const seen = new Set();
const maskOf = p => [0, 1, 2, 3].map(i => parseInt(('1'.repeat(p) + '0'.repeat(32 - p)).slice(i * 8, i * 8 + 8), 2)).join('.');
for (const lv of [1, 2, 3]) {
  const rng = lcg(lv * 31 + 5);
  for (let i = 0; i < 300; i++) {
    const q = N.makeQ(lv, rng); seen.add(q.kind);
    assert.ok(!/NaN|undefined|Infinity/.test(q.text + q.answer + q.explain), JSON.stringify(q));
    assert.ok(N.check(q, q.answer), JSON.stringify(q));
    assert.ok(!N.check(q, q.type === 'yn' ? (q.answer === 'yes' ? 'no' : 'yes') : q.type === 'ip' ? '1.2.3.4' : String(+q.answer + 1)), JSON.stringify(q));
    let m;   // independent re-working of Hard answers from the question text
    if (q.kind === 'hmask') assert.equal(q.answer, maskOf(+q.text.match(/\/(\d+)/)[1]));
    if (q.kind === 'hsplit') { m = q.text.match(/192\.168\.(\d+)\.0\/24 is split into (\d+) .* number (\d+)/); assert.equal(q.answer, `192.168.${m[1]}.${(m[3] - 1) * 256 / m[2]}`); }
    if (q.kind === 'hprefix') { const n = +q.text.match(/least (\d+)/)[1]; let p = 30; while (2 ** (32 - p) - 2 < n) p--; assert.equal(q.answer, String(p)); }
  }
}
assert.deepEqual([...seen].sort(), ['bc', 'ebits', 'enet', 'hlast', 'hmask', 'hosts', 'hprefix', 'hsame', 'hsplit', 'net']);
// Hand-worked Hard cases
assert.equal(maskOf(27), '255.255.255.224'); assert.equal(N.str(N.mask(27)), '255.255.255.224');
assert.equal(N.str(N.calc(N.parseIP('192.168.5.77'), 26).last), '192.168.5.126');   // 77 is in 64–127; broadcast .127
const yn = { type: 'yn', answer: 'no' }; assert.ok(N.check(yn, ' No ') && N.check(yn, 'n') && !N.check(yn, 'yes'));
// 10.0.0.200 and 10.0.1.5 under /23 are both in 10.0.0.0/23; under /24 they are not
assert.equal(N.calc(N.parseIP('10.0.0.200'), 23).network, N.calc(N.parseIP('10.0.1.5'), 23).network);
assert.notEqual(N.calc(N.parseIP('10.0.0.200'), 24).network, N.calc(N.parseIP('10.0.1.5'), 24).network);
console.log('network ok');

// Printable worksheet questions (TT.qmakers): plain text, clean, safe pictures.
{
  const QM = globalThis.TT.qmakers["network"], tag = /<\/?[a-z][^>]*>/i, bad = /NaN|undefined|Infinity/;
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
    assert.ok(n >= 160, 'network level ' + lv + ': ' + n + ' printable');
  }
}
console.log('network worksheet checks passed');
