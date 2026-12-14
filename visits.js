// Anonymous page counts: sends only the page id ("home" or a tool id), once per page per tab session.
// No cookies; sessionStorage just remembers which pages this tab already counted. Only the live site counts.
(function () {
  try {
    if (location.hostname !== 'snowdrop-learning.netlify.app') return;
    const count = () => {
      try {
        const m = location.hash.match(/^#t\/([\w-]+)/);
        const page = m ? m[1] : 'home', key = 'visit:' + page;
        if (!/^[a-z0-9-]{1,40}$/.test(page) || sessionStorage.getItem(key)) return;
        sessionStorage.setItem(key, '1');
        navigator.sendBeacon('https://diligent-mouse-856.ap-southeast-2.convex.site/hit', new Blob([page], { type: 'text/plain' }));
      } catch (e) { /* counting must never break the page */ }
    };
    addEventListener('hashchange', count);
    count();
  } catch (e) { /* same */ }
})();
