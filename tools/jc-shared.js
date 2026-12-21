// Shared helpers for the five JC tools (arrangements, projectile, superposition, naturalselection, pcrgel).
// Pictures and questions are in tools/jc-kit.js (TT.jcKit). Nothing is typed, saved or sent.
(TT => {
  const still = () => TT.geoStill();
  // Shared sizes for the JC tools: pictures fill the width, wide lists scroll in their own box.
  if (typeof document !== 'undefined' && !document.getElementById('jc-css')) { const st = document.createElement('style'); st.id = 'jc-css';
    st.textContent = '.jc-pic{margin:8px 0}.jc-pic svg{width:100%;max-width:520px;height:auto;display:block;border:2px solid var(--line);border-radius:16px}' +
      '.jc-scroll{max-width:100%;overflow-x:auto;padding-bottom:4px;margin:8px 0}.jc-tile{display:inline-block;border:1px solid var(--line);border-radius:8px;padding:2px 6px;margin:2px;font-variant-numeric:tabular-nums}' +
      '.jc-row{margin:6px 0}.jc-slots{padding-left:1.2em}.jc-slots li{margin:6px 0}.jc-slots button{text-align:left}';
    document.head.append(st); }
  // fn(t) for ms milliseconds, t from 0 to 1. Reduced motion shows the end at once. Returns a cancel function.
  // The first frame may carry a time before the start, so t is clamped to 0 to 1.
  const anim = (el, ms, fn, done) => {
    if (still()) { fn(1); done && done(); return () => {}; }
    let t0 = null, raf = 0, off = false;
    const frame = now => {
      if (off || !el.isConnected) return;
      if (t0 === null) t0 = now;
      const t = Math.max(0, Math.min(1, (now - t0) / ms));
      fn(t);
      if (t >= 1) done && done(); else raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { off = true; cancelAnimationFrame(raf); };
  };
  // A loop: fn(c) with c from 0 to 1 again and again, one cycle every ms, until stop(). Reduced motion: fn(0.1) once.
  // cur() gives the last c drawn, so a slider can redraw the same moment.
  const loop = (el, ms, fn) => {
    if (still()) { fn(0.1); return { start() {}, stop() {}, running: () => false, cur: () => 0.1 }; }
    let on = false, raf = 0, t0 = null, held = 0, c = 0;
    const frame = now => {
      if (!on || !el.isConnected) { on = false; return; }
      if (t0 === null) t0 = now;
      c = (held + Math.max(0, now - t0) / ms) % 1;
      fn(c);
      raf = requestAnimationFrame(frame);
    };
    return {
      start() { if (on) return; on = true; t0 = null; raf = requestAnimationFrame(frame); },
      stop() { if (!on) return; on = false; cancelAnimationFrame(raf); held = c; t0 = null; },
      running: () => on,
      cur: () => c
    };
  };
  const fmt = n => String(n).replace(/\B(?=(\d{3})+$)/g, ' ');
  // Slider with a label and the value shown next to it.
  const slider = (id, label, min, max, step, val, show = String) =>
    `<div class="row" style="align-items:center"><label for="${id}" style="min-width:10em">${TT.esc(label)}</label><input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${val}"><output id="${id}-v" for="${id}">${TT.esc(show(val))}</output></div>`;
  // Wire a slider: updates its output and calls fn(value) on every change.
  const bind = (el, id, fn, show = String) => {
    const s = el.querySelector('#' + id), o = el.querySelector('#' + id + '-v');
    if (s) s.oninput = () => { o.textContent = show(+s.value); fn(+s.value); };
  };
  // A group of buttons, one pressed. items: [value, label]. data attribute: data-<key>.
  const seg = (label, items, cur, key = 'm') =>
    `<div class="seg" role="group" aria-label="${TT.esc(label)}">${items.map(([v, t]) => `<button type="button" data-${key}="${v}" aria-pressed="${v === cur}">${TT.esc(t)}</button>`).join('')}</div>`;
  // Cards to put into order. cards: the sentences in their correct order. places: the labels of the places.
  // Tap a card, then a place. Tap a placed card to take it back. done() runs when every place is right.
  // The card text is shown with its place, so focus is kept on the same button when the list is drawn again.
  const orderCards = (box, cards, places, done) => {
    const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
    let pool = [], slots = [], sel = null, marks = null, said = '';
    const reset = () => { pool = shuffle(cards.map((_, i) => i)); slots = places.map(() => null); sel = null; marks = null; said = ''; };
    const draw = () => {
      const f = document.activeElement && box.contains(document.activeElement) ? document.activeElement.dataset.key : null;
      box.innerHTML = `<p class="note">Tap a card, then tap a place. Tap a placed card to take it back.</p>` +
        `<div class="row" role="group" aria-label="Cards">${pool.map(i => `<button type="button" data-key="c${i}" aria-pressed="${sel === i}">${TT.esc(cards[i])}</button>`).join('')}</div>` +
        `<ol class="jc-slots">${places.map((p, k) => {
          const c = slots[k], mk = marks ? (marks[k] ? ' (right)' : ' (not here)') : '';
          return `<li><button type="button" data-key="p${k}">${TT.esc(p)}: ${c === null ? 'empty' : TT.esc(cards[c])}${mk}</button></li>`;
        }).join('')}</ol>` +
        `<div class="row"><button type="button" class="pri" data-key="check">Check</button><button type="button" data-key="again">Start again</button></div>` +
        `<p class="note" aria-live="polite">${TT.esc(said)}</p>`;
      if (f) { const b = box.querySelector(`[data-key="${f}"]`) || box.querySelector('[data-key="check"]'); b && b.focus({ preventScroll: true }); }
    };
    box.onclick = e => {
      const b = e.target.closest('[data-key]'); if (!b) return;
      const key = b.dataset.key, n = +key.slice(1);
      marks = null; said = '';
      if (key === 'again') reset();
      else if (key === 'check') {
        marks = slots.map((c, k) => c === k);
        const ok = marks.every(Boolean);
        said = ok ? 'All in the right order.' : `${marks.filter(Boolean).length} of ${places.length} in the right place.`;
        if (ok) { draw(); done && done(); return; }
      } else if (key[0] === 'c') { sel = sel === n ? null : n; }
      else if (key[0] === 'p') {
        const k = n;
        if (slots[k] !== null) { pool.push(slots[k]); slots[k] = null; }
        else if (sel !== null) { slots[k] = sel; pool = pool.filter(i => i !== sel); sel = null; }
      }
      draw();
    };
    reset(); draw();
    return { reset: () => { reset(); draw(); } };
  };
  TT.jcUi = { anim, loop, fmt, slider, bind, seg, orderCards };
})(globalThis.TT = globalThis.TT || {});
