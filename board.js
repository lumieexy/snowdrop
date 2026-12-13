(TT => {
  // Stamps are drawn into a 200×200 box centred on (0,0), then scaled by the size slider.
  const STAMPS = {
    'Clock face': c => { c.beginPath(); c.arc(0, 0, 90, 0, 7); c.stroke(); for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; c.fillText(i, Math.sin(a) * 72, -Math.cos(a) * 72 + 6); } for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30, r = i % 5 ? 84 : 80; c.beginPath(); c.moveTo(Math.sin(a) * r, -Math.cos(a) * r); c.lineTo(Math.sin(a) * 90, -Math.cos(a) * 90); c.stroke(); } c.beginPath(); c.arc(0, 0, 3, 0, 7); c.fill(); },
    'Number line': c => { c.beginPath(); c.moveTo(-100, 0); c.lineTo(100, 0); c.stroke(); for (let i = -5; i <= 5; i++) { c.beginPath(); c.moveTo(i * 18, -6); c.lineTo(i * 18, 6); c.stroke(); c.fillText(i, i * 18, 24); } },
    'Axes': c => { c.beginPath(); c.moveTo(-100, 0); c.lineTo(100, 0); c.moveTo(0, 100); c.lineTo(0, -100); c.stroke(); c.fillText('x', 92, -8); c.fillText('y', 10, -90); for (let i = -4; i <= 4; i++) if (i) { c.beginPath(); c.moveTo(i * 22, -4); c.lineTo(i * 22, 4); c.moveTo(-4, i * 22); c.lineTo(4, i * 22); c.stroke(); } },
    'Beaker': c => { c.beginPath(); c.moveTo(-60, -80); c.lineTo(-55, -75); c.lineTo(-55, 80); c.lineTo(55, 80); c.lineTo(55, -80); c.stroke(); for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(35, 60 - i * 35); c.lineTo(55, 60 - i * 35); c.stroke(); c.fillText((i + 1) * 50, 22, 64 - i * 35); } },
    'Conical flask': c => { c.beginPath(); c.moveTo(-15, -90); c.lineTo(-15, -30); c.lineTo(-70, 80); c.lineTo(70, 80); c.lineTo(15, -30); c.lineTo(15, -90); c.stroke(); },
    'Test tube': c => { c.beginPath(); c.moveTo(-18, -90); c.lineTo(-18, 60); c.arc(0, 60, 18, Math.PI, 0, true); c.lineTo(18, -90); c.stroke(); },
    'Plant cell': c => { c.strokeRect(-85, -60, 170, 120); c.strokeRect(-78, -53, 156, 106); c.beginPath(); c.ellipse(-30, 0, 24, 18, 0, 0, 7); c.stroke(); c.beginPath(); c.ellipse(30, 5, 38, 28, 0, 0, 7); c.stroke(); [[-55, -35], [60, -38], [-50, 35], [10, 40]].forEach(([x, y]) => { c.beginPath(); c.ellipse(x, y, 12, 7, .4, 0, 7); c.stroke(); }); },
    'Right triangle': c => { c.beginPath(); c.moveTo(-80, 70); c.lineTo(80, 70); c.lineTo(-80, -70); c.closePath(); c.stroke(); c.strokeRect(-80, 52, 18, 18); },
    'Cell and bulb': c => { c.strokeRect(-80, -50, 160, 100); c.fillStyle = '#fff'; c.fillRect(-14, -62, 28, 24); c.fillRect(-14, 38, 28, 24); c.fillStyle = c.strokeStyle; c.beginPath(); c.moveTo(-6, -62); c.lineTo(-6, -38); c.stroke(); c.lineWidth *= 2.5; c.beginPath(); c.moveTo(6, -56); c.lineTo(6, -44); c.stroke(); c.lineWidth /= 2.5; c.beginPath(); c.arc(0, 50, 12, 0, 7); c.moveTo(-8, 42); c.lineTo(8, 58); c.moveTo(8, 42); c.lineTo(-8, 58); c.stroke(); }
  };
  const BGS = { Blank: null, Grid: 40, Lined: 'l', Dots: 'd' };

  TT.tools.board = {
    name: 'Whiteboard', subject: 'All subjects', level: 'All levels', blurb: 'Draw, label and stamp diagrams like clocks, beakers and cells. Save as a picture.',
    mount(el) {
      const tools = ['Pen', 'Highlighter', 'Eraser', 'Line', 'Arrow', 'Box', 'Circle', 'Text'], colors = ['#14161f', '#e4002b', '#2f54eb', '#0a8754', '#e8590c', '#8e44ad'];
      el.innerHTML = `
      <div class="panel wide">
        <div class="row tb">
          <div class="seg" role="group" aria-label="Tool">${tools.map(t => `<button data-t="${t}">${t}</button>`).join('')}</div>
          <div class="row" role="group" aria-label="Colour">${colors.map(c => `<button class="sw" data-c="${c}" style="background:${c}" aria-label="Colour ${c}"></button>`).join('')}</div>
          <label>Size <input type="range" id="bd-sz" min="2" max="24" value="5"></label>
        </div>
        <div class="row tb">
          <select id="bd-st" aria-label="Add a diagram"><option value="">Add a diagram…</option>${Object.keys(STAMPS).map(k => `<option>${k}</option>`).join('')}</select>
          <select id="bd-bg" aria-label="Background">${Object.keys(BGS).map(k => `<option>${k}</option>`).join('')}</select>
          <label class="btn">Upload picture<input type="file" id="bd-up" accept="image/*" hidden></label>
          <button id="bd-undo">Undo</button><button id="bd-redo">Redo</button><button id="bd-clr">Clear</button><button class="pri" id="bd-save">Save picture</button>
        </div>
        <p class="note" id="bd-hint">Pick "Add a diagram", then tap the board to place it. The size slider sets how big it is.</p>
        <div class="boardwrap"><canvas id="bd-b" width="1600" height="1000"></canvas><canvas id="bd-c" width="1600" height="1000" aria-label="Whiteboard"></canvas></div>
        <div id="bd-out"></div>
      </div>`;
      const $ = id => el.querySelector('#' + id), cv = $('bd-c'), x = cv.getContext('2d'), bx = $('bd-b').getContext('2d');
      let tool = 'Pen', col = colors[0], bg = 'Blank', stamp = '', hist = [], fut = [], start, snap, drawing = false;
      const paintBg = () => {
        const b = bx; b.fillStyle = '#fff'; b.fillRect(0, 0, 1600, 1000); b.strokeStyle = '#cdd3e0'; b.fillStyle = '#b5bccb'; b.lineWidth = 1.5;
        const g = BGS[bg];
        if (g === 40) for (let i = 40; i < 1600; i += 40) { b.beginPath(); b.moveTo(i, 0); b.lineTo(i, 1000); b.moveTo(0, i); b.lineTo(1600, i); b.stroke(); }
        if (g === 'l') for (let i = 60; i < 1000; i += 50) { b.beginPath(); b.moveTo(0, i); b.lineTo(1600, i); b.stroke(); }
        if (g === 'd') for (let i = 40; i < 1600; i += 40) for (let j = 40; j < 1000; j += 40) b.fillRect(i - 2, j - 2, 4, 4);
      };
      const save = () => { hist.push(x.getImageData(0, 0, 1600, 1000)); if (hist.length > 40) hist.shift(); fut = []; };
      const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * 1600 / r.width, (e.clientY - r.top) * 1000 / r.height]; };
      const style = () => { const sz = +$('bd-sz').value; x.strokeStyle = x.fillStyle = col; x.lineWidth = tool === 'Eraser' ? sz * 4 : tool === 'Highlighter' ? sz * 3 : sz; x.lineCap = x.lineJoin = 'round'; x.globalAlpha = tool === 'Highlighter' ? .3 : 1; x.globalCompositeOperation = tool === 'Eraser' ? 'destination-out' : 'source-over'; };
      const shape = (a, b) => {
        x.beginPath();
        if (tool === 'Line' || tool === 'Arrow') { x.moveTo(...a); x.lineTo(...b); if (tool === 'Arrow') { const an = Math.atan2(b[1] - a[1], b[0] - a[0]), L = 14 + x.lineWidth * 2; x.moveTo(...b); x.lineTo(b[0] - L * Math.cos(an - .45), b[1] - L * Math.sin(an - .45)); x.moveTo(...b); x.lineTo(b[0] - L * Math.cos(an + .45), b[1] - L * Math.sin(an + .45)); } }
        if (tool === 'Box') x.rect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
        if (tool === 'Circle') x.ellipse((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.abs(b[0] - a[0]) / 2, Math.abs(b[1] - a[1]) / 2, 0, 0, 7);
        x.stroke();
      };
      // Apple Pencil: pressure sets the pen width. Once a pencil has been used, palm touches are ignored.
      let penSeen = false, activeId = null, last = null, penStroke = false;
      cv.addEventListener('pointerdown', e => {
        if (e.pointerType === 'pen') penSeen = true;
        if (e.pointerType === 'touch' && penSeen) return;
        const p = pt(e); save(); style();
        if (stamp) {
          const k = +$('bd-sz').value / 5; x.save(); x.translate(...p); x.scale(k * 1.4, k * 1.4); x.lineWidth = 2.5; x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.font = '16px Nunito, sans-serif'; x.textAlign = 'center'; STAMPS[stamp](x); x.restore();
          stamp = ''; $('bd-st').value = ''; return;
        }
        if (tool === 'Text') {
          const t = prompt('Type the label'); if (!t) { hist.pop(); return; }
          x.font = `${12 + +$('bd-sz').value * 3}px Nunito, sans-serif`; x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.fillText(t, ...p); return;
        }
        drawing = true; start = p; snap = x.getImageData(0, 0, 1600, 1000);
        activeId = e.pointerId; last = p; penStroke = e.pointerType === 'pen';
        try { cv.setPointerCapture(e.pointerId); } catch (_) { /* not an active pointer: keep drawing without capture */ }
        x.beginPath(); x.moveTo(...p);
      });
      cv.addEventListener('pointermove', e => {
        if (!drawing || e.pointerId !== activeId) return; style();
        if (penStroke && tool === 'Pen') { const sz = +$('bd-sz').value; const co = e.getCoalescedEvents ? e.getCoalescedEvents() : []; for (const ev of co.length ? co : [e]) { const q = pt(ev); x.lineWidth = Math.max(1, sz * (0.3 + ev.pressure * 1.2)); x.beginPath(); x.moveTo(...last); x.lineTo(...q); x.stroke(); last = q; } return; }
        const p = pt(e);
        if (['Pen', 'Highlighter', 'Eraser'].includes(tool)) { if (tool === 'Highlighter') { x.putImageData(snap, 0, 0); } x.lineTo(...p); x.stroke(); } // highlighter restores the snapshot and strokes the whole path, so its colour does not stack
        else { x.putImageData(snap, 0, 0); shape(start, p); }
      });
      cv.addEventListener('pointerup', e => { if (e.pointerId !== activeId) return; drawing = false; x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; });
      el.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { tool = b.dataset.t; stamp = ''; el.querySelectorAll('[data-t]').forEach(o => o.setAttribute('aria-pressed', o === b)); });
      el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { col = b.dataset.c; el.querySelectorAll('[data-c]').forEach(o => o.setAttribute('aria-pressed', o === b)); });
      $('bd-st').onchange = e => { stamp = e.target.value; };
      $('bd-bg').onchange = e => { bg = e.target.value; paintBg(); };
      $('bd-up').onchange = e => {
        const f = e.target.files[0]; if (!f) return; const img = new Image();
        img.onload = () => { save(); const k = Math.min(1500 / img.width, 900 / img.height, 1); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.drawImage(img, (1600 - img.width * k) / 2, (1000 - img.height * k) / 2, img.width * k, img.height * k); URL.revokeObjectURL(img.src); };
        img.src = URL.createObjectURL(f); e.target.value = '';
      };
      $('bd-undo').onclick = () => { if (!hist.length) return; fut.push(x.getImageData(0, 0, 1600, 1000)); x.putImageData(hist.pop(), 0, 0); };
      $('bd-redo').onclick = () => { if (!fut.length) return; hist.push(x.getImageData(0, 0, 1600, 1000)); x.putImageData(fut.pop(), 0, 0); };
      $('bd-clr').onclick = () => { save(); x.clearRect(0, 0, 1600, 1000); };
      $('bd-save').onclick = () => {
        const out = document.createElement('canvas'); out.width = 1600; out.height = 1000; const o = out.getContext('2d'); o.drawImage($('bd-b'), 0, 0); o.drawImage(cv, 0, 0);
        const url = out.toDataURL('image/png'), a = document.createElement('a'); a.href = url; a.download = 'whiteboard.png'; document.body.append(a); a.click(); a.remove();
        // Fallback when the frame blocks downloads: show the picture to right-click or long-press.
        $('bd-out').innerHTML = `<p class="note">If nothing downloaded, right-click (or long-press) the picture below and choose Save image.</p><img src="${url}" alt="Saved whiteboard" class="saved">`;
      };
      el.querySelector('[data-t="Pen"]').click(); el.querySelector('[data-c]').click();
      paintBg();
      // Open mid-use: a labelled clock ready for a lesson.
      x.save(); x.translate(800, 470); x.scale(2.2, 2.2); x.strokeStyle = x.fillStyle = '#14161f'; x.lineWidth = 2.5; x.font = '16px Nunito, sans-serif'; x.textAlign = 'center'; STAMPS['Clock face'](x); x.restore();
      x.font = '44px Nunito, sans-serif'; x.fillStyle = '#e4002b'; x.fillText('Draw the hands for half past 4', 80, 90);
    }
  };
})(globalThis.TT = globalThis.TT || {});
