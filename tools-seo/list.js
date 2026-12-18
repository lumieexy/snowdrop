// Used by build.py: node tools-seo/list.js <public dir>  ->  JSON list of the tools that public page registers.
// Loads the same local scripts the public index.html loads, in order, like test.js does.
const fs = require('fs'), path = require('path');
const dir = path.resolve(process.argv[2]);
const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
for (const [, src] of html.matchAll(/<script src="([^"]+)"/g)) {
  if (/^(https?:)?\/\//.test(src) || src.startsWith('/')) continue;
  try { require(path.join(dir, src)); } catch (e) { /* page-only script (needs a browser); its tools still register before it fails */ }
}
const T = globalThis.TT || { tools: {} };
const out = Object.entries(T.tools).filter(([id]) => !['lessons', 'paper'].includes(id)).map(([id, t]) => ({
  id, name: t.name, subject: t.subject, level: t.level, blurb: t.blurb || '',
  // shortcut: a level switch called from a helper outside mount() is missed; then the description just skips that line.
  levels: !!t.levels || typeof t.mount === 'function' && t.mount.toString().includes('levelSel'),
}));
process.stdout.write(JSON.stringify(out));
