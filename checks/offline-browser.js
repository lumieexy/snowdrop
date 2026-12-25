// Lessons with no internet, on a private copy. Run directly, not from test.js (it needs Microsoft Edge):
//   PW=<file that loads playwright-core> node checks/offline-browser.js <release>/public <data.json> <test password file> [next release/public]
// The server is really stopped. With a second release it also checks that a new version takes over from the old one.
if (require.main !== module) return;
const assert = require('assert'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const { chromium } = require(process.env.PW || 'playwright-core'), [site, data, pwFile, next] = process.argv.slice(2), PORT = 8793, B = 'http://localhost:' + PORT;
let srv;
const up = dir => new Promise((ok, no) => { srv = spawn(process.execPath, [path.join(__dirname, '..', 'dist-api', 'dev.mjs'), dir, data, PORT]); srv.stdout.on('data', d => /ready/.test(d) && ok()); srv.stderr.on('data', d => process.stderr.write(d)); srv.on('exit', c => c && no(new Error('server ' + c))); });
const down = () => new Promise(r => { srv.once('exit', r); srv.kill(); });
const PASS = fs.readFileSync(pwFile, 'utf8').trim(), G2 = 'lumi-2026-12-22-g2';
(async () => {
  const live = fs.mkdtempSync(path.join(require('os').tmpdir(), 'offline-')), put = dir => { fs.rmSync(live, { recursive: true, force: true }); fs.cpSync(dir, live, { recursive: true }); };
  put(site); await up(live);
  const b = await chromium.launch({ channel: 'msedge', headless: true });
  for (const who of ['owner', 'tutor']) {
    const c = await b.newContext({ viewport: { width: 1180, height: 820 } }), p = await c.newPage(), errs = [];
    p.setDefaultTimeout(60000); p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept());
    const signIn = async () => { await p.goto(B + '/tutor/'); await p.locator('input[type=email]').fill(who + '@x.test'); await p.locator('input[type=password]').fill(PASS); await p.keyboard.press('Enter'); await p.locator('.room-tabs').waitFor(); };
    const state = () => p.evaluate(async () => ({ list: localStorage.getItem('snow-kept'), sw: (await navigator.serviceWorker.getRegistrations()).length, caches: (await caches.keys()).filter(k => k.startsWith('snow-')), rows: await new Promise(ok => { const r = indexedDB.open('snow-kept', 1); r.onupgradeneeded = () => r.result.createObjectStore('answers'); r.onsuccess = () => { const q = r.result.transaction('answers').objectStore('answers').getAllKeys(); q.onsuccess = () => { r.result.close(); ok(q.result); }; }; }) }));
    const openCourse = async () => {
      if (who === 'owner') { await p.getByRole('tab', { name: 'Pre-made lesson plans' }).click(); await p.locator('.home-room select').first().selectOption(G2); }
      else { await p.getByRole('tab', { name: 'Lesson settings' }).click(); const d = p.locator('.home-room div', { has: p.locator('> details > summary', { hasText: 'topics' }) }).filter({ hasText: 'G2' }).last(); await d.locator('> details > summary').click(); }
    };
    await signIn(); assert.equal((await state()).sw, 0, 'nothing is kept until asked');
    await openCourse(); const t0 = Date.now(); await p.getByRole('button', { name: 'Keep on this device for no internet' }).click();
    await p.getByText('Done. You can teach this course').waitFor();
    const s = await state(); assert(s.rows.filter(k => k.startsWith('lessons:topicInfo')).length >= 82, s.rows.length); assert(!s.rows.some(k => !/^(users:me|lessons:(list(My|)Courses|listCoursesForOwner|courseT|topicInfo))/.test(k)), 'only lessons');
    console.log(who, 'kept in', Date.now() - t0, 'ms;', s.rows.length, 'answers', s.caches);
    if (next) { // a new release goes out while the copy is kept
      put(next); await p.goto(B + '/'); await p.waitForTimeout(5000); const now = await state();
      assert.equal(now.caches.length, 1); assert.notDeepEqual(now.caches, s.caches, 'the new version took over'); assert.equal(now.rows.length, s.rows.length);
    }
    // ---- the server is gone and so is everything outside
    await down(); await c.setOffline(true); errs.length = 0;
    await p.goto(B + '/'); await p.locator('.room-tabs').waitFor(); await p.getByText('No internet. Only courses kept').waitFor();
    await openCourse(); const topics = p.locator('.home-room details:has(> summary)').filter({ hasText: '(Advanced)' }); await topics.first().waitFor();
    const dens = p.locator('.home-room details', { has: p.locator('> summary', { hasText: 'Density (Advanced)' }) }).last(); await dens.locator('> summary').click(); await dens.getByText('Main ideas').first().waitFor();
    await dens.getByRole('button', { name: /^open|^try/i }).first().click(); await p.waitForTimeout(1500); const tool = await dens.locator('canvas, svg, input[type=range]').count(); assert(tool > 0, 'the tool shows');
    await dens.getByRole('button', { name: /slides/i }).first().click(); await p.waitForTimeout(2500); await p.screenshot({ path: path.join(path.dirname(pwFile), `offline-${who}.png`) });
    assert(await p.evaluate(() => document.body.innerText.includes('Density')), 'slides open');
    await p.goto(B + '/t/ph/'); await p.waitForTimeout(1500); assert(p.url().endsWith('/#t/ph'), p.url()); assert(await p.evaluate(() => !!window.TT?.tools?.ph));
    assert.deepEqual(errs, []);
    // ---- back: the server decides again
    await up(live); await c.setOffline(false); await p.goto(B + '/'); await p.waitForTimeout(4000);
    // The test server forgets who was signed in, which is the same as a session that ended: the copy must go.
    await p.waitForTimeout(2500); let z = await state(); assert.equal(z.list, null); assert.deepEqual([z.rows.length, z.sw, z.caches.length], [0, 0, 0], 'an ended sign-in clears the lessons');
    // ---- signing out clears it too
    await signIn(); await openCourse(); await p.getByRole('button', { name: 'Keep on this device for no internet' }).click(); await p.getByText('Done. You can teach').waitFor();
    await p.locator('.room-out').click(); await p.waitForTimeout(2000); z = await state(); assert.deepEqual([z.list, z.rows.length, z.sw, z.caches.length], [null, 0, 0, 0], 'signing out clears the lessons');
    console.log(who, 'ok'); await c.close(); put(site);
  }
  await b.close(); await down(); fs.rmSync(live, { recursive: true, force: true }); console.log('offline: ok');
})().catch(e => { console.log(e.stack); srv?.kill(); process.exit(1); });
