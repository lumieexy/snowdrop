(TT => {
  // ---- Pure logic: numbers only, works on any f(x) ----
  TT.deriv = (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);
  TT.secantGrad = (f, x, h) => (f(x + h) - f(x)) / h;
  // Simpson's rule; n is rounded up to an even number of strips.
  TT.integrate = (f, a, b, n = 1000) => {
    n += n % 2; const h = (b - a) / n; let s = f(a) + f(b);
    for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2);
    return s * h / 3;
  };
  // Stationary points of f on [a, b]: where f'(x) = 0. Nature from the sign of f' either side.
  TT.stationary = (f, a, b, n = 600) => {
    const g = x => TT.deriv(f, x), dx = (b - a) / n, out = [], add = x => {
      if (!isFinite(f(x)) || out.some(p => Math.abs(p.x - x) < dx * 2) || Math.abs(g(x)) > 1e-4 * (1 + Math.abs(f(x)))) return;
      const d = Math.max(dx / 4, 1e-4), L = g(x - d), R = g(x + d);
      out.push({ x, y: f(x), nature: L > 0 && R < 0 ? 'maximum' : L < 0 && R > 0 ? 'minimum' : 'point of inflexion' });
    };
    for (let i = 0; i < n; i++) {
      let lo = a + i * dx, hi = lo + dx; const gl = g(lo), gh = g(hi);
      if (!isFinite(gl) || !isFinite(gh)) continue;
      if (gl === 0) { add(lo); continue; }
      if (gl * gh < 0) { for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; g(lo) * g(m) <= 0 ? hi = m : lo = m; } add((lo + hi) / 2); continue; }
      // f' touches 0 without changing sign (like x³ at 0): minimise |f'| in this strip.
      const gm = g(lo + dx / 2);
      if (Math.abs(gm) < Math.abs(gl) && Math.abs(gm) < Math.abs(gh) && Math.abs(gm) < 0.05) {
        for (let k = 0; k < 80; k++) { const m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3; Math.abs(g(m1)) < Math.abs(g(m2)) ? hi = m2 : lo = m1; }
        add((lo + hi) / 2);
      }
    }
    return out;
  };

  TT.tools.calculus = {
    name: 'Calculus explorer', subject: 'Maths', level: 'Sec 3–4 (A Maths)',
    blurb: 'Drag a point along a curve to see its tangent and gradient, watch a secant become a tangent, find turning points and shade the area under a curve.',
    mount(el) {
      const P = [['x² − 4x + 3', 'x^2 - 4x + 3', [-2, 6, -3, 9]], ['x³ − 3x', 'x^3 - 3x', [-3, 3, -5, 5]], ['x³ − 6x² + 9x + 1', 'x^3 - 6x^2 + 9x + 1', [-1, 5, -3, 8]],
        ['sin x', 'sin(x)', [-1, 7, -2, 2]], ['cos x', 'cos(x)', [-1, 7, -2, 2]], ['eˣ', 'e^x', [-3, 3, -1, 10]], ['ln x', 'ln(x)', [-0.5, 8, -4, 3]]];
      const s = { src: P[0][1], w: P[0][2], mode: 'tan', x0: 3, h: 2, a: 1, b: 3 };
      el.innerHTML = `<style>
        .ca-svg{width:100%;display:block;border:2px solid var(--line);border-radius:16px;background:var(--bg);touch-action:none;cursor:crosshair;color:var(--ink);aspect-ratio:1}
        .ca-svg .ax{stroke:currentColor;stroke-width:1.5;opacity:.7}.ca-svg .gd{stroke:currentColor;opacity:.1}.ca-svg .fn{stroke:var(--blue);stroke-width:3;fill:none}
        .ca-svg .tg{stroke:var(--red);stroke-width:2.5}.ca-svg .ar{fill:var(--sun);opacity:.55}.ca-svg .ng{fill:var(--red);opacity:.3}
      </style>
      <div class="split"><svg id="ca-s" class="ca-svg" viewBox="0 0 400 400" role="img" aria-label="Graph of y = f(x). Drag across it to move the point."></svg>
      <div class="panel">
        <div class="row chips">${P.map((p, i) => `<button class="chip" data-i="${i}">${p[0]}</button>`).join('')}</div>
        <label for="ca-f">y = <small>(use * for times and ^ for powers, e.g. 2*x^3 - x)</small></label><input id="ca-f" class="mono" autocomplete="off" spellcheck="false">
        <div class="seg" role="group" aria-label="What to show">${[['tan', 'Tangent'], ['sec', 'Secant → tangent'], ['stat', 'Stationary points'], ['area', 'Area']].map(([k, t]) => `<button data-m="${k}">${t}</button>`).join('')}</div>
        <div id="ca-ctl"></div>
        <ul class="facts" id="ca-w" aria-live="polite"></ul>
        <div class="card"><b>Challenge</b><p id="ca-q">Press New challenge.</p><label for="ca-a">Gradient</label><input id="ca-a" inputmode="decimal" autocomplete="off">
          <div class="row"><button class="pri" id="ca-new">New challenge</button><button id="ca-chk">Check</button></div><p id="ca-r" aria-live="polite"></p></div>
      </div></div>`;
      const $ = id => el.querySelector('#' + id), svg = $('ca-s'), r = (v, n = 3) => +(+v).toFixed(n);
      if (typeof math === 'undefined') { $('ca-w').innerHTML = '<li class="bad">The maths library did not load. Check the internet connection and reload.</li>'; return; }
      let f = null, dtext = '';
      const compile = () => {
        try { const e = s.src.replace(/\bln\s*\(/g, 'log('), c = math.compile(e); f = x => { const y = c.evaluate({ x, e: Math.E, pi: Math.PI }); return typeof y === 'number' ? y : NaN; }; f(1.234); }
        catch { f = null; }
        try { dtext = math.derivative(s.src.replace(/\bln\s*\(/g, 'log('), 'x').toString().replace(/log\(/g, 'ln('); } catch { dtext = ''; }
      };
      const X = x => (x - s.w[0]) / (s.w[1] - s.w[0]) * 400, Y = y => 400 - (y - s.w[2]) / (s.w[3] - s.w[2]) * 400, IX = px => s.w[0] + px / 400 * (s.w[1] - s.w[0]);
      const path = (g, x0 = s.w[0], x1 = s.w[1]) => { let d = '', up = false; for (let i = 0; i <= 400; i++) { const x = x0 + (x1 - x0) * i / 400, y = g(x); if (!isFinite(y) || Math.abs(Y(y)) > 4000) { up = false; continue; } d += (up ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(y).toFixed(1); up = true; } return d; };
      const line = (x, y, m, cls) => `<line x1="${X(s.w[0])}" y1="${Y(y + m * (s.w[0] - x))}" x2="${X(s.w[1])}" y2="${Y(y + m * (s.w[1] - x))}" class="${cls}"/>`;
      const dot = (x, y, c = 'var(--sun)') => `<circle cx="${X(x)}" cy="${Y(y)}" r="8" style="fill:${c};stroke:#14161f;stroke-width:2"/>`;
      const ctl = () => {
        const sl = (k, l, mn, mx, st) => `<label for="ca-${k}">${l} = <b id="ca-${k}v">${s[k]}</b></label><input type="range" id="ca-${k}" min="${mn}" max="${mx}" step="${st}" value="${s[k]}">`;
        $('ca-ctl').innerHTML = s.mode === 'sec' ? sl('h', 'Gap h', 0.001, 3, 0.001) + '<button id="ca-play" class="pri">▶ Shrink h towards 0</button>'
          : s.mode === 'area' ? sl('a', 'From x = a', s.w[0], s.w[1], 0.1) + sl('b', 'To x = b', s.w[0], s.w[1], 0.1) : s.mode === 'tan' ? '<p class="note">Drag on the graph to slide the point along the curve.</p>' : '';
        ['h', 'a', 'b'].forEach(k => { const i = $('ca-' + k); if (i) i.oninput = e => { s[k] = +e.target.value; draw(); }; });
        if ($('ca-play')) $('ca-play').onclick = () => {
          const t0 = performance.now(), go = t => { if (!el.isConnected || s.mode !== 'sec') return; const p = Math.min(1, (t - t0) / 4000); s.h = +(2 * Math.pow(0.0005, p)).toFixed(4); draw(); if (p < 1) requestAnimationFrame(go); };
          requestAnimationFrame(go);
        };
      };
      const draw = () => {
        el.querySelectorAll('.seg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === s.mode));
        let g = '';
        const [x0, x1, y0, y1] = s.w, st = v => { const raw = v / 8, p = Math.pow(10, Math.floor(Math.log10(raw))); return [1, 2, 5, 10].map(k => k * p).find(k => k >= raw); };
        const sx = st(x1 - x0), sy = st(y1 - y0);
        for (let v = Math.ceil(x0 / sx) * sx; v <= x1; v += sx) g += `<line x1="${X(v)}" x2="${X(v)}" y1="0" y2="400" class="gd"/>` + (Math.abs(v) > 1e-9 ? `<text x="${X(v)}" y="${Math.min(392, Math.max(14, Y(0) + 16))}" class="lbl" style="font-size:11px">${r(v, 2)}</text>` : '');
        for (let v = Math.ceil(y0 / sy) * sy; v <= y1; v += sy) g += `<line y1="${Y(v)}" y2="${Y(v)}" x1="0" x2="400" class="gd"/>` + (Math.abs(v) > 1e-9 ? `<text y="${Y(v) + 4}" x="${Math.min(390, Math.max(10, X(0) - 12))}" class="lbl" style="font-size:11px">${r(v, 2)}</text>` : '');
        g += `<line x1="0" x2="400" y1="${Y(0)}" y2="${Y(0)}" class="ax"/><line y1="0" y2="400" x1="${X(0)}" x2="${X(0)}" class="ax"/>`;
        const info = [];
        if (!f) { svg.innerHTML = g; $('ca-w').innerHTML = '<li class="bad">I can\'t read that function. Try something like x^3 - 2*x or sin(x).</li>'; return; }
        if (dtext) info.push(`dy/dx = ${TT.esc(dtext)}`);
        if (s.mode === 'area') {
          const a = Math.min(s.a, s.b), b = Math.max(s.a, s.b), I = TT.integrate(f, a, b), A = TT.integrate(x => Math.abs(f(x)), a, b);
          let pos = '', neg = '';
          for (let i = 0; i < 200; i++) { const xa = a + (b - a) * i / 200, xb = xa + (b - a) / 200, ya = f(xa), yb = f(xb); if (!isFinite(ya) || !isFinite(yb)) continue; const q = `M${X(xa)} ${Y(0)}L${X(xa)} ${Y(ya)}L${X(xb)} ${Y(yb)}L${X(xb)} ${Y(0)}Z`; (ya + yb >= 0 ? (pos += q) : (neg += q)); }
          g += `<path d="${pos}" class="ar"/><path d="${neg}" class="ng"/>`;
          info.push(`∫ from ${r(a, 2)} to ${r(b, 2)} of f(x) dx = <b>${isFinite(I) ? r(I, 4) : 'undefined here'}</b>`);
          if (isFinite(I) && Math.abs(A - Math.abs(I)) > 1e-6) info.push(`Part of the curve is below the x-axis (red), so that part counts as negative. Total shaded area = ${r(A, 4)} square units: find each part separately and add their sizes.`);
          else info.push('The definite integral is the area between the curve and the x-axis (worked out here with thin strips: Simpson\'s rule).');
        }
        g += `<path d="${path(f)}" class="fn"/>`;
        if (s.mode === 'tan' || s.mode === 'sec') {
          const x = s.x0, y = f(x), m = TT.deriv(f, x);
          if (isFinite(y) && isFinite(m)) {
            g += line(x, y, m, 'tg');
            if (s.mode === 'sec') { const y2 = f(x + s.h), ms = TT.secantGrad(f, x, s.h); if (isFinite(y2)) { g += line(x, y, ms, 'tg" style="stroke:var(--ok);stroke-dasharray:6 4') + dot(x + s.h, y2, 'var(--ok)'); info.push(`Secant gradient = [f(${r(x + s.h)}) − f(${r(x)})] ÷ ${s.h} = <b>${r(ms, 4)}</b>`); info.push(`As h → 0 the green secant turns into the red tangent, and its gradient → <b>${r(m, 4)}</b>. That limit is the derivative.`); } }
            g += dot(x, y);
            info.unshift(`At x = ${r(x, 2)}: y = ${r(y)}, gradient of tangent dy/dx = <b>${r(m)}</b>`);
            if (s.mode === 'tan') { info.push(m > 1e-3 ? 'Positive gradient: the curve is going up (increasing) here.' : m < -1e-3 ? 'Negative gradient: the curve is going down (decreasing) here.' : 'Gradient 0: a stationary point.'); info.push(`Tangent: y − ${r(y)} = ${r(m)}(x − ${r(x, 2)})`); }
          } else info.unshift(`f(${r(x, 2)}) is not defined, so there is no tangent here.`);
        }
        if (s.mode === 'stat') {
          const pts = TT.stationary(f, x0, x1);
          pts.forEach(p => g += dot(p.x, p.y, p.nature === 'maximum' ? 'var(--red)' : p.nature === 'minimum' ? 'var(--ok)' : 'var(--sun)') + `<text x="${X(p.x)}" y="${Y(p.y) + (p.nature === 'maximum' ? -16 : 26)}" class="lbl">${p.nature === 'point of inflexion' ? 'inflexion' : p.nature.slice(0, 3)}</text>`);
          info.push('Stationary points are where dy/dx = 0 (the tangent is flat).');
          pts.slice(0, 6).forEach(p => { const d2 = TT.deriv(x => TT.deriv(f, x), p.x, 1e-3); info.push(`(${r(p.x)}, ${r(p.y)}): <b>${p.nature}</b>. d²y/dx² = ${r(d2, 2)}${Math.abs(d2) < 1e-2 ? ', so check the gradient either side' : d2 > 0 ? ' > 0, so minimum' : ' < 0, so maximum'}.`); });
          if (!pts.length) info.push('No stationary points in this window.');
        }
        svg.innerHTML = g;
        $('ca-w').innerHTML = info.map(t => `<li>${t}</li>`).join('');
        ['h', 'a', 'b'].forEach(k => { const v = $('ca-' + k + 'v'); if (v) { v.textContent = s[k]; $('ca-' + k).value = s[k]; } });
      };
      const setFn = (src, w) => {
        s.src = src; compile();
        if (w) s.w = w.slice();
        else if (f) { let lo = Infinity, hi = -Infinity; for (let i = 0; i <= 200; i++) { const y = f(s.w[0] + (s.w[1] - s.w[0]) * i / 200); if (isFinite(y)) { lo = Math.min(lo, y); hi = Math.max(hi, y); } } if (lo < hi) { const pad = (hi - lo) * 0.1 + 0.5; s.w = [s.w[0], s.w[1], Math.max(lo - pad, -1e4), Math.min(hi + pad, 1e4)]; } }
        const span = s.w[1] - s.w[0]; s.x0 = r(s.w[0] + span * 0.6, 2); s.a = r(s.w[0] + span * 0.3, 1); s.b = r(s.w[0] + span * 0.6, 1);
        ctl(); draw();
      };
      let on = false;
      const mv = e => { const p = svg.getBoundingClientRect(), x = r(IX((e.clientX - p.left) / p.width * 400), 2); if (s.mode === 'area') { Math.abs(x - s.a) < Math.abs(x - s.b) ? s.a = r(x, 1) : s.b = r(x, 1); } else s.x0 = x; draw(); };
      svg.onpointerdown = e => { on = true; svg.setPointerCapture(e.pointerId); mv(e); }; svg.onpointermove = e => on && mv(e); svg.onpointerup = svg.onpointercancel = () => on = false;
      el.querySelectorAll('.chip').forEach(b => b.onclick = () => { $('ca-f').value = P[b.dataset.i][1]; setFn(P[b.dataset.i][1], P[b.dataset.i][2]); });
      $('ca-f').oninput = e => setFn(e.target.value);
      el.querySelectorAll('.seg button').forEach(b => b.onclick = () => { s.mode = b.dataset.m; ctl(); draw(); });
      let ch = null;
      $('ca-new').onclick = () => {
        const a = TT.pick([1, 2, 3, -1, -2]), b = TT.rint(-5, 5), c = TT.rint(-4, 4), k = TT.rint(-3, 3);
        ch = 2 * a * k + b;
        $('ca-q').textContent = `Find the gradient of y = ${a === 1 ? '' : a === -1 ? '−' : a}x² ${b < 0 ? '− ' + -b : '+ ' + b}x ${c < 0 ? '− ' + -c : '+ ' + c} at x = ${k}.`;
        $('ca-r').textContent = ''; $('ca-a').value = '';
      };
      $('ca-chk').onclick = () => {
        if (ch == null) return; const ok = Math.abs(parseFloat($('ca-a').value.replace('−', '-')) - ch) < 1e-6;
        $('ca-r').className = ok ? 'ok' : 'bad'; $('ca-r').textContent = ok ? 'Correct! Differentiate (power rule: ax² → 2ax), then put x in.' : 'Not yet. Differentiate first: d/dx(ax² + bx + c) = 2ax + b, then substitute x.';
      };
      $('ca-f').value = s.src; setFn(s.src, s.w);
    }
  };
})(globalThis.TT = globalThis.TT || {});
