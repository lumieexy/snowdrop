// Checks for the Pressure on solids working (tools/density.js): node checks/pressure.js
const assert = require('assert');
require('../app.js');
require('../tools/density.js');
const T = globalThis.TT;

// Decimal places of every number in a working line (HTML tags and superscripts are not counted).
const decimals = s => (s.replace(/<[^>]+>/g, ' ').match(/\d+(?:\.\d+)?/g) || []).map(n => (n.split('.')[1] || '').length);
const check = (lines) => { for (const line of lines) for (const d of decimals(line)) assert.ok(d <= 4, 'too many decimal places: ' + line); };

// Brick: each face (the brick's 20 × 10, 20 × 5 and 10 × 5 cm faces)
const faces = [[0.2, 0.1], [0.2, 0.05], [0.1, 0.05]];
for (const [a, b] of faces) check(T.brickWork(a, b, 'note'));
assert.match(T.brickWork(0.2, 0.1, 'note')[2].replace(/<[^>]+>/g, ''), /40 ÷ 0\.02 = 2,000 Pa/);
// Sharp and blunt knife for every push the slider allows
for (let F = 10; F <= 100; F += 5) check(T.knifeWork(F));
assert.match(T.knifeWork(50)[0].replace(/<[^>]+>/g, ''), /50 ÷ \(1 × 10⁻⁵\) = 5,000,000 Pa/);
console.log('pressure ok');
