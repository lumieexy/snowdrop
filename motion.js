// Smooth motion for every tool. Tools redraw by replacing their SVG markup, which jumps. TT.motion(host) watches a
// tool and, after each redraw, slides the new shapes from where the old ones were. Tools need no changes.
// Optional: data-k="name" on a shape says which old shape it is, so sorted bars trade places instead of resizing.
(TT => {
  const NUM = /-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi;
  const GEO = ['x', 'y', 'x1', 'y1', 'x2', 'y2', 'cx', 'cy', 'r', 'rx', 'ry', 'width', 'height', 'd', 'points', 'transform', 'opacity'];

  // A function from 0..1 to the attribute's value between a and b, or null when they cannot be blended.
  const tween = (a, b, name) => {
    if (a === b || a == null || b == null) return null;
    const A = a.match(NUM), B = b.match(NUM);
    if (!A || !B || A.length !== B.length || B.length > 4000) return null;
    const gaps = b.split(NUM), blank = s => s.replace(/[\s,]+/g, ' ').trim();
    if (a.split(NUM).some((s, i) => blank(s) !== blank(gaps[i]))) return null;
    const from = A.map(Number), to = B.map(Number), fixed = new Set();
    if (name === 'd' && /a/i.test(b)) { // an arc's two flags are 0 or 1 and must never be blended
      let i = 0;
      for (const seg of b.match(/[a-z][^a-z]*/gi) || []) {
        const n = (seg.match(NUM) || []).length;
        if (/^a/i.test(seg)) { if (n % 7) return null; for (let j = 0; j < n; j += 7) { fixed.add(i + j + 3); fixed.add(i + j + 4); } }
        i += n;
      }
      for (const j of fixed) if (from[j] !== to[j]) return null;
    }
    if (name === 'transform' && /^\s*rotate/.test(b)) from[0] = to[0] - ((to[0] - from[0] + 540) % 360 + 360) % 360 + 180; // the short way round
    return t => t >= 1 ? b : gaps[0] + to.map((v, i) => (fixed.has(i) ? v : +(from[i] + (v - from[i]) * t).toFixed(3)) + gaps[i + 1]).join('');
  };

  // Match old children to new ones: by data-k first, then same tags from the front and from the back.
  // When shapes were added or removed they must look alike too, or a nucleus would turn into something else.
  const match = (olds, news, pairs, fresh) => {
    const look = e => ['class', 'fill', 'stroke', 'stroke-dasharray', 'style'].map(a => e.getAttribute(a)).join('|'), key = e => e.getAttribute('data-k');
    const byKey = new Map(olds.filter(key).map(o => [o.nodeName + key(o), o])), hit = (o, n) => { pairs.push([o, n]); match([...o.children], [...n.children], pairs, fresh); };
    for (const n of news.filter(key)) { const o = byKey.get(n.nodeName + key(n)); if (o) hit(o, n); else fresh.push(n); }
    const O = olds.filter(e => !key(e)), N = news.filter(e => !key(e));
    const same = (o, n) => o.nodeName === n.nodeName && (O.length === N.length || look(o) === look(n));
    let i = 0, e = 0;
    while (i < O.length && i < N.length && same(O[i], N[i])) { hit(O[i], N[i]); i++; }
    while (e < O.length - i && e < N.length - i && same(O[O.length - 1 - e], N[N.length - 1 - e])) { hit(O[O.length - 1 - e], N[N.length - 1 - e]); e++; }
    fresh.push(...N.slice(i, N.length - e));
  };
  TT.motionCore = { tween, match };
  if (typeof document === 'undefined') return;

  const MS = 380, BUSY = 140; // redraws closer together than BUSY ms are a drag or a running animation: leave those alone
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ease = t => 1 - (1 - t) ** 3;
  const fade = (e, from, ms) => { if (e.animate) e.animate([{ opacity: from, offset: 0 }], { duration: ms, easing: 'ease-out' }); };
  const mine = new WeakMap(); // shape -> the attribute values this file wrote last, to tell them from the tool's own

  // jobs: [{ n: shape, a: attribute, f: blend }]
  const run = (svg, jobs) => {
    if (!jobs.length) return;
    // A tool may set an attribute itself while we are moving it; then the tool's value wins and that job ends.
    const put = t => {
      for (const j of jobs) {
        if (j.off) continue;
        if (j.last !== undefined && j.n.getAttribute(j.a) !== j.last) { j.off = true; continue; }
        j.last = j.f(t);
        if (!mine.has(j.n)) mine.set(j.n, {});
        mine.get(j.n)[j.a] = j.last;
        j.n.setAttribute(j.a, j.last);
      }
    };
    // The pop-out player is another window, and this one's frames pause when it is hidden, so use the picture's own window.
    const win = svg.ownerDocument.defaultView || window, t0 = win.performance.now();
    const tick = () => {
      const t = svg.isConnected ? (win.performance.now() - t0) / MS : 1;
      if (t >= 1) return put(1);
      put(ease(t)); win.requestAnimationFrame(tick);
    };
    put(0); win.requestAnimationFrame(tick);
  };

  const redraw = (svg, olds, news) => {
    const pairs = [], fresh = [];
    match(olds, news, pairs, fresh);
    if (pairs.length + fresh.length > 900) return;
    if (fresh.length > pairs.length) return fade(svg, .35, 260); // a different picture: one soft fade, not shapes turning into other shapes
    fresh.forEach(e => fade(e, 0, 300));
    const jobs = [];
    for (const [o, n] of pairs) for (const a of GEO) {
      const f = tween(o.getAttribute(a), n.getAttribute(a), a);
      if (f) jobs.push({ n, a, f });
    }
    run(svg, jobs);
  };

  const els = list => [...list].filter(n => n.nodeType === 1);
  const svgs = list => els(list).flatMap(n => n.nodeName === 'svg' ? [n] : [...n.querySelectorAll('svg')]);
  TT.motion = host => {
    const last = new WeakMap(), now = () => performance.now(); // when each part of the tool last changed
    const busy = e => { const t = now(), b = t - (last.get(e) ?? -1e9) < BUSY; last.set(e, t); return b; };
    new MutationObserver(recs => {
      const parts = new Map(), moves = new Map();
      for (const r of recs) {
        if (!r.target.isConnected) continue;
        if (r.type === 'attributes') {
          if (!r.target.ownerSVGElement) continue;
          const m = moves.get(r.target) || moves.set(r.target, {}).get(r.target);
          if (!(r.attributeName in m)) m[r.attributeName] = r.oldValue;
        } else {
          const p = parts.get(r.target);
          if (p) p.now = r.addedNodes; else parts.set(r.target, { old: r.removedNodes, now: r.addedNodes });
        }
      }
      const sets = new Map(); // svg -> jobs, for shapes the tool moved by setting an attribute
      for (const [n, m] of moves) {
        const own = mine.get(n) || {}, changed = Object.keys(m).filter(a => n.getAttribute(a) !== own[a]);
        if (!changed.length || busy(n) || calm()) continue;
        for (const a of changed) {
          const f = tween(m[a], n.getAttribute(a), a), svg = n.ownerSVGElement;
          if (f) (sets.get(svg) || sets.set(svg, []).get(svg)).push({ n, a, f });
        }
      }
      for (const [svg, jobs] of sets) run(svg, jobs);
      for (const [target, p] of parts) {
        if (busy(target) || calm() || !p.old.length || !p.now.length) continue;
        const svg = target.closest('svg'), olds = els(p.old), news = els(p.now).filter(e => e.isConnected);
        if (svg) { redraw(svg, olds, news); continue; }
        const o = svgs(olds), n = svgs(news);
        if (n.length) { if (o.length === n.length) n.forEach((s, i) => { if (s.getAttribute('viewBox') === o[i].getAttribute('viewBox')) redraw(s, els(o[i].children), els(s.children)); }); continue; }
        // Ordinary page parts (coins, digits, table rows): only the ones that changed fade in.
        const was = new Set(olds.map(e => e.outerHTML)), changed = news.filter(e => !was.has(e.outerHTML));
        if (changed.length <= 40) changed.forEach(e => fade(e, .3, 280));
      }
    }).observe(host, { childList: true, subtree: true, attributes: true, attributeOldValue: true, attributeFilter: GEO });
  };
})(globalThis.TT = globalThis.TT || {});
