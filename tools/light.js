(TT => {
  const D = Math.PI / 180;
  // ---- Pure logic ----
  // Snell's law n1 sin i = n2 sin r. Returns r in degrees, or null for total internal reflection.
  TT.snell = (n1, n2, i) => { const x = n1 * Math.sin(i * D) / n2; return x > 1 ? null : Math.asin(x) / D; };
  TT.criticalAngle = n => Math.asin(1 / n) / D;
  // Converging lens, real-is-positive: 1/f = 1/u + 1/v. v < 0 means a virtual image on the object's side.
  TT.lens = (f, u) => {
    if (Math.abs(u - f) < 1e-9) return { v: Infinity, m: Infinity, real: null };
    const v = u * f / (u - f), m = Math.abs(v / u);
    return { v, m, real: v > 0, upright: v < 0, magnified: m > 1 + 1e-9, diminished: m < 1 - 1e-9 };
  };
  // Point source: shadow height on a screen, by similar triangles.
  TT.shadowSize = (hObj, dObj, dScreen) => hObj * dScreen / dObj;
  // ---- Challenge for the refraction ('ref') and lens ('lens') tabs: lv 1 Easy (one step), 2 Medium (unchanged), 3 Hard (reverse / two-step).
  // Returns {q, ans, tol, label, good, hint, k, p}.
  const r1 = x => +(+x).toFixed(1), r2 = x => +(+x).toFixed(2);
  TT.liMakeQ = (topic, lv) => {
    const P = TT.pick, R = TT.rint, Q = (k, p, q, ans, tol, label, good, hint) => ({ k, p, q, ans, tol, label, good, hint });
    if (topic === 'ref') {
      if (lv === 1) {
        if (R(0, 1)) { const [v, n] = P([[2.0, 1.5], [2.25, 1.33], [1.5, 2], [1.25, 2.4]]); return Q('nv', { v }, `Light travels at 3.0 × 10⁸ m/s in air and ${v.toFixed(2)} × 10⁸ m/s in a material. Find the refractive index n to 2 d.p.`, 3 / v, 0.01, 'Refractive index n', `Correct: n = ${r2(3 / v)}.`, 'Not yet. n = speed in air ÷ speed in the material.'); }
        const [si, sr] = P([[0.6, 0.4], [0.9, 0.6], [0.8, 0.5], [0.5, 0.25], [0.75, 0.5]]);
        return Q('nsin', { si, sr }, `A ray enters a block with sin i = ${si} and sin r = ${sr}. Find the refractive index n.`, si / sr, 0.01, 'Refractive index n', `Correct: n = ${si} ÷ ${sr} = ${r2(si / sr)}.`, 'Not yet. n = sin i ÷ sin r.');
      }
      if (lv === 2) { const i = R(15, 70), n = P([1.33, 1.5, 1.6, 2.42]); return Q('r', { i, n }, `Light enters a material with n = ${n} at i = ${i}°. Find the angle of refraction to 1 d.p.`, TT.snell(1, n, i), 0.15, 'Angle of refraction r (°)', `Correct: r = ${r1(TT.snell(1, n, i))}°.`, 'Not yet. sin r = sin i ÷ n, then press sin⁻¹.'); }
      const k = P(['findn', 'nfromC', 'out', 'speedC']), n = P([1.33, 1.5, 1.6, 2.42]);
      if (k === 'findn') { const i = R(30, 70), r = r1(TT.snell(1, n, i)), ans = Math.sin(i * D) / Math.sin(r * D); return Q(k, { i, r }, `A ray in air hits a transparent block at an angle of incidence of ${i}° and refracts at ${r}°. Find the refractive index of the block to 2 d.p.`, ans, 0.01, 'Refractive index n', `Correct: n = sin ${i}° ÷ sin ${r}° = ${r2(ans)}.`, 'Not yet. n = sin i ÷ sin r, with i in air.'); }
      if (k === 'nfromC') { const C = R(25, 50), ans = 1 / Math.sin(C * D); return Q(k, { C }, `The critical angle of a material is ${C}°. Find its refractive index to 2 d.p.`, ans, 0.01, 'Refractive index n', `Correct: sin C = 1/n, so n = 1 ÷ sin ${C}° = ${r2(ans)}.`, 'Not yet. Use sin C = 1/n.'); }
      if (k === 'out') { const C = TT.criticalAngle(n), i = R(10, Math.floor(C) - 2), ans = TT.snell(n, 1, i); return Q(k, { n, i }, `A ray travels inside a material (n = ${n}) and meets the surface with air at an angle of incidence of ${i}°. Find the angle of refraction in the air to 1 d.p.`, ans, 0.15, 'Angle in air (°)', `Correct: sin r = ${n} × sin ${i}° so r = ${r1(ans)}°. It bends away from the normal.`, `Not yet. Now the light goes from dense to less dense: n sin i = sin r (the critical angle is ${r1(C)}°, so it does escape).`); }
      const C = R(25, 50), ans = 3 * Math.sin(C * D);
      return Q(k, { C }, `The critical angle of a material is ${C}°. Find the speed of light in it, in units of 10⁸ m/s, to 2 d.p. (c = 3.0 × 10⁸ m/s).`, ans, 0.01, 'Speed (× 10⁸ m/s)', `Correct: n = 1 ÷ sin ${C}° = ${r2(1 / Math.sin(C * D))}, and v = c ÷ n = ${r2(ans)} × 10⁸ m/s.`, 'Not yet. Two steps: n = 1 ÷ sin C, then v = c ÷ n.');
    }
    // Lens
    if (lv === 1) {
      if (R(0, 1)) { const f = P([5, 8, 10, 12, 15]); return Q('2f', { f }, `An object is placed ${2 * f} cm from a converging lens of focal length ${f} cm (that is, at 2F). How far from the lens is the image?`, 2 * f, 0.15, 'Image distance v (cm)', `Correct: an object at 2F gives an image at 2F on the other side, ${2 * f} cm away, the same size and inverted.`, 'Not yet. An object at 2F makes an image at 2F on the other side.'); }
      const u = P([5, 10, 20]), m = P([2, 3, 4]);
      return Q('mag', { u, v: u * m }, `An object is ${u} cm from a lens and its image is ${u * m} cm from the lens. Find the magnification.`, m, 0.01, 'Magnification', `Correct: magnification = v ÷ u = ${u * m} ÷ ${u} = ${m}.`, 'Not yet. Magnification = image distance ÷ object distance.');
    }
    if (lv === 2) { const f = P([5, 10, 12, 15, 20]), u = P([1.5, 2, 3, 4, 0.5]) * f, v = TT.lens(f, u).v; return Q('v', { f, u }, `A converging lens has f = ${f} cm. An object is ${u} cm away. Find the image distance v (negative if virtual).`, v, 0.15, 'Image distance v (cm)', `Correct: v = ${r1(v)} cm.`, 'Not yet. 1/v = 1/f − 1/u. Work it out, then take the reciprocal.'); }
    const k = P(['findf', 'height', 'findu', 'glass']), f = P([4, 8, 12, 16, 20]);
    if (k === 'findf') { const u = P([1.5, 2, 3, 5]) * f, v = TT.lens(f, u).v; return Q(k, { u, v }, `An object ${u} cm from a converging lens forms a sharp real image on a screen ${r1(v)} cm from the lens. Find the focal length.`, f, 0.15, 'Focal length f (cm)', `Correct: 1/f = 1/${u} + 1/${r1(v)}, so f = ${f} cm.`, 'Not yet. 1/f = 1/u + 1/v, then take the reciprocal.'); }
    if (k === 'height') { const u = P([1.5, 3, 4]) * f, h = P([2, 3, 4, 5]), v = TT.lens(f, u).v, ans = h * v / u; return Q(k, { f, u, h }, `An object ${h} cm tall stands ${u} cm from a converging lens of focal length ${f} cm. How tall is the image?`, ans, 0.15, 'Image height (cm)', `Correct: v = ${r1(v)} cm, magnification = v ÷ u = ${r2(v / u)}, so the image is ${r1(ans)} cm tall.`, 'Not yet. Find v from 1/f = 1/u + 1/v first, then image height = object height × v ÷ u.'); }
    if (k === 'findu') { const m = P([2, 3, 4]), ans = f * (m + 1) / m; return Q(k, { f, m }, `A converging lens of focal length ${f} cm forms a real image ${m} times the size of the object. How far is the object from the lens?`, ans, 0.15, 'Object distance u (cm)', `Correct: v = ${m}u, so 1/${f} = 1/u + 1/${m}u = ${m + 1}/${m}u, giving u = ${r1(ans)} cm.`, `Not yet. A real image ${m} times as big means v = ${m}u. Put that into 1/f = 1/u + 1/v.`); }
    const u = r2(f * P([0.5, 0.6, 0.75, 0.8])), v = TT.lens(f, u).v;
    return Q(k, { f, u }, `A magnifying glass has focal length ${f} cm. An insect is ${u} cm from it. Find the magnification of the image.`, Math.abs(v / u), 0.05, 'Magnification', `Correct: 1/v = 1/${f} − 1/${u} gives v = ${r1(v)} cm (virtual, same side), so magnification = ${r1(-v)} ÷ ${u} = ${r2(Math.abs(v / u))}.`, 'Not yet. 1/v = 1/f − 1/u gives a negative v (virtual image). Magnification = |v| ÷ u.');
  };
  TT.liCheck = (Q, v) => Math.abs(parseFloat(String(v).replace('−', '-')) - Q.ans) <= Q.tol;

  // Prism: a 45-45-90 glass prism. The ray enters a short face along the normal, meets the long face at 45°.
  // sin c = outside ÷ n (no critical angle if n is not above the outside index). If 45° > c the ray is totally reflected and
  // leaves the other short face at 90°; otherwise sin r = n × sin 45° ÷ outside. Figures rounded to 1 d.p.
  const PR_OUT = { Air: 1, Water: 1.33 };
  TT.prismNums = (n, out) => {
    const none = n <= out, tir = !none && out / n < Math.SQRT1_2;
    const c = none ? null : Math.round(Math.asin(out / n) * 180 / Math.PI * 10) / 10;
    const r = tir ? null : Math.round(Math.asin(n * Math.SQRT1_2 / out) * 180 / Math.PI * 10) / 10;
    return { none, tir, c, r };
  };
  const PR_HTML = `
    <div class="split"><div>
      ${TT.slide('lt-pr-n', 'Refractive index of the glass, n', 1.3, 2.4, 0.01, 1.5)}
      <label for="lt-pr-out">Outside the prism</label>
      <select id="lt-pr-out"><option value="Air">Air (1.00)</option><option value="Water">Water (1.33)</option></select>
      <svg id="lt-pr-svg" viewBox="0 0 340 240" role="img" aria-label="Prism with a ray" style="width:100%;max-width:340px;margin-top:8px"></svg>
    </div><div>
      <ul class="facts" id="lt-pr-facts"></ul>
      <p class="note">Simple model: a single ray, the faint reflected ray shown only when the ray leaves the glass.</p>
    </div></div>`;
  const prMount = sec => {
    const $ = id => sec.querySelector('#' + id);
    const draw = () => {
      const n = +$('lt-pr-n').value, out = PR_OUT[$('lt-pr-out').value], P = TT.prismNums(n, out);
      TT.setOut(sec, 'lt-pr-n', n.toFixed(2));
      // Geometry: right angle at (80,200), long face from (80,40) to (240,200), ray at y = 120 hits it at (160,120).
      const N = [160, 120], nOut = [Math.SQRT1_2, -Math.SQRT1_2], tan = [Math.SQRT1_2, Math.SQRT1_2];
      const down = [0, 1];
      let svg = `<polygon points="80,200 80,40 240,200" fill="#7db7ff" fill-opacity=".28" stroke="#14161f" stroke-width="3"/>`;
      svg += TT.arrow(20, 120, 160, 120, '#ffcc29').replace('stroke-width="4"', 'stroke-width="3"');
      svg += `<line x1="${N[0] - 40 * nOut[0]}" y1="${N[1] - 40 * nOut[1]}" x2="${N[0] + 40 * nOut[0]}" y2="${N[1] + 40 * nOut[1]}" stroke="#14161f" stroke-dasharray="5 5"/>`;
      if (P.tir) {
        svg += `<line x1="${N[0]}" y1="${N[1]}" x2="160" y2="200" stroke="#ffcc29" stroke-width="3"/><line x1="160" y1="200" x2="160" y2="232" stroke="#ffcc29" stroke-width="3"/>`;
      } else {
        const a = Math.asin(n * Math.SQRT1_2 / out), s = Math.sin(a), co = Math.cos(a);
        const d = [co * nOut[0] + s * tan[0], co * nOut[1] + s * tan[1]];
        svg += TT.arrow(N[0], N[1], N[0] + 110 * d[0], N[1] + 110 * d[1], '#ffcc29').replace('stroke-width="4"', 'stroke-width="3"');
        svg += `<line x1="${N[0]}" y1="${N[1]}" x2="${N[0] + 70 * down[0]}" y2="${N[1] + 70 * down[1]}" stroke="#ff7a59" stroke-width="2" opacity=".6"/>`;
      }
      svg += `<text x="${(N[0] - 42).toFixed(1)}" y="${(N[1] + 20).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="700">45°</text>`; // inside the glass, in the wedge between the ray and the dashed normal
      $('lt-pr-svg').innerHTML = svg;
      $('lt-pr-facts').innerHTML = [
        `Outside index ${out.toFixed(2)}, glass n = <span data-num>${n.toFixed(2)}</span>`,
        P.none ? `No critical angle: n is not above the outside index, so the ray always leaves the long face.`
          : `Critical angle: sin c = outside ÷ n = <span data-num>${out.toFixed(2)} ÷ ${n.toFixed(2)}, c = <b>${P.c} °</b></span>`,
        P.tir ? `45° is more than c (${P.c} °), so the ray is <b>totally internally reflected</b> and leaves the other short face at 90°.`
          : `45° is less than c, so the ray <b>refracts out</b>: sin r = n × sin 45° ÷ outside = <span data-num>${n.toFixed(2)} × 0.707 ÷ ${out.toFixed(2)}, r = <b>${P.r} °</b></span>`
      ].map(x => `<li>${x}</li>`).join('');
    };
    sec.addEventListener('input', draw); sec.addEventListener('change', draw);
    draw();
  };

  TT.tools.light = {
    name: 'Light & optics', subject: 'Science', level: 'P5–Sec 4',
    blurb: 'Shadows from a moving torch, reflection in a mirror, refraction through glass, total internal reflection and converging-lens ray diagrams.',
    mount(el) {
      el.innerHTML = `<style>
        .li-svg{width:100%;display:block;border:2px solid var(--line);border-radius:16px;background:#10121a;color:#f3f1ea;touch-action:none}
        .li-svg .ray{stroke:#ffcc29;stroke-width:3;fill:none}.li-svg .ray2{stroke:#ff7a59;stroke-width:3;fill:none}.li-svg .ray3{stroke:#6fd3ff;stroke-width:3;fill:none}
        .li-svg .vir{stroke-dasharray:6 6;stroke-width:2;opacity:.8}.li-svg .nm{stroke:#f3f1ea;stroke-width:1.5;stroke-dasharray:5 5;opacity:.6}
        .li-svg .t{font:700 13px Nunito,sans-serif;fill:#f3f1ea}.li-svg .gl{fill:#7db7ff;opacity:.28;stroke:#9cc8ff;stroke-width:2}
      </style>
      <div class="seg" role="group" aria-label="Topic">${[['shadow', 'Shadows'], ['reflect', 'Mirror'], ['refract', 'Glass block'], ['tir', 'Total internal reflection'], ['lens', 'Lens']].map(([k, t]) => `<button data-k="${k}">${t}</button>`).join('')}</div><div id="li-body"></div>`;
      const $ = id => el.querySelector('#' + id), body = $('li-body'), f1 = x => +(+x).toFixed(1);
      const pt = (svg, e) => { const r = svg.getBoundingClientRect(), v = svg.viewBox.baseVal; return { x: v.x + (e.clientX - r.left) / r.width * v.width, y: v.y + (e.clientY - r.top) / r.height * v.height }; };
      const drag = (svg, f) => { let on = false; svg.onpointerdown = e => { on = true; svg.setPointerCapture(e.pointerId); f(pt(svg, e)); }; svg.onpointermove = e => on && f(pt(svg, e)); svg.onpointerup = svg.onpointercancel = () => on = false; };
      const sl = (s, k, l, mn, mx, st, u) => `<label for="li-${k}">${l} = <b id="li-${k}v">${s[k]}</b> ${u}</label><input type="range" id="li-${k}" min="${mn}" max="${mx}" step="${st}" value="${s[k]}">`;
      const bind = (s, keys, after) => keys.forEach(k => $('li-' + k).oninput = e => { s[k] = +e.target.value; $('li-' + k + 'v').textContent = s[k]; after(); });
      const L = (x1, y1, x2, y2, c = 'ray') => `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" class="${c}"/>` + (/^ray/.test(c) ? `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" class="tt-flow"/>` : '');
      // Ray with an arrowhead halfway along.
      const R = (x1, y1, x2, y2, c = 'ray') => { const a = Math.atan2(y2 - y1, x2 - x1), mx = (x1 + x2) / 2, my = (y1 + y2) / 2; return L(x1, y1, x2, y2, c) + `<path d="M${f1(mx - 9 * Math.cos(a - .45))} ${f1(my - 9 * Math.sin(a - .45))}L${f1(mx)} ${f1(my)}L${f1(mx - 9 * Math.cos(a + .45))} ${f1(my - 9 * Math.sin(a + .45))}" class="${c}"/>`; };
      const challenge = (id, label) => `<div class="card"><b>Challenge</b><p id="li-q">Press New challenge.</p><label for="li-a" id="li-lab">${label}</label><input id="li-a" inputmode="decimal" autocomplete="off"><div class="row"><button class="pri" id="li-new">New challenge</button>${TT.levelSel('li')}<button id="li-chk">Check</button></div><p id="li-r" aria-live="polite"></p></div>`;
      const wireChallenge = topic => { let Q = null; $('li-new').onclick = () => { Q = TT.liMakeQ(topic, TT.level('li')); $('li-q').textContent = Q.q; $('li-lab').textContent = Q.label; $('li-r').textContent = ''; $('li-a').value = ''; }; $('li-chk').onclick = () => { if (!Q) return; const ok = TT.liCheck(Q, $('li-a').value); $('li-r').className = ok ? 'ok' : 'bad'; $('li-r').textContent = ok ? Q.good : Q.hint; }; };

      const shadow = () => {
        const s = { tx: 80, kind: 'opaque' }, ox = 300, sx = 480, oy0 = 120, oy1 = 180, ay = 150;
        body.innerHTML = `<div class="split"><svg id="li-s" class="li-svg" viewBox="0 0 520 300" role="img" aria-label="Torch, object and screen. Drag the torch."></svg>
          <div class="panel"><p class="note">Drag the torch left and right.</p><div class="seg" role="group" aria-label="Object">${['opaque', 'translucent', 'transparent'].map(k => `<button data-o="${k}">${k[0].toUpperCase() + k.slice(1)}</button>`).join('')}</div><ul class="facts" id="li-w" aria-live="polite"></ul></div></div>`;
        const draw = () => {
          const d = ox - s.tx, D2 = sx - s.tx, h = TT.shadowSize(oy1 - oy0, d, D2), top = ay - h / 2, bot = ay + h / 2, op = { opaque: 1, translucent: .45, transparent: 0 }[s.kind];
          $('li-s').innerHTML = `<path d="M${s.tx} ${ay} L${sx} ${ay - 400} L${sx} ${ay + 400} Z" style="fill:#ffcc29;opacity:.12"/>
            <rect x="${sx}" y="10" width="14" height="280" style="fill:#d9d4c7"/>${op ? `<rect x="${sx}" y="${top}" width="14" height="${bot - top}" style="fill:#14161f;opacity:${op}"/>` : ''}
            ${R(s.tx, ay, sx, top)}${R(s.tx, ay, sx, bot)}<rect x="${ox - 8}" y="${oy0}" width="16" height="${oy1 - oy0}" style="fill:${s.kind === 'opaque' ? '#8a5a2b' : s.kind === 'translucent' ? 'rgba(240,240,255,.5)' : 'rgba(180,220,255,.25)'};stroke:#f3f1ea;stroke-width:1.5"/>
            <g transform="translate(${s.tx},${ay})"><rect x="-44" y="-12" width="40" height="24" rx="4" style="fill:#5c6070"/><path d="M-4 -16 L8 -20 L8 20 L-4 16Z" style="fill:#ffcc29"/></g>
            <text x="${ox}" y="${oy1 + 22}" class="t" style="text-anchor:middle">object</text><text x="${sx - 4}" y="300" class="t" style="text-anchor:end">screen</text>`;
          el.querySelectorAll('[data-o]').forEach(b => b.setAttribute('aria-pressed', b.dataset.o === s.kind));
          $('li-w').innerHTML = [`Light travels in <b>straight lines</b>, so it cannot bend around the object.`,
            s.kind === 'opaque' ? 'An opaque object blocks all the light, so a dark shadow forms where no light reaches.' : s.kind === 'translucent' ? 'A translucent object lets some light through, so the shadow is faint.' : 'A transparent object lets almost all the light through, so there is no real shadow.',
            `Torch to object ${f1(d / 20)} m, torch to screen ${f1(D2 / 20)} m. Shadow height = object height × ${f1(D2 / 20)} ÷ ${f1(d / 20)} = <b><span data-num>${f1(h / 20 * 100)}</span> cm</b> (the object is ${f1((oy1 - oy0) / 20 * 100)} cm tall).`,
            'Move the torch closer to the object and the shadow gets bigger.'].map(x => `<li>${x}</li>`).join('');
        };
        drag($('li-s'), p => { s.tx = Math.max(50, Math.min(ox - 30, p.x)); draw(); });
        el.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { s.kind = b.dataset.o; draw(); });
        draw();
      };

      const reflect = () => {
        const s = { ox: 150, oy: 110, hy: 170 }, mx = 300;
        body.innerHTML = `<div class="split"><svg id="li-s" class="li-svg" viewBox="0 0 520 300" role="img" aria-label="Plane mirror. Drag the object."></svg>
          <div class="panel"><p class="note">Drag the yellow object. Move the slider to aim the ray at a different part of the mirror.</p>${sl(s, 'hy', 'Ray hits the mirror at height', 30, 270, 1, '')}<ul class="facts" id="li-w" aria-live="polite"></ul></div></div>`;
        const draw = () => {
          const ix = 2 * mx - s.ox, dx = mx - s.ox, dy = s.hy - s.oy, i = Math.atan2(Math.abs(dy), dx) / D, k = 300, ex = mx - k, ey = s.hy + dy / dx * k;
          // The reflected ray seems to come from the image: it lies on the line image → hit point.
          $('li-s').innerHTML = `<rect x="${mx}" y="10" width="10" height="280" style="fill:#9cc8ff"/><path d="${Array.from({ length: 14 }, (_, j) => `M${mx + 10} ${20 + j * 20}l10 -10`).join('')}" style="stroke:#9cc8ff;stroke-width:2"/>
            ${L(mx - 120, s.hy, mx, s.hy, 'nm')}<text x="${mx - 124}" y="${s.hy + 4}" class="t" style="text-anchor:end">normal</text>
            ${R(s.ox, s.oy, mx, s.hy)}${R(mx, s.hy, ex, ey)}${L(mx, s.hy, ix, s.oy, 'ray vir')}${L(s.ox, s.oy, ix, s.oy, 'nm')}
            <circle cx="${s.ox}" cy="${s.oy}" r="10" style="fill:#ffcc29"/><circle cx="${ix}" cy="${s.oy}" r="10" style="fill:#ffcc29;opacity:.4"/><text x="${ix}" y="${s.oy - 16}" class="t" style="text-anchor:middle">image</text>
            <text data-num x="${mx - 50}" y="${s.hy + (dy > 0 ? -10 : 22)}" class="t">i = ${f1(i)}°</text><text data-num x="${mx - 50}" y="${s.hy + (dy > 0 ? 22 : -10)}" class="t">r = ${f1(i)}°</text>`;
          $('li-w').innerHTML = [`Angle of incidence = angle of reflection: <b>i = r = <span data-num>${f1(i)}</span>°</b> (both measured from the normal).`, `The object is ${f1(dx / 20)} m in front of the mirror, so the image is <span data-num>${f1(dx / 20)}</span> m behind it, on the same normal line.`,
            'The image is virtual (the light only seems to come from it), upright, the same size, and laterally inverted (left and right swap).'].map(x => `<li>${x}</li>`).join('');
        };
        drag($('li-s'), p => { s.ox = Math.max(30, Math.min(mx - 30, p.x)); s.oy = Math.max(20, Math.min(280, p.y)); if (Math.abs(s.oy - s.hy) < 1) s.oy = s.hy + 1; draw(); });
        bind(s, ['hy'], draw);
        draw();
      };

      const refract = () => {
        const s = { i: 40, n: 1.5 }, x0 = 140, y0 = 110, y1 = 200;
        body.innerHTML = `<div class="split"><svg id="li-s" class="li-svg" viewBox="0 0 520 300" role="img" aria-label="Ray through a glass block"></svg>
          <div class="panel">${sl(s, 'i', 'Angle of incidence i', 0, 80, 1, '°')}${sl(s, 'n', 'Refractive index n', 1.1, 2.5, 0.01, '')}
          <div class="row chips">${[['Water', 1.33], ['Glass', 1.5], ['Diamond', 2.42]].map(([t, n]) => `<button class="chip" data-n="${n}">${t} ${n}</button>`).join('')}</div><ol class="steps" id="li-w"></ol>${challenge('li', 'Angle of refraction r (°)')}</div></div>`;
        const draw = () => {
          const r = TT.snell(1, s.n, s.i), x1 = x0 + (y1 - y0) * Math.tan(r * D), k = 120;
          $('li-s').innerHTML = `<rect x="100" y="${y0}" width="400" height="${y1 - y0}" class="gl"/><text x="490" y="${y1 - 8}" class="t" style="text-anchor:end">glass n = ${s.n}</text>
            ${L(x0, y0 - 80, x0, y0 + 40, 'nm')}${L(x1, y1 - 40, x1, y1 + 80, 'nm')}
            ${R(x0 - k * Math.sin(s.i * D), y0 - k * Math.cos(s.i * D), x0, y0)}${R(x0, y0, x1, y1)}${R(x1, y1, x1 + k * Math.sin(s.i * D), y1 + k * Math.cos(s.i * D))}
            ${L(x0, y0, x0 + 160 * Math.sin(s.i * D), y0 + 160 * Math.cos(s.i * D), 'nm')}<text x="${x0 - 8}" y="${y0 - 50}" class="t" style="text-anchor:end">i = ${s.i}°</text><text data-num x="${x0 + 8}" y="${y0 + 34}" class="t">r = ${f1(r)}°</text>`;
          $('li-w').innerHTML = [`Snell's law: <code>n = sin i ÷ sin r</code>`, `<code>sin r = sin ${s.i}° ÷ ${s.n} = <span data-num>${(Math.sin(s.i * D) / s.n).toFixed(4)}</span></code>`, `<code>r = <span data-num>${f1(r)}</span>°</code>`,
            s.i === 0 ? 'Along the normal the ray does not bend (it only slows down).' : `Going into glass the light slows down (speed = 3×10⁸ ÷ ${s.n} = <span data-num>${f1(3 / s.n)}</span>×10⁸ m/s) and bends <b>towards</b> the normal. Leaving, it speeds up and bends away, coming out parallel to where it went in (shifted sideways).`].map(x => `<li>${x}</li>`).join('');
        };
        bind(s, ['i', 'n'], draw);
        el.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { s.n = +b.dataset.n; $('li-n').value = s.n; $('li-nv').textContent = s.n; draw(); });
        wireChallenge('ref');
        draw();
      };

      const tir = () => {
        const s = { i: 30, n: 1.5 }, O = [260, 120], Rr = 120;
        body.innerHTML = `<div class="split"><svg id="li-s" class="li-svg" viewBox="0 0 520 300" role="img" aria-label="Ray inside a semicircular glass block"></svg>
          <div class="panel">${sl(s, 'i', 'Angle inside the glass i', 0, 89, 1, '°')}${sl(s, 'n', 'Refractive index n', 1.1, 2.5, 0.01, '')}<ul class="facts" id="li-w" aria-live="polite"></ul></div></div>`;
        const draw = () => {
          const C = TT.criticalAngle(s.n), r = TT.snell(s.n, 1, s.i), a = s.i * D, src = [O[0] - Rr * Math.sin(a), O[1] + Rr * Math.cos(a)];
          let g = `<path d="M${O[0] - Rr} ${O[1]} A${Rr} ${Rr} 0 0 0 ${O[0] + Rr} ${O[1]} Z" class="gl"/>${L(O[0], O[1] - 100, O[0], O[1] + Rr + 20, 'nm')}<text x="${O[0] + Rr}" y="${O[1] + Rr}" class="t">glass</text><text x="${O[0] + Rr}" y="30" class="t">air</text>`;
          g += R(src[0] - 40 * Math.sin(a), src[1] + 40 * Math.cos(a), O[0], O[1]);
          if (r != null) g += R(O[0], O[1], O[0] + 150 * Math.sin(r * D), O[1] - 150 * Math.cos(r * D), 'ray') + R(O[0], O[1], O[0] + Rr * Math.sin(a), O[1] + Rr * Math.cos(a), 'ray vir') + `<text x="${O[0] + 10}" y="${O[1] - 60}" class="t" data-num>r = ${f1(r)}°</text>`;
          else g += R(O[0], O[1], O[0] + (Rr + 40) * Math.sin(a), O[1] + (Rr + 40) * Math.cos(a), 'ray2');
          g += `<text x="${O[0] - 70}" y="${O[1] + 60}" class="t">i = ${s.i}°</text><path d="M${O[0]} ${O[1] + 40} A40 40 0 0 1 ${O[0] - 40 * Math.sin(C * D)} ${O[1] + 40 * Math.cos(C * D)}" style="fill:none;stroke:#ff7a59;stroke-width:2"/><text x="${O[0] - 4}" y="${O[1] + 58}" class="t" style="text-anchor:end;fill:#ff7a59">C</text>`;
          $('li-s').innerHTML = g;
          $('li-w').innerHTML = [`Critical angle: <b>sin C = 1 ÷ n</b>, so C = sin⁻¹(1 ÷ ${s.n}) = <b><span data-num>${f1(C)}</span>°</b>`,
            r == null ? `i = ${s.i}° is bigger than C, so <b class="ok">total internal reflection</b>: all the light reflects back into the glass (i = r). This is how optical fibres carry light.` : Math.abs(s.i - C) < 0.6 ? 'i is about the critical angle: the refracted ray skims along the surface at 90°.' : `i is less than C, so most light refracts out into the air, bending away from the normal (r = <span data-num>${f1(r)}</span>°). A weak ray reflects too.`,
            'TIR only happens going from a denser medium (glass) to a less dense one (air), and only when i > C.'].map(x => `<li>${x}</li>`).join('');
        };
        bind(s, ['i', 'n'], draw);
        draw();
      };

      const lens = () => {
        const s = { f: 10, u: 25 }, lx = 280, ay = 150, k = 4, ho = 40;
        body.innerHTML = `<div class="split"><svg id="li-s" class="li-svg" viewBox="0 0 560 300" role="img" aria-label="Converging lens ray diagram. Drag the object."></svg>
          <div class="panel">${sl(s, 'u', 'Object distance u', 2, 65, 0.5, 'cm')}${sl(s, 'f', 'Focal length f', 5, 20, 1, 'cm')}<ul class="facts" id="li-w" aria-live="polite"></ul>${challenge('li', 'Image distance v (cm)')}</div></div>`;
        const draw = () => {
          const { v, m, real, magnified } = TT.lens(s.f, s.u), ox = lx - s.u * k, top = ay - ho, F = s.f * k, far = 600;
          let g = `<line x1="0" y1="${ay}" x2="560" y2="${ay}" class="nm"/><path d="M${lx} 20 L${lx} 280 M${lx - 10} 32 L${lx} 20 L${lx + 10} 32 M${lx - 10} 268 L${lx} 280 L${lx + 10} 268" style="stroke:#9cc8ff;stroke-width:4;fill:none"/>
            ${[-2, -1, 1, 2].map(j => `<circle cx="${lx + j * F}" cy="${ay}" r="4" style="fill:#f3f1ea"/><text x="${lx + j * F}" y="${ay + 20}" class="t" style="text-anchor:middle">${Math.abs(j) === 2 ? '2F' : 'F'}</text>`).join('')}
            <path d="M${ox} ${ay} L${ox} ${top}" style="stroke:#ff7a59;stroke-width:5"/><path d="M${ox - 8} ${top + 10} L${ox} ${top} L${ox + 8} ${top + 10}" style="stroke:#ff7a59;stroke-width:4;fill:none"/>`;
          // Ray 1: parallel, then through F. Ray 2: straight through the centre. Ray 3: through (or from) the near F, then parallel.
          const y3 = ay + (top - ay) * (lx - (lx - F)) / (ox - (lx - F));
          const m1 = (ay - top) / F, m2 = (ay - top) / (lx - ox);
          g += R(ox, top, lx, top) + L(lx, top, lx + far, top + m1 * far);
          g += R(ox, top, lx, ay, 'ray3') + L(lx, ay, lx + far, ay + m2 * far, 'ray3');
          if (isFinite(y3) && Math.abs(y3 - ay) < 400) g += R(ox, top, lx, y3, 'ray2') + L(lx, y3, lx + far, y3, 'ray2');
          if (isFinite(v)) {
            const ix = lx + v * k, ih = -v / s.u * ho, iy = ay - ih;
            if (!real) g += L(lx, top, ix, iy, 'ray vir') + L(lx, ay, ix, iy, 'ray3 vir') + (isFinite(y3) ? L(lx, y3, ix, iy, 'ray2 vir') : '');
            g += `<path d="M${ix} ${ay} L${ix} ${iy}" style="stroke:#ff7a59;stroke-width:5;${real ? '' : 'stroke-dasharray:6 4;'}opacity:.85"/><text x="${ix}" y="${ih > 0 ? iy - 8 : iy + 18}" class="t" style="text-anchor:middle">image</text>`;
          }
          $('li-s').innerHTML = g;
          const where = s.u > 2 * s.f ? 'beyond 2F' : s.u === 2 * s.f ? 'at 2F' : s.u > s.f ? 'between F and 2F' : s.u === s.f ? 'at F' : 'between F and the lens';
          const use = s.u > 2 * s.f ? 'a camera or your eye' : s.u === 2 * s.f ? 'a photocopier (same size)' : s.u > s.f ? 'a projector' : s.u === s.f ? 'a spotlight (parallel beam)' : 'a magnifying glass';
          $('li-w').innerHTML = (isFinite(v) ? [`Lens formula: <code>1/f = 1/u + 1/v</code> → 1/v = 1/${s.f} − 1/${s.u}, so v = <b><span data-num>${f1(v)}</span> cm</b>${real ? '' : ' (negative: the image is on the same side as the object)'}`, `Magnification = v ÷ u = <b><span data-num>${(+m.toFixed(2))}</span>×</b>`,
            `Object ${where}: image is <b>${real ? 'real, inverted' : 'virtual, upright'}, ${magnified ? 'magnified' : m < 0.995 ? 'diminished' : 'same size'}</b>. Used in ${use}.`]
            : ['The object is at F: the rays come out parallel and never meet, so no image forms (it is "at infinity").']).concat(['Two rays are enough: one parallel to the axis (then through F), one straight through the centre.']).map(x => `<li>${x}</li>`).join('');
        };
        drag($('li-s'), p => { s.u = Math.max(2, Math.min(65, Math.round((lx - p.x) / k * 2) / 2)); $('li-u').value = s.u; $('li-uv').textContent = s.u; draw(); });
        bind(s, ['u', 'f'], draw);
        wireChallenge('lens');
        draw();
      };

      const M = { shadow, reflect, refract, tir, lens }, tabs = el.querySelectorAll('.seg[aria-label=Topic] button');
      const show = k => { tabs.forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); M[k](); };
      tabs.forEach(b => b.onclick = () => show(b.dataset.k));
      show('refract');
      TT.parts(el, [{ key: 'old', label: 'Light & optics' }, { key: 'pr', label: 'Prism', html: PR_HTML, mount: prMount }]);
    }
  };

  // Printable worksheet question (worksheet.js): number and unit from the label, then the working from the "Correct" line.
  const wsNum = (q, x) => { const m = q.match(/to (\d) (d\.p|s\.f)\./), v = m ? (m[2] === 'd.p' ? (+x).toFixed(m[1]) : String(+(+x).toPrecision(m[1]))) : String(+(+x).toPrecision(4)); return v.replace(/^-/, '−'); }; // keep the rounding the question asks for
  TT.qmakers.light = { make: lv => { const c = TT.liMakeQ(TT.pick(['ref', 'lens']), lv), u = (c.label.match(/\((.+)\)$/) || [])[1] || '', w = c.good.replace(/^Correct[.:!]?\s*/, '');
    return { q: c.q, a: `${wsNum(c.q, c.ans)}${u === '°' ? '°' : u ? ' ' + u : ''}` + (w ? ' — ' + w : '') }; } };
})(globalThis.TT = globalThis.TT || {});
