(TT => {
  // ---- Pure logic (TT.rg), tested by checks/regression.js ----
  const rg = TT.rg = {
    // Least squares. y on x: y = a + bx. x on y: x = c + dy. Both lines pass through (x̄, ȳ). r is NaN when every x (or every y) is the same.
    fit: (xs, ys) => {
      const n = xs.length, sx = xs.reduce((s, v) => s + v, 0), sy = ys.reduce((s, v) => s + v, 0);
      const sxx = xs.reduce((s, v) => s + v * v, 0), syy = ys.reduce((s, v) => s + v * v, 0), sxy = xs.reduce((s, v, i) => s + v * ys[i], 0);
      const xbar = sx / n, ybar = sy / n;
      // Sums of squares about the mean, computed directly for accuracy.
      const Sxx = xs.reduce((s, v) => s + (v - xbar) ** 2, 0), Syy = ys.reduce((s, v) => s + (v - ybar) ** 2, 0), Sxy = xs.reduce((s, v, i) => s + (v - xbar) * (ys[i] - ybar), 0);
      const b = Sxx > 0 ? Sxy / Sxx : NaN, d = Syy > 0 ? Sxy / Syy : NaN;
      return { n, sx, sy, sxx, syy, sxy, xbar, ybar, Sxx, Syy, Sxy, r: Sxx > 0 && Syy > 0 ? Sxy / Math.sqrt(Sxx * Syy) : NaN, b, a: ybar - b * xbar, d, c: xbar - d * ybar };
    },
    tx: { x: [v => v, () => true], 'ln x': [Math.log, v => v > 0], '1/x': [v => 1 / v, v => v !== 0] },
    ty: { y: [v => v, () => true], 'ln y': [Math.log, v => v > 0] },
    // Transform points; points the transform cannot take (ln of 0 or less, 1/0) are skipped and counted.
    apply: (pts, tx, ty) => { const [fx, okx] = rg.tx[tx], [fy, oky] = rg.ty[ty], ok = pts.filter(([x, y]) => okx(x) && oky(y)); return { pts: ok.map(([x, y]) => [fx(x), fy(y)]), skipped: pts.length - ok.length }; },
    // "1, 2" / "1 2" / "1\t2" per line → points; bad lines are counted.
    parse: t => { const pts = []; let bad = 0; String(t).split(/\n/).forEach(l => { l = l.trim().replace(/[−–]/g, '-'); if (!l) return; const m = l.split(/[\s,;]+/).map(Number); if (m.length === 2 && m.every(isFinite)) pts.push(m); else bad++; }); return { pts, bad }; },
  };
  const n4 = v => { if (!isFinite(v)) return '—'; const x = +(+v).toPrecision(4); return (x < 0 ? '−' : '') + Math.abs(x); };
  const pm = v => (v < 0 ? '− ' : '+ ') + n4(Math.abs(v));
  rg.n4 = n4;

  TT.tools.regression = {
    name: 'Correlation and regression', subject: 'Mathematics', level: 'JC1–2',
    blurb: 'Tap to add points or type a table; get r, the least-squares lines of y on x and x on y with residuals, a warning when you extrapolate, and compare r after ln or 1/x transforms.',
    mount(el) {
      const s = { pts: [[1, 2.1], [2, 2.9], [3, 4.4], [4, 6.3], [5, 9.8], [6, 13.5], [7, 21], [8, 30]], tx: 'x', ty: 'y', yx: true, xy: false, res: true, est: 5.5 };
      el.innerHTML = `<style>
        .rg-svg{width:100%;display:block;border:2px solid var(--line);border-radius:16px;background:var(--bg);color:var(--ink);touch-action:none;aspect-ratio:1}
        .rg-svg .ax{stroke:currentColor;stroke-width:1.5;opacity:.6}.rg-svg .gd{stroke:currentColor;opacity:.08}
        .rg-svg .l1{stroke:var(--blue);stroke-width:3}.rg-svg .l2{stroke:var(--ok);stroke-width:3;stroke-dasharray:8 5}.rg-svg .rs{stroke:var(--red);stroke-width:1.5}
        .rg-ta{width:100%;font-size:18px;min-height:120px;font-family:ui-monospace,monospace}.rg-t{border-collapse:collapse;width:100%}.rg-t td,.rg-t th{padding:4px 6px;text-align:left}
      </style>
      <div class="split"><div><svg id="rg-s" class="rg-svg" viewBox="0 0 400 400" role="img" aria-label="Scatter diagram. Tap to add a point."></svg><p class="note" id="rg-tap"></p><p class="big" id="rg-big" aria-live="polite"></p></div>
      <div class="panel">
        <label for="rg-ta">Data: one point per line, x then y</label><textarea id="rg-ta" class="rg-ta" spellcheck="false"></textarea>
        <div class="row"><button id="rg-undo">Remove last point</button><button id="rg-clr">Clear</button><button id="rg-ex">Example</button></div>
        <div class="seg" role="group" aria-label="Lines to show" style="margin:8px 0">${[['yx', 'y on x'], ['xy', 'x on y'], ['res', 'Residuals']].map(([k, t]) => `<button data-t="${k}">${t}</button>`).join('')}</div>
        <div class="seg" role="group" aria-label="Transform x" style="margin:8px 0">${Object.keys(rg.tx).map(k => `<button data-x="${k}">${k}</button>`).join('')}</div>
        <div class="seg" role="group" aria-label="Transform y" style="margin:8px 0">${Object.keys(rg.ty).map(k => `<button data-y="${k}">${k}</button>`).join('')}</div>
        <label for="rg-e">Estimate y when x =</label><input id="rg-e" inputmode="decimal" value="${s.est}" style="font-size:20px;min-height:44px;width:100%">
        <p id="rg-ev" aria-live="polite"></p>
        <ol class="steps" id="rg-w"></ol>
      </div></div>`;
      const $ = id => el.querySelector('#' + id), svg = $('rg-s');
      let W = [0, 10, 0, 10];
      const X = x => 30 + (x - W[0]) / (W[1] - W[0]) * 360, Y = y => 370 - (y - W[2]) / (W[3] - W[2]) * 360;
      const nice = v => { const p = Math.pow(10, Math.floor(Math.log10(v))); return [1, 2, 5, 10].map(k => k * p).find(k => k >= v); };
      const raw = () => s.tx === 'x' && s.ty === 'y';
      const syncText = () => { $('rg-ta').value = s.pts.map(([x, y]) => `${x}, ${y}`).join('\n'); };
      const draw = () => {
        el.querySelectorAll('[data-t]').forEach(b => b.setAttribute('aria-pressed', !!s[b.dataset.t]));
        el.querySelectorAll('[data-x]').forEach(b => b.setAttribute('aria-pressed', b.dataset.x === s.tx));
        el.querySelectorAll('[data-y]').forEach(b => b.setAttribute('aria-pressed', b.dataset.y === s.ty));
        const T = rg.apply(s.pts, s.tx, s.ty), P = T.pts, xl = s.tx, yl = s.ty;
        // Window: the data, padded; the untransformed view always shows 0 to 10 at least so there is room to tap.
        const xs = P.map(p => p[0]), ys = P.map(p => p[1]);
        let [x0, x1, y0, y1] = raw() ? [0, 10, 0, 10] : [Infinity, -Infinity, Infinity, -Infinity];
        if (P.length) { x0 = Math.min(x0, ...xs); x1 = Math.max(x1, ...xs); y0 = Math.min(y0, ...ys); y1 = Math.max(y1, ...ys); }
        if (!(x1 > x0)) { x0 -= 1; x1 += 1; } if (!(y1 > y0)) { y0 -= 1; y1 += 1; }
        const px = raw() ? 0 : (x1 - x0) * 0.08, py = raw() ? 0 : (y1 - y0) * 0.08;
        W = raw() ? [x0, Math.ceil(x1 * 1.08 / nice(x1 / 10)) * nice(x1 / 10), y0, Math.ceil(y1 * 1.08 / nice(y1 / 10)) * nice(y1 / 10)] : [x0 - px, x1 + px, y0 - py, y1 + py];
        const sx = nice((W[1] - W[0]) / 8), sy = nice((W[3] - W[2]) / 8);
        let g = '', lab = '';   // g is clipped to the plot; lab (tick numbers, axis names) is not
        for (let v = Math.ceil(W[0] / sx) * sx; v <= W[1] + 1e-9; v += sx) { g += `<line class="gd" x1="${X(v)}" x2="${X(v)}" y1="10" y2="370"/>`; lab += `<text class="lbl" x="${X(v)}" y="386" style="font-size:11px">${n4(v)}</text>`; }
        for (let v = Math.ceil(W[2] / sy) * sy; v <= W[3] + 1e-9; v += sy) { g += `<line class="gd" y1="${Y(v)}" y2="${Y(v)}" x1="30" x2="390"/>`; lab += `<text class="lbl" y="${Y(v) + 4}" x="16" style="font-size:11px">${n4(v)}</text>`; }
        lab += `<line class="ax" x1="30" x2="390" y1="370" y2="370"/><line class="ax" x1="30" x2="30" y1="10" y2="370"/><text class="lbl" x="380" y="362" style="font-size:13px;font-weight:700">${xl}</text><text class="lbl" x="48" y="22" style="font-size:13px;font-weight:700">${yl}</text>`;
        const st = []; let big = '';
        const F = P.length >= 2 ? rg.fit(xs, ys) : null;
        const clip = (xa, ya, xb, yb, cls) => `<line class="${cls}" x1="${X(xa).toFixed(1)}" y1="${Y(ya).toFixed(1)}" x2="${X(xb).toFixed(1)}" y2="${Y(yb).toFixed(1)}"/>`;
        if (F && isFinite(F.b)) {
          if (s.res && s.yx) P.forEach(([x, y]) => g += clip(x, y, x, F.a + F.b * x, 'rs'));
          if (s.yx) g += clip(W[0], F.a + F.b * W[0], W[1], F.a + F.b * W[1], 'l1');
          if (s.xy && isFinite(F.d) && F.d !== 0) g += clip(F.c + F.d * W[2], W[2], F.c + F.d * W[3], W[3], 'l2');
        }
        g += P.map(([x, y]) => `<circle cx="${X(x).toFixed(1)}" cy="${Y(y).toFixed(1)}" r="7" style="fill:var(--sun);stroke:#14161f;stroke-width:2"/>`).join('');
        if (F && isFinite(F.b)) g += `<circle cx="${X(F.xbar)}" cy="${Y(F.ybar)}" r="6" style="fill:none;stroke:var(--red);stroke-width:3"/>`;
        svg.innerHTML = `<defs><clipPath id="rg-cp"><rect x="30" y="10" width="360" height="360"/></clipPath></defs><g clip-path="url(#rg-cp)">${g}</g>${lab}`;
        $('rg-tap').textContent = raw() ? 'Tap the graph to add a point.' : `Showing ${yl} against ${xl}. Switch back to x and y to add points by tapping.`;
        if (T.skipped) st.push([`${T.skipped} point${T.skipped > 1 ? 's' : ''} left out: ${s.ty === 'ln y' ? 'ln y needs y > 0' : ''}${s.ty === 'ln y' && s.tx !== 'x' ? ', ' : ''}${s.tx === 'ln x' ? 'ln x needs x > 0' : s.tx === '1/x' ? '1/x needs x ≠ 0' : ''}`, '']);
        if (!F) big = 'Add at least 2 points';
        else if (!isFinite(F.r)) big = F.Sxx === 0 ? 'Every x is the same, so there is no line of y on x and r is undefined' : 'Every y is the same, so r is undefined (the line is flat: y = ' + n4(F.ybar) + ')';
        else {
          const X1 = s.tx, Y1 = s.ty, w = t => t.length > 1 ? `(${t})` : t;
          st.push(['Sums', `n = ${F.n},  Σ${X1} = ${n4(F.sx)},  Σ${Y1} = ${n4(F.sy)}\nΣ${w(X1)}² = ${n4(F.sxx)},  Σ${w(Y1)}² = ${n4(F.syy)},  Σ${w(X1)}${w(Y1)} = ${n4(F.sxy)}`],
            ['Spread about the means', `Sxx = Σx² − (Σx)²/n = ${n4(F.Sxx)}\nSyy = Σy² − (Σy)²/n = ${n4(F.Syy)}\nSxy = Σxy − (Σx)(Σy)/n = ${n4(F.Sxy)}`],
            ['Product moment correlation coefficient', `r = Sxy / √(Sxx Syy) = ${n4(F.r)}`],
            ['Regression line of y on x (blue): use it to estimate y from x. It minimises the sum of squared vertical distances (red)', `b = Sxy/Sxx = ${n4(F.b)},  a = ȳ − b x̄ = ${n4(F.a)}\n${Y1} = ${n4(F.a)} ${pm(F.b)} ${X1}`],
            ['Line of x on y (green, dashed): use it to estimate x from y, unless x is the controlled (independent) variable', `d = Sxy/Syy = ${n4(F.d)}\n${X1} = ${n4(F.c)} ${pm(F.d)} ${Y1}`],
            ['Both lines pass through the mean point (x̄, ȳ), circled in red', `(${n4(F.xbar)}, ${n4(F.ybar)})`]);
          const ss = P.reduce((t, [x, y]) => t + (y - F.a - F.b * x) ** 2, 0);
          if (s.res) st.push(['Sum of squared residuals for y on x: the smallest any straight line can get', n4(ss)]);
          const all = [];
          for (const a of Object.keys(rg.tx)) for (const b of Object.keys(rg.ty)) { const t = rg.apply(s.pts, a, b), f = t.pts.length >= 2 ? rg.fit(t.pts.map(p => p[0]), t.pts.map(p => p[1])) : null; all.push([a, b, f ? f.r : NaN, t.skipped]); }
          const best = all.filter(z => isFinite(z[2]) && !z[3]).reduce((m, z) => !m || Math.abs(z[2]) > Math.abs(m[2]) ? z : m, null);
          st.push(['Compare r for each model. The model with |r| closest to 1 fits a straight line best', all.map(([a, b, r, k]) => `${b} on ${a}:  r = ${n4(r)}${k ? ` (${k} left out)` : ''}${best && best[0] === a && best[1] === b ? '  ← best' : ''}`).join('\n')]);
          st.push(['r near ±1 means a strong linear relationship, not that one causes the other', '']);
          big = `r = ${n4(F.r)};  ${Y1} = ${n4(F.a)} ${pm(F.b)} ${X1}`;
        }
        $('rg-big').textContent = big;
        $('rg-w').innerHTML = st.map(([t, x]) => `<li>${TT.esc(t)}${x ? `<code style="white-space:pre-line">${TT.esc(x)}</code>` : ''}</li>`).join('');
        // Estimate at the original x, through the transformed line, then undo the y transform.
        const ev = $('rg-ev'), x = s.est, [fx, okx] = rg.tx[s.tx];
        if (!F || !isFinite(F.b) || !isFinite(x)) { ev.textContent = ''; return; }
        if (!okx(x)) { ev.className = 'bad'; ev.textContent = `Cannot use x = ${n4(x)} with ${s.tx}.`; return; }
        const yt = F.a + F.b * fx(x), y = s.ty === 'ln y' ? Math.exp(yt) : yt, ox = s.pts.map(p => p[0]), inside = x >= Math.min(...ox) && x <= Math.max(...ox);
        ev.className = inside ? 'ok' : 'bad';
        ev.textContent = `y ≈ ${n4(y)}${s.ty === 'ln y' ? ` (ln y = ${n4(yt)}, so y = e^${n4(yt)})` : ''}. ` + (inside ? `Interpolation: x = ${n4(x)} is inside the data range, so this is reliable if r is close to ±1.` : `Extrapolation: x = ${n4(x)} is outside the data (${n4(Math.min(...ox))} to ${n4(Math.max(...ox))}), so this estimate is not reliable.`);
      };
      svg.onpointerdown = e => {
        if (!raw() || s.pts.length >= 40) return;
        const b = svg.getBoundingClientRect(), x = W[0] + ((e.clientX - b.left) / b.width * 400 - 30) / 360 * (W[1] - W[0]), y = W[2] + (370 - (e.clientY - b.top) / b.height * 400) / 360 * (W[3] - W[2]);
        if (x < W[0] || y < W[2] || x > W[1] || y > W[3]) return;
        const rx = nice((W[1] - W[0]) / 100), ry = nice((W[3] - W[2]) / 100);
        s.pts.push([+(Math.round(x / rx) * rx).toPrecision(6), +(Math.round(y / ry) * ry).toPrecision(6)]); syncText(); draw();
      };
      $('rg-ta').oninput = e => { s.pts = rg.parse(e.target.value).pts.slice(0, 200); draw(); };
      $('rg-undo').onclick = () => { s.pts.pop(); syncText(); draw(); };
      $('rg-clr').onclick = () => { s.pts = []; syncText(); draw(); };
      $('rg-ex').onclick = () => { s.pts = [[1, 2.1], [2, 2.9], [3, 4.4], [4, 6.3], [5, 9.8], [6, 13.5], [7, 21], [8, 30]]; syncText(); draw(); };
      el.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { s[b.dataset.t] = !s[b.dataset.t]; draw(); });
      el.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { s.tx = b.dataset.x; draw(); });
      el.querySelectorAll('[data-y]').forEach(b => b.onclick = () => { s.ty = b.dataset.y; draw(); });
      $('rg-e').oninput = e => { s.est = parseFloat(e.target.value.replace(/[−–]/g, '-')); draw(); };
      syncText(); draw();
    }
  };
})(globalThis.TT = globalThis.TT || {});
