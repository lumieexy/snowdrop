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
console.log('network ok');
