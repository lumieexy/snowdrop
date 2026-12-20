(TT => {
  // Shared by the Geography tools. Reduced motion shows the finished still picture; otherwise Play, Pause and Step
  // move a one-shot animation along. Nothing here registers a tool.
  TT.geoStill = () => !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  TT.geoControls = id => `<div class="row" role="group" aria-label="Animation" style="margin:14px 0"><button id="${id}-play" class="pri">Play</button><button id="${id}-pause">Pause</button><button id="${id}-step">Step</button></div>`;
  // draw(t) paints the picture at t from 0 to 1. Step moves to the next of the stages. parts: a number, or a function
  // returning the number of stages (for tools whose picture changes).
  TT.geoPlayer = (el, id, parts, draw, ms = 4000) => {
    const still = TT.geoStill(), $ = s => el.querySelector('#' + id + '-' + s);
    const stages = () => (typeof parts === 'function' ? parts() : parts);
    // Reduced motion: no Play or Pause; Step walks the stages and starts again after the last.
    if (still) { $('play').style.display = 'none'; $('pause').style.display = 'none'; }
    let t = still ? 1 : 0, playing = false, raf = 0, last = 0;
    const stop = () => { playing = false; cancelAnimationFrame(raf); };
    const tick = ts => {
      if (!el.isConnected) return stop();
      t = Math.min(1, t + (ts - last) / ms); last = ts; draw(t);
      if (t >= 1) playing = false; else raf = requestAnimationFrame(tick);
    };
    $('play').onclick = () => {
      if (still) return;
      if (t >= 1) t = 0;
      if (!playing) { playing = true; last = performance.now(); raf = requestAnimationFrame(tick); }
    };
    $('pause').onclick = stop;
    $('step').onclick = () => { stop(); const N = stages(), i = Math.round(t * N) + 1; t = (i > N ? 0 : i) / N; draw(t); };
    draw(t);
    return { draw, stop, reset: () => { stop(); t = still ? 1 : 0; draw(t); } };
  };
  // Approved pictures (tool-drawings.js) with their parts animated. box: element to fill. svgStr: the approved SVG, unchanged
  // apart from its group ids, which become data-part so that two pictures never share an id. N: number of stages.
  // fx: [{ stage, fn }], where fn(svg, p, uid) sets one part at progress p (0 to 1) inside its stage. At p = 1 every part is
  // back to the approved picture. opts: label (aria), split ([part, childIndex, newName]), wrap (parts whose moving
  // shapes go in a .mv group, so their numbers stay still).
  const NS = 'http://www.w3.org/2000/svg';
  const mk = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
  const clipRect = (svg, uid, part, attrs) => {
    const id = uid + '-' + part;
    let cp = svg.querySelector('#' + id);
    if (!cp) {
      let defs = svg.querySelector('defs');
      if (!defs) { defs = mk('defs', {}); svg.insertBefore(defs, svg.firstChild); }
      cp = mk('clipPath', { id }); cp.appendChild(mk('rect', attrs)); defs.appendChild(cp);
      svg.querySelector(`[data-part="${part}"]`).setAttribute('clip-path', `url(#${id})`);
    }
    return cp.firstChild;
  };
  TT.geoScene = (box, svgStr, N, fx, opts = {}) => {
    const uid = 'gs' + Math.random().toString(36).slice(2, 8);
    box.innerHTML = svgStr.replace('<svg ', `<svg role="img" aria-label="${opts.label || ''}" style="width:100%;height:auto;display:block;border:2px solid var(--line);border-radius:16px;background:#fbfaf6" `);
    const svg = box.querySelector('svg');
    svg.querySelectorAll('g[id]').forEach(g => { g.setAttribute('data-part', g.getAttribute('id')); g.removeAttribute('id'); });
    (opts.split || []).forEach(([part, i, name]) => { const from = svg.querySelector(`[data-part="${part}"]`), g = mk('g', { 'data-part': name }); g.appendChild(from.children[i]); from.after(g); });
    (opts.wrap || []).forEach(part => {
      const g = svg.querySelector(`[data-part="${part}"]`), mv = mk('g', { class: 'mv' });
      [...g.children].filter(c => !((c.tagName === 'circle' && c.getAttribute('r') === '15') || (c.tagName === 'text' && c.getAttribute('font-size') === '17'))).forEach(c => mv.appendChild(c));
      g.insertBefore(mv, g.firstChild);
    });
    return t => fx.forEach(({ stage, fn }) => fn(svg, Math.min(1, Math.max(0, t * N - stage)), uid));
  };
  TT.geoFx = {
    // Slide (dx, dy) to rest. fade: also fade in. sel: ' > .mv' to move only the moving shapes of a part.
    move: (part, dx, dy, fade = false, sel = '') => (svg, p) => {
      const el = svg.querySelector(`[data-part="${part}"]${sel}`);
      el.setAttribute('transform', `translate(${(dx * (1 - p)).toFixed(1)} ${(dy * (1 - p)).toFixed(1)})`);
      if (fade) el.setAttribute('opacity', p.toFixed(3));
    },
    fade: part => (svg, p) => svg.querySelector(`[data-part="${part}"]`).setAttribute('opacity', p.toFixed(3)),
    // Clip from below: the part appears upwards from y = bottom.
    rise: (part, bottom) => (svg, p, uid) => clipRect(svg, uid, part, { x: -20, y: bottom, width: 560, height: 400 }).setAttribute('y', (bottom * (1 - p)).toFixed(1)),
    // Grow upwards from a point (for example folds from their base).
    scale: (part, ox, oy) => (svg, p) => svg.querySelector(`[data-part="${part}"]`).setAttribute('transform', `translate(${ox} ${oy}) scale(1 ${p.toFixed(3)}) translate(${-ox} ${-oy})`),
    // Reveal along a line through (x0, y0) at angle deg: the part shows up to a moving line, so nothing is left behind.
    reveal: (part, x0, y0, deg, s0, s1) => (svg, p, uid) => clipRect(svg, uid, part, { x: -1000, y: -1000, width: 1000, height: 2000, transform: `translate(${x0} ${y0}) rotate(${deg})` }).setAttribute('width', (1000 + s0 + (s1 - s0) * p).toFixed(1))
  };
})(globalThis.TT = globalThis.TT || {});
