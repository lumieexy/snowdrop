(TT => {
  TT.gens.gradient = {
    name: 'Straight-line graphs', level: 'Sec 1–2', make() {
      const m = TT.pick([-3, -2, -1, 2, 3, 4, 5]), c = TT.rint(-5, 6), k = TT.rint(0, 1), eq = `y = ${m}x ${c < 0 ? '− ' + -c : '+ ' + c}`;
      return k ? TT.mc(`What is the gradient of ${eq}?`, m, [c, -m, m + 1, 1 / m > 0 ? m * 2 : m - 1]) : TT.mc(`Where does ${eq} cross the y-axis?`, `(0, ${c})`, [`(0, ${m})`, `(${c}, 0)`, `(0, ${-c})`, `(0, ${c + m})`]);
    }
  };

  TT.tools.graph = {
    name: 'Graph plotter', subject: 'Maths', level: 'Sec 1–4', blurb: 'Plot y = … and drag sliders for a, b and c to see the graph move.',
    mount(el) {
      const P = [['Straight line', 'a*x + b', ''], ['Quadratic', 'a*x^2 + b*x + c', ''], ['Simultaneous', 'a*x + b', '-x + c'], ['Sine wave', 'a*sin(b*x)', ''], ['Cubic', 'a*x^3 + b*x', ''], ['Reciprocal', 'a/x', '']];
      const s = { f: 'a*x + b', g: '', a: 2, b: 1, c: 3, zoom: 10 };
      el.innerHTML = `
      <div class="split">
        <div class="plotwrap"><canvas id="gr-canvas" aria-label="Graph"></canvas></div>
        <div class="panel">
          <div class="row chips">${P.map((p, i) => `<button class="chip" data-i="${i}">${p[0]}</button>`).join('')}</div>
          <label for="gr-f">y =</label><input id="gr-f" class="mono" autocomplete="off" spellcheck="false">
          <label for="gr-g">Second line (optional) y =</label><input id="gr-g" class="mono" autocomplete="off" spellcheck="false">
          ${['a', 'b', 'c'].map(k => `<label for="gr-${k}">${k} = <b id="gr-${k}v"></b></label><input type="range" id="gr-${k}" min="-10" max="10" step="0.5">`).join('')}
          <label for="gr-z">Zoom: x from −<b id="gr-zv"></b> to <b id="gr-zv2"></b></label><input type="range" id="gr-z" min="2" max="40" step="1">
          <ul class="facts" id="gr-info" aria-live="polite"></ul>
        </div>
      </div>`;
      const $ = id => el.querySelector('#' + id), cv = $('gr-canvas');
      const comp = src => { if (!src.trim()) return null; try { const c = math.compile(src); return x => { const y = c.evaluate({ x, a: s.a, b: s.b, c: s.c, pi: Math.PI, e: Math.E }); return typeof y === 'number' ? y : NaN; }; } catch { return 'err'; } };
      const draw = () => {
        if (!cv.isConnected) return ro.disconnect(); // tool was closed
        const W = cv.clientWidth, H = cv.clientHeight, dpr = devicePixelRatio || 1; cv.width = W * dpr; cv.height = H * dpr;
        const x = cv.getContext('2d'); x.scale(dpr, dpr);
        const cs = getComputedStyle(el), ink = cs.color, Z = s.zoom, sx = W / (2 * Z), sy = sx, X = v => W / 2 + v * sx, Y = v => H / 2 - v * sy;
        x.clearRect(0, 0, W, H); x.font = '12px Nunito, sans-serif'; x.fillStyle = ink;
        const step = Z > 20 ? 5 : Z > 8 ? 2 : 1;
        for (let v = -Math.ceil(Z * 2); v <= Z * 2; v += step) {
          x.strokeStyle = ink; x.globalAlpha = v ? .12 : .7; x.lineWidth = 1;
          x.beginPath(); x.moveTo(X(v), 0); x.lineTo(X(v), H); x.moveTo(0, Y(v)); x.lineTo(W, Y(v)); x.stroke();
          x.globalAlpha = .7; if (v) { x.fillText(v, X(v) + 3, H / 2 + 14); x.fillText(v, W / 2 + 4, Y(v) - 3); }
        }
        x.globalAlpha = 1;
        const fns = [comp(s.f), comp(s.g)], cols = ['#2f54eb', '#e8590c'], info = [];
        fns.forEach((fn, k) => {
          if (fn === 'err') { info.push(`Line ${k + 1}: I can't read that. Use * for times, ^ for powers, like a*x^2.`); return; }
          if (!fn) return;
          x.strokeStyle = cols[k]; x.lineWidth = 3; x.beginPath(); let up = false, prev;
          for (let px = 0; px <= W; px++) { const xv = (px - W / 2) / sx, yv = fn(xv); if (!isFinite(yv) || Math.abs(yv) > Z * 50 || (prev !== undefined && Math.abs(yv - prev) > Z * 4)) { up = false; prev = yv; continue; } up ? x.lineTo(px, Y(yv)) : x.moveTo(px, Y(yv)); up = true; prev = yv; }
          x.stroke();
          const y0 = fn(0); if (isFinite(y0)) info.push(`Line ${k + 1} crosses the y-axis at (0, ${+y0.toFixed(2)})`);
        });
        // Where two lines meet: scan for sign changes of f − g.
        if (typeof fns[0] === 'function' && typeof fns[1] === 'function') {
          const d = v => fns[0](v) - fns[1](v), hits = [];
          for (let v = -Z; v < Z; v += Z / 400) { if (d(v) * d(v + Z / 400) <= 0 && isFinite(d(v))) { let lo = v, hi = v + Z / 400; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; d(lo) * d(m) <= 0 ? hi = m : lo = m; } if (!hits.some(h => Math.abs(h - lo) < 1e-3)) hits.push(lo); } }
          hits.slice(0, 4).forEach(h => { const yv = fns[0](h); x.fillStyle = '#e4002b'; x.beginPath(); x.arc(X(h), Y(yv), 6, 0, 7); x.fill(); info.push(`The lines meet at (${+h.toFixed(2)}, ${+yv.toFixed(2)})`); });
        }
        $('gr-info').innerHTML = info.map(i => `<li>${TT.esc(i)}</li>`).join('');
      };
      const sync = () => { $('gr-f').value = s.f; $('gr-g').value = s.g; ['a', 'b', 'c'].forEach(k => { $('gr-' + k).value = s[k]; $('gr-' + k + 'v').textContent = s[k]; }); $('gr-z').value = s.zoom; $('gr-zv').textContent = $('gr-zv2').textContent = s.zoom; draw(); };
      el.querySelectorAll('.chip').forEach(b => b.onclick = () => { [, s.f, s.g] = P[b.dataset.i]; sync(); });
      $('gr-f').oninput = e => { s.f = e.target.value; draw(); }; $('gr-g').oninput = e => { s.g = e.target.value; draw(); };
      ['a', 'b', 'c'].forEach(k => $('gr-' + k).oninput = e => { s[k] = +e.target.value; $('gr-' + k + 'v').textContent = s[k]; draw(); });
      $('gr-z').oninput = e => { s.zoom = +e.target.value; $('gr-zv').textContent = $('gr-zv2').textContent = s.zoom; draw(); };
      if (typeof math === 'undefined') { $('gr-info').innerHTML = '<li class="bad">The maths library did not load. Check the internet connection and reload.</li>'; return; }
      const ro = new ResizeObserver(draw); ro.observe(cv);
      sync();
    }
  };
})(globalThis.TT = globalThis.TT || {});
