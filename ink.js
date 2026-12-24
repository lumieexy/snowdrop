// Draw on top of any tool. TT.ink(host) adds a bar with a Draw button to a mounted tool.
// Notes are drawn on a canvas that sits over the tool and scrolls with it. Their points are stored relative to the
// tool's width, so they keep their place when the tool is resized or the iPad is rotated. Notes last while the tool is
// open: they are not saved or sent anywhere. Plain JS, no dependencies, styles itself: safe to bundle into other pages.
// Two menus while drawing: the tool (pen, dotted pen, straight line, dotted line, arrow, highlighter) and its colour.
// Pen and highlighter each remember their own colour. Escape closes an open menu first.
(TT => {
  const MAX_PX = 16e6; // Safari's canvas limit is 16.7 million pixels
  // Same lists as board.js and tutor-app/slideDraw.ts. 'ink' = the page's text colour, so the black pen works in dark theme.
  const COLOURS = [['ink', 'Black'], ['#6b7280', 'Grey'], ['#c81e1e', 'Red'], ['#ea580c', 'Orange'], ['#8a4b16', 'Brown'], ['#15803d', 'Green'], ['#0891b2', 'Light blue'], ['#1d4ed8', 'Blue'], ['#7c3aed', 'Purple'], ['#db2777', 'Pink']];
  const LIGHTS = [['#facc15', 'Yellow'], ['#4ade80', 'Green'], ['#38bdf8', 'Blue'], ['#f472b6', 'Pink'], ['#fb923c', 'Orange'], ['#c084fc', 'Purple']];
  const TOOLS = [['pen', 'Pen'], ['dots', 'Dotted pen'], ['line', 'Straight line'], ['dline', 'Dotted line'], ['arrow', 'Arrow'], ['hl', 'Highlighter']];
  const lined = k => k === 'line' || k === 'dline' || k === 'arrow';
  const dotted = k => k === 'dots' || k === 'dline';
  const CSS = `
    .ink-host{position:relative}
    .ink-cv{position:absolute;left:0;top:0;width:100%;z-index:4;pointer-events:none;touch-action:none}
    .ink-cv.on{pointer-events:auto;cursor:crosshair}
    /* The slot always takes the same 44 px, so opening, drawing and Done never move the tool's picture. */
    .ink-slot{height:44px;position:relative;z-index:6}
    .lq-card>summary{position:relative}
    .ink-slot.in-sum{position:absolute;right:0;top:0;height:44px;width:max-content;z-index:6}
    .ink-bar{display:flex;flex-wrap:nowrap;gap:6px;align-items:center;height:44px}
    /* While drawing the full toolbar floats over the page, above the drawing, and may wrap. */
    .ink-bar.float{position:fixed;left:8px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom,0px));height:auto;flex-wrap:wrap;z-index:50;padding:8px;background:var(--bg,#fff);color:var(--ink,#14161f);border:2px solid var(--line,#cdd3e0);border-radius:14px;box-shadow:0 4px 18px rgba(0,0,0,.25)}
    .ink-bar button{min-height:44px;min-width:44px;padding:6px 12px;font:700 14px Nunito,sans-serif;border-radius:10px;border:2px solid var(--line,#cdd3e0);background:var(--soft,#f2f4f9);color:var(--ink,#14161f);cursor:pointer}
    .ink-bar button[aria-pressed="true"]{outline:3px solid var(--blue,#2f54eb);outline-offset:1px}
    .ink-bar button:disabled{opacity:.45;cursor:default}
    .ink-bar .ink-dot{display:inline-block;width:12px;height:12px;border-radius:50%;margin-right:6px;vertical-align:-1px;border:1px solid #14161f}
    /* Menus open above the bar, inside it, so they never leave the screen. */
    .ink-menu{position:absolute;left:0;width:max-content;max-width:100%;bottom:calc(100% + 6px);z-index:60;display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:6px;max-height:60vh;overflow:auto;background:var(--bg,#fff);color:var(--ink,#14161f);border:2px solid var(--line,#cdd3e0);border-radius:14px;box-shadow:0 6px 24px rgba(0,0,0,.25)}
    .ink-menu[hidden]{display:none}
    .ink-menu button{justify-content:flex-start;text-align:left;white-space:nowrap;min-width:0}
    .ink-menu [data-ink-set][hidden]{display:none}
    .ink-bar .ink-menu button[data-ink-set]{font-weight:600}
    @media print{.ink-bar,.ink-cv{display:none!important}}
  `;
  let styled = false;
  const style = () => { if (styled) return; styled = true; const s = document.createElement('style'); s.id = 'ink-css'; s.textContent = CSS; document.head.append(s); };

  TT.ink = host => {
    style();
    host.classList.add('ink-host');
    const bar = document.createElement('div');
    bar.className = 'ink-bar'; bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', 'Drawing on this tool');
    const swatch = c => c === 'ink' ? 'currentColor' : c;
    bar.innerHTML = `<button type="button" data-ink="draw" aria-pressed="false">Draw</button>
      <button type="button" data-ink="tool" aria-haspopup="true" aria-expanded="false" hidden></button>
      <button type="button" data-ink="col" aria-haspopup="true" aria-expanded="false" hidden></button>
      <button type="button" data-ink="er" aria-pressed="false" hidden>Rubber</button>
      <button type="button" data-ink="undo">Undo</button><button type="button" data-ink="clear">Clear notes</button>
      <button type="button" data-ink="done">Done</button>
      <div class="ink-menu" data-ink-menu="tool" role="group" aria-label="Drawing tool" hidden>${TOOLS.map(([k, n]) => `<button type="button" data-ink-k="${k}" aria-pressed="false">${n}</button>`).join('')}</div>
      <div class="ink-menu" data-ink-menu="col" role="group" aria-label="Colour" hidden>${COLOURS.map(([c, n]) => `<button type="button" data-ink-set="pen" data-ink-c="${c}" aria-pressed="false"><span class="ink-dot" style="background:${swatch(c)}"></span>${n}</button>`).join('')}${LIGHTS.map(([c, n]) => `<button type="button" data-ink-set="hl" data-ink-c="${c}" aria-pressed="false"><span class="ink-dot" style="background:${c}"></span>${n}</button>`).join('')}</div>`;
    const cv = document.createElement('canvas');
    cv.className = 'ink-cv'; cv.setAttribute('aria-hidden', 'true');
    // The bar sits in a slot of fixed height. In a lesson the slot goes at the right end of the "Questions" summary line
    // instead, so it takes no extra height there either. The canvas belongs to the tool's own element, below the question card.
    const slot = document.createElement('div'); slot.className = 'ink-slot'; slot.append(bar);
    const sum = host.closest('.has-lq')?.querySelector('.lq-card > summary');
    if (sum) { sum.querySelector('.ink-slot')?.remove(); slot.classList.add('in-sum'); sum.append(slot); } else host.prepend(slot);
    host.inkBar = bar;
    host.append(cv);
    const ctx = cv.getContext('2d');
    const btn = a => bar.querySelector(`[data-ink="${a}"]`);
    const menus = { tool: bar.querySelector('[data-ink-menu="tool"]'), col: bar.querySelector('[data-ink-menu="col"]') };
    const menuItems = [...bar.querySelectorAll('[data-ink-k], [data-ink-c]')];

    let on = false, tool = 'pen', col = { pen: 'ink', hl: LIGHTS[0][0] }, strokes = [], undo = [], cur = null, pid = null, snap = null, W = 0, H = 0, O = 0, dpr = 1, two = null;
    const touches = new Map();
    const color = c => c === 'ink' ? getComputedStyle(cv).color : c;

    // The canvas covers the whole tool. Points are stored from an origin: the top of the tool's main picture (its largest
    // visible svg or canvas, at least 150 x 80 px, not in a button). Anything that moves above the picture moves the notes
    // with it. With no picture, the origin is the top of the tool.
    const origin = () => {
      const box = host.getBoundingClientRect(); let best = 0, y = 0;
      host.querySelectorAll('svg, canvas').forEach(el => {
        if (el === cv || el.closest('button, .ink-bar, .ink-slot')) return;
        const r = el.getBoundingClientRect(), area = r.width * r.height;
        if (r.width >= 150 && r.height >= 80 && area > best) { best = area; y = r.top - box.top - host.clientTop; }
      });
      return Math.max(0, Math.round(y));
    };
    // Size the canvas to the tool. Height follows the tool's full height; dpr drops if needed to stay under Safari's limit.
    const size = () => {
      const w = host.clientWidth, h = Math.max(host.scrollHeight, host.clientHeight);
      if (!w || !h) return;
      O = origin();
      W = w; H = h; dpr = Math.min(window.devicePixelRatio || 1, Math.sqrt(MAX_PX / (w * h)));
      cv.style.top = '0px';
      cv.style.height = h + 'px';
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      paint();
    };
    // Apply the stroke's look to the canvas (rubber removes ink, highlighter is see-through, pens are solid).
    const look = s => {
      ctx.lineCap = ctx.lineJoin = 'round';
      if (s.k === 'er') { ctx.globalCompositeOperation = 'destination-out'; ctx.strokeStyle = '#000'; ctx.lineWidth = 22; }
      else if (s.k === 'hl') { ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = color(s.c); ctx.globalAlpha = 0.45; ctx.lineWidth = 18; }
      else {
        ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = color(s.c); ctx.lineWidth = dotted(s.k) ? 4 : 3;
        if (dotted(s.k)) ctx.setLineDash([0.1, 9]);
      }
    };
    // Points are stored as fractions of the tool's width; line widths are in screen pixels, so they stay the same size.
    // Lines and arrows keep two points (start, and where the finger is now), so they stay straight.
    const path = (s, pts) => {
      ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); look(s);
      const P = q => [q[0] * W, q[1] * W + O];
      ctx.beginPath();
      if (lined(s.k)) {
        const a = P(pts[0]), b = P(pts[1] || pts[0]);
        ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]);
        if (s.k === 'arrow' && pts[1]) {
          const g = Math.atan2(b[1] - a[1], b[0] - a[0]);
          ctx.moveTo(b[0] - 16 * Math.cos(g - 0.5), b[1] - 16 * Math.sin(g - 0.5)); ctx.lineTo(b[0], b[1]);
          ctx.lineTo(b[0] - 16 * Math.cos(g + 0.5), b[1] - 16 * Math.sin(g + 0.5));
        }
      } else {
        pts.forEach((q, i) => { const [x, y] = P(q); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
        if (pts.length === 1) { const [x, y] = P(pts[0]); ctx.lineTo(x + 0.01, y); }
      }
      ctx.stroke(); ctx.restore();
    };
    const seg = (s, a, b) => path(s, [a, b]);
    const paint = () => { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); strokes.forEach(s => path(s, s.p)); };

    // Bar: show what can be pressed right now. Clear and Undo appear whenever there is something to act on, in both states.
    const upd = () => {
      const pc = tool === 'hl' ? 'hl' : 'pen';
      btn('draw').hidden = on; btn('done').hidden = !on;
      btn('tool').hidden = !on; btn('col').hidden = !on; btn('er').hidden = !on;
      btn('tool').textContent = (TOOLS.find(([k]) => k === tool) || TOOLS[0])[1] + ' ▾';
      btn('col').innerHTML = `<span class="ink-dot" style="background:${swatch(tool === 'hl' ? col.hl : col.pen)}"></span>Colour ▾`;
      btn('er').setAttribute('aria-pressed', String(on && tool === 'er'));
      btn('undo').hidden = !undo.length; btn('clear').hidden = !strokes.length;
      btn('draw').setAttribute('aria-pressed', String(on));
      menuItems.forEach(b => {
        if (b.dataset.inkK) b.setAttribute('aria-pressed', String(tool === b.dataset.inkK));
        else { b.setAttribute('aria-pressed', String(col[b.dataset.inkSet] === b.dataset.inkC)); b.hidden = b.dataset.inkSet !== pc; }
      });
      cv.classList.toggle('on', on);
      bar.classList.toggle('float', on);
    };
    const shut = () => {
      Object.values(menus).forEach(m => { m.hidden = true; });
      btn('tool').setAttribute('aria-expanded', 'false'); btn('col').setAttribute('aria-expanded', 'false');
    };
    const toggle = name => {
      const open = menus[name].hidden;
      shut();
      if (open) { menus[name].hidden = false; btn(name).setAttribute('aria-expanded', 'true'); }
    };
    const pauseTool = () => {
      const b = [...host.querySelectorAll('button')].find(b => !bar.contains(b) && /^(❚❚\s*)?Pause$/.test(b.textContent.trim()) && b.offsetParent);
      if (b) b.click();
    };
    const start = () => {
      on = true; pauseTool();
      [...host.children].forEach(c => { if (c !== slot && c !== cv) c.inert = true; });
      upd();
    };
    const stop = () => {
      on = false; cur = null; shut(); paint();
      [...host.children].forEach(c => { if (c !== slot && c !== cv) c.inert = false; });
      upd();
    };
    // Undo and Clear keep whole earlier lists, so Undo straight after Clear brings the notes back.
    const back = () => { if (cur || !undo.length) return; strokes = undo.pop(); paint(); upd(); };
    const clearAll = () => { if (!strokes.length) return; undo.push(strokes); strokes = []; paint(); upd(); };
    const mid = () => { const v = [...touches.values()]; return [(v[0][0] + v[1][0]) / 2, (v[0][1] + v[1][1]) / 2]; };
    const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / W, (e.clientY - r.top - O) / W]; };

    // Stop Chromium suppressing the next tap after a fast lift-off: a touch on the drawing surface is ours while drawing.
    cv.addEventListener('touchstart', e => { if (on) e.preventDefault(); }, { passive: false });
    cv.addEventListener('pointerdown', e => {
      if (!on) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (e.pointerType === 'touch') {
        touches.set(e.pointerId, [e.clientX, e.clientY]);
        if (touches.size > 1) { // a second finger: this is a scroll, not a line
          if (cur) { cur = null; paint(); }
          two = mid(); return;
        }
      }
      try { cv.setPointerCapture(e.pointerId); } catch (_) { /* keep drawing without capture */ }
      shut();
      const p = at(e);
      cur = { k: tool, c: tool === 'hl' ? col.hl : col.pen, p: [p] }; pid = e.pointerId;
      if (tool === 'hl' || lined(tool)) snap = ctx.getImageData(0, 0, cv.width, cv.height);
      seg(cur, p, [p[0] + 1e-4, p[1]]); // a tap leaves a dot
    });
    cv.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch' && touches.has(e.pointerId)) touches.set(e.pointerId, [e.clientX, e.clientY]);
      if (two && touches.size > 1) { const m = mid(); window.scrollBy(0, two[1] - m[1]); two = m; return; }
      if (!cur || e.pointerId !== pid) return;
      const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
      const snapped = cur.k === 'hl' || lined(cur.k);
      for (const ev of evs.length ? evs : [e]) {
        const q = at(ev), last = cur.p[cur.p.length - 1];
        if (lined(cur.k)) cur.p = [cur.p[0], q];
        else { cur.p.push(q); if (!snapped) seg(cur, last, q); }
      }
      if (snapped) { ctx.putImageData(snap, 0, 0); path(cur, cur.p); }
    });
    const finish = (e, keep) => {
      if (e.pointerType === 'touch') { touches.delete(e.pointerId); if (touches.size < 2) two = null; }
      if (!cur || e.pointerId !== pid) return;
      if (keep) { undo.push(strokes); strokes = [...strokes, cur]; }
      else paint();
      cur = null; upd();
    };
    cv.addEventListener('pointerup', e => finish(e, true));
    cv.addEventListener('pointercancel', e => finish(e, false));

    bar.addEventListener('click', e => {
      e.stopPropagation(); // a tap on the bar is for the bar: tools that listen on their element must not see it
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.inkK) { tool = b.dataset.inkK; shut(); }
      else if (b.dataset.inkC) { col[b.dataset.inkSet] = b.dataset.inkC; shut(); }
      else {
        const a = b.dataset.ink;
        if (a === 'draw') start();
        else if (a === 'done') stop();
        else if (a === 'tool' || a === 'col') toggle(a);
        else if (a === 'er') { tool = tool === 'er' ? 'pen' : 'er'; shut(); }
        else if (a === 'undo') back();
        else if (a === 'clear') clearAll();
      }
      upd();
    });
    // Escape closes an open menu first. It does not reach the page or the slides while a menu is open.
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && Object.values(menus).some(m => !m.hidden)) { shut(); e.stopImmediatePropagation(); }
    }, true);

    upd();
    new ResizeObserver(size).observe(host);
    size();
    // A handle for tests and for the tutor room.
    return { draw: start, done: stop, undo: back, clear: clearAll, get count() { return strokes.length; }, get on() { return on; } };
  };
})(globalThis.TT = globalThis.TT || {});
