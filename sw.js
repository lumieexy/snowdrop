// Keeps the site's pages for lessons with no internet. Only registered after a tutor presses "Keep on this device" (tutor-app/offline.ts).
// The internet always comes first, so an online page is never an old one. offline.mjs fills in the two lines below for each release.
const NAME = 'snow-dev';
const FILES = [];
const FONTS = 'https://fonts.googleapis.com/', FONT_FILES = 'https://fonts.gstatic.com/';
const FAR = FILES.filter(f => f.startsWith('https:'));

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(NAME);
  const add = async u => { const r = await fetch(u, { cache: 'no-cache' }); if (!r.ok) throw new Error(u + ' ' + r.status); await c.put(u, r); };
  await Promise.all(FILES.filter(u => !u.startsWith(FONTS)).map(add));
  // Plain fonts are fine without internet, so these may fail.
  await Promise.all(FILES.filter(u => u.startsWith(FONTS)).map(async u => {
    await add(u);
    const css = await (await c.match(u)).text();
    await Promise.all([...css.matchAll(/\/\* latin \*\/[^}]*url\(([^)]+)\)/g)].map(m => add(m[1])));
  })).catch(() => {});
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('snow-') && k !== NAME) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), here = u.origin === location.origin;
  if (e.request.method !== 'GET' || (here ? u.pathname.startsWith('/api/') : !FAR.includes(u.href) && !u.href.startsWith(FONT_FILES))) return;
  e.respondWith((async () => {
    const kept = await caches.match(e.request, { cacheName: NAME, ignoreSearch: here, ignoreVary: true }); // not caches.open: that would bring back a removed one
    if (kept && (!here || u.pathname.startsWith('/joined/'))) return kept; // these never change under the same name
    const net = fetch(e.request);
    if (kept) {
      const slow = new Promise(r => setTimeout(r, 5000, kept)); // connected, but nothing comes through
      return Promise.race([net.then(r => r.ok ? r : kept, () => kept), slow]);
    }
    try { return await net; } catch (err) {
      const tool = e.request.mode === 'navigate' && u.pathname.match(/^\/t\/([\w-]+)\/$/);
      if (tool) return Response.redirect('/#t/' + tool[1]);
      throw err;
    }
  })());
});
