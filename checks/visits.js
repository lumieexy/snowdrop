// Checks for visits.js: which page id is sent, once per tab session, and only on the live site.
const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const code = fs.readFileSync(path.join(__dirname, '..', 'visits.js'), 'utf8');

function load(hostname, hash) {
  const sent = [], store = {}, handlers = [];
  const win = {
    location: { hostname, hash },
    sessionStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; } },
    navigator: { sendBeacon: (url, blob) => { sent.push({ url, blob }); return true; } },
    Blob: class { constructor(parts, opts) { this.text = parts.join(''); this.type = opts.type; } },
    addEventListener: (ev, fn) => { if (ev === 'hashchange') handlers.push(fn); },
  };
  vm.runInNewContext(code, win);
  const go = h => { win.location.hash = h; handlers.forEach(f => f()); };
  return { pages: () => sent.map(s => s.blob.text), sent, go };
}

// Live site: home first, then each tool once; repeats in the same tab are not counted again.
const live = load('snowdrop-learning.netlify.app', '');
live.go('#t/fractions'); live.go('#t/fractions/step/2'); live.go(''); live.go('#about'); live.go('#t/periodic-118');
live.go('#t/Bad_Id'); // not a valid id: nothing sent
assert.deepStrictEqual(live.pages(), ['home', 'fractions', 'periodic-118']);
assert.strictEqual(live.sent[0].url, 'https://diligent-mouse-856.ap-southeast-2.convex.site/hit');
assert.strictEqual(live.sent[0].blob.type, 'text/plain');

// Opening straight on a tool counts that tool.
assert.deepStrictEqual(load('snowdrop-learning.netlify.app', '#t/graph').pages(), ['graph']);

// Anywhere else (local tests, previews, the tutor area elsewhere) sends nothing.
for (const host of ['localhost', '127.0.0.1', 'deploy-preview-3--snowdrop-learning.netlify.app']) {
  const other = load(host, '#t/fractions'); other.go('');
  assert.deepStrictEqual(other.pages(), []);
}

// A broken browser API never throws out of visits.js.
assert.doesNotThrow(() => vm.runInNewContext(code, { location: { hostname: 'snowdrop-learning.netlify.app', hash: '' }, addEventListener() {} }));
