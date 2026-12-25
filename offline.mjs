// node offline.mjs <release>/public   Run last, after the tutor room is copied in: writes sw.js with the list of files to keep.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const pub = process.argv[2], all = readdirSync(pub, { recursive: true, withFileTypes: true }).filter(f => f.isFile()).map(f => join(f.parentPath, f.name).slice(pub.length === 0 ? 0 : join(pub, '/').length).replace(/\\/g, '/'));
const home = readFileSync(join(pub, 'index.html'), 'utf8');
// Not kept: one page for each tool (the home page opens them all), the single files that are already in joined/, and the 7 MB of Chinese stroke data.
const skip = f => /^(t|tools|vendor\/hanzi-writer\/data)\//.test(f) || /^(_headers|robots\.txt|sitemap\.xml|sw\.js)$/.test(f) || /LICENSE/.test(f) || (/^[\w-]+\.js$/.test(f) && !home.includes(`"${f}"`));
const near = all.filter(f => !skip(f)).sort();
for (const f of ['index.html', 'tutor/assets/home.js', 'site.css', 'expert-missions.json']) if (!near.includes(f)) throw new Error('missing ' + f);
if (near.filter(f => f.startsWith('joined/')).length !== 1) throw new Error('expected one joined script');
const far = [...home.matchAll(/(?:src|href)="(https:\/\/(?:cdnjs\.cloudflare\.com|fonts\.googleapis\.com)\/[^"]+)"/g)].map(m => m[1].replace(/&amp;/g, '&'));
const hash = createHash('sha256').update(far.join()); for (const f of near) hash.update(f).update(readFileSync(join(pub, f)));
const src = readFileSync(new URL('sw.js', import.meta.url), 'utf8');
const files = [...near.map(f => '/' + f.replace(/(^|\/)index\.html$/, '$1')), ...far];
const out = src.replace("const NAME = 'snow-dev';", `const NAME = 'snow-${hash.update(src).digest('hex').slice(0, 16)}';`).replace('const FILES = [];', `const FILES = ${JSON.stringify(files)};`);
if (out.includes('snow-dev') || out.includes('FILES = []')) throw new Error('sw.js was not filled in');
writeFileSync(join(pub, 'sw.js'), out);
console.log(`sw.js keeps ${files.length} files, ${(near.reduce((n, f) => n + readFileSync(join(pub, f)).length, 0) / 1e6).toFixed(1)} MB before packing`);
