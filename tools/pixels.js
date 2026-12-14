(TT => {
  // ---- Pure logic ----
  TT.pxColours = bits => 2 ** bits;
  TT.pxBitsFor = colours => Math.max(1, Math.ceil(Math.log2(colours) - 1e-9)); // fewest bits per pixel for that many colours
  // File size of an uncompressed bitmap: width × height × colour depth (bits). kB = 1000 bytes, KiB = 1024 bytes.
  TT.pxSize = (w, h, bits) => { const b = w * h * bits; return { bits: b, bytes: b / 8, kB: b / 8 / 1000, KiB: b / 8 / 1024 }; };
  TT.pxCode = (index, bits) => (index >>> 0).toString(2).padStart(bits, '0');
  const hex = c => '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
  const H = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
  const PAL = {
    1: ['#000000', '#ffffff'],
    2: ['#16181f', '#3653d4', '#f2a900', '#ffffff'],
    4: ['#000000', '#ffffff', '#6b7280', '#c5ccd8', '#d6336c', '#f08c5a', '#f2a900', '#fff1a8', '#0b7a4b', '#7cc68f', '#1aa3b8', '#3653d4', '#9fb4ff', '#5f3dc4', '#8a5a3c', '#f3c9a8'].map(H)
  };
  PAL[1] = PAL[1].map(H); PAL[2] = PAL[2].map(H);
  // 8-bit colour: 3 bits red, 3 bits green, 2 bits blue.
  PAL[8] = Array.from({ length: 256 }, (_, i) => [Math.round((i >> 5) * 255 / 7), Math.round(((i >> 2) & 7) * 255 / 7), Math.round((i & 3) * 255 / 3)]);
  TT.pxPalette = bits => PAL[bits] || null; // 24-bit has no list: every RGB value is allowed
  // Palette index (or the 24-bit number) that stores colour c = [r, g, b] at this depth.
  TT.pxNearest = (c, bits) => {
    if (bits === 24) return (c[0] << 16 | c[1] << 8 | c[2]) >>> 0;
    if (bits === 8) return Math.round(c[0] / 255 * 7) << 5 | Math.round(c[1] / 255 * 7) << 2 | Math.round(c[2] / 255 * 3);
    let best = 0, bd = Infinity;
    PAL[bits].forEach((p, i) => { const d = 0.3 * (p[0] - c[0]) ** 2 + 0.59 * (p[1] - c[1]) ** 2 + 0.11 * (p[2] - c[2]) ** 2; if (d < bd) { bd = d; best = i; } });
    return best;
  };
  TT.pxColourOf = (index, bits) => bits === 24 ? [index >> 16 & 255, index >> 8 & 255, index & 255] : PAL[bits][index];

  // Challenge questions. level 1 Easy, 2 Medium (the original set), 3 Hard; rng is injectable for checks.
  TT.pxMakeQ = (level = 2, rng = Math.random) => {
    const ri = (a, b) => a + Math.floor(rng() * (b - a + 1)), pk = a => a[Math.floor(rng() * a.length)];
    if (level === 1) {
      const k = ri(0, 2);
      if (k === 0) { const w = ri(2, 10), h = ri(2, 10), d = pk([1, 2, 4, 8]); return { text: `A small image is ${w} × ${h} pixels and each pixel uses ${d} bit${d > 1 ? 's' : ''}. How many bits does the whole image use?`, label: 'Answer (bits)', answer: w * h * d, explain: `${w} × ${h} × ${d} = ${w * h * d} bits.` }; }
      if (k === 1) { const d = ri(1, 4); return { text: `How many different colours can a ${d}-bit colour depth show?`, label: 'Answer (colours)', answer: 2 ** d, explain: `2 to the power ${d} = ${2 ** d}.` }; }
      const d = ri(1, 4), c = 2 ** d; return { text: `A picture uses exactly ${c} colours. How many bits per pixel does it need?`, label: 'Answer (bits)', answer: d, explain: `2^${d} = ${c}, so ${d} bit${d > 1 ? 's' : ''}.` };
    }
    if (level === 3) {
      const k = ri(0, 3), w = pk([640, 800, 1024, 1280, 1920]), h = { 640: 480, 800: 600, 1024: 768, 1280: 720, 1920: 1080 }[w];
      if (k === 0) { const d = pk([8, 16, 24]), kB = Math.round(w * h * d / 8 / 100) / 10; return { text: `${/^8/.test(w) ? 'An' : 'A'} ${w} × ${h} image has a colour depth of ${d} bits. What is its file size in kB (1 kB = 1000 bytes)? Give your answer to 1 decimal place.`, label: 'Answer (kB)', answer: kB, tol: 0.051, explain: `${w} × ${h} × ${d} = ${w * h * d} bits ÷ 8 = ${w * h * d / 8} bytes ÷ 1000 = ${kB} kB.` }; }
      if (k === 1) { const d = pk([1, 2, 4, 8, 16, 24]), B = w * h * d / 8; return { text: `An uncompressed ${w} × ${h} image takes ${B.toLocaleString('en-GB')} bytes. What is its colour depth in bits per pixel?`, label: 'Answer (bits)', answer: d, explain: `${B} × 8 = ${B * 8} bits; ÷ (${w} × ${h} = ${w * h}) = ${d} bits per pixel.` }; }
      if (k === 2) { const W = pk([16, 32, 64, 128]), H2 = ri(5, 60), d = pk([4, 8, 24]), B = W * H2 * d / 8; return { text: `An image is ${W} pixels wide with a colour depth of ${d} bits and a file size of ${B.toLocaleString('en-GB')} bytes. How many pixels high is it?`, label: 'Answer (pixels)', answer: H2, explain: `${B} × 8 = ${B * 8} bits; ÷ (${W} × ${d}) = ${H2} pixels high.` }; }
      const c = pk([3, 5, 6, 9, 12, 20, 30, 50, 100, 200]), W = pk([8, 16, 40, 80]), H2 = ri(4, 30), d = TT.pxBitsFor(c), B = W * H2 * d / 8;
      return { text: `${/^8/.test(W) ? 'An' : 'A'} ${W} × ${H2} picture uses ${c} different colours, stored with the fewest bits per pixel possible. What is its file size in bytes?`, label: 'Answer (bytes)', answer: B, explain: `${c} colours need ${d} bits (2^${d} = ${2 ** d} ≥ ${c}). ${W} × ${H2} × ${d} = ${W * H2 * d} bits ÷ 8 = ${B} bytes.` };
    }
    const k = ri(0, 2), w = pk([16, 32, 64, 100, 200, 640]), h = pk([8, 16, 50, 100, 480]), d = pk([1, 2, 4, 8, 16, 24]);
    if (k === 0) return { text: `An image is ${w} × ${h} pixels with a colour depth of ${d} bits. What is its file size in bytes?`, label: 'Answer (bytes)', answer: TT.pxSize(w, h, d).bytes };
    if (k === 1) return { text: `How many different colours can a ${d}-bit colour depth show?`, label: 'Answer (colours)', answer: TT.pxColours(d) };
    const c = pk([2, 3, 5, 8, 12, 16, 20, 50, 100, 256]);
    return { text: `A picture uses ${c} different colours. What is the smallest colour depth (bits per pixel) that can store it?`, label: 'Answer (bits)', answer: TT.pxBitsFor(c) };
  };
  TT.pxCheck = (q, input) => Math.abs(parseFloat(String(input).replace(/[ ,]/g, '')) - q.answer) < (q.tol || 1e-6);

  const fmt = x => (+(+x).toFixed(3)).toLocaleString('en-GB');
  TT.tools.pixels = {
    name: 'Pixels & images', subject: 'Computing', level: 'Sec 3–4',
    blurb: 'Paint a bitmap, change its resolution and colour depth, see the binary for each row and work out the file size.',
    mount(el) {
      const MW = 32, MH = 24, RES = [[4, 3], [8, 6], [16, 12], [32, 24]];
      // Master picture at 32 × 24: sky, sun, hills, a house and a tree.
      const master = [];
      for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
        let c = [Math.round(150 + y * 4), Math.round(200 + y * 2), 250];
        if ((x - 25) ** 2 + (y - 5) ** 2 < 10) c = [242, 169, 0];
        const hill = 15 + 2.4 * Math.sin(x / 5) + (x > 20 ? 1 : 0);
        if (y > hill) c = y > hill + 4 ? [11, 122, 75] : [63, 178, 127];
        if (x >= 6 && x <= 13 && y >= 12 && y <= 19) c = (x === 9 || x === 10) && y >= 16 ? [138, 90, 60] : x >= 11 && y >= 13 && y <= 14 ? [255, 241, 168] : [243, 201, 168];
        if (y >= 8 && y < 12 && Math.abs(x - 9.5) <= (y - 7.5) * 1.3) c = [214, 51, 108];
        if (x >= 19 && x <= 20 && y >= 14 && y <= 18) c = [138, 90, 60];
        if ((x - 19.5) ** 2 + ((y - 11) * 1.2) ** 2 < 9) c = [11, 122, 75];
        master.push(c);
      }
      let res = 2, depth = 4, row = 3, colour = [214, 51, 108], painting = false;
      el.innerHTML = `<style>
        .px-svg{width:100%;display:block;border:1px solid var(--line);border-radius:18px;background:#fff;touch-action:none;user-select:none}
        .px-svg rect.px-c{transition:fill .35s ease;stroke:rgba(255,255,255,.55);stroke-width:.6}
        .px-svg text{font:700 11px Nunito,system-ui,sans-serif;fill:#16181f}
        .px-sweep{animation:px-sw 2.4s ease-in-out infinite;fill:#fff;opacity:.35}@keyframes px-sw{from{transform:translateX(0)}to{transform:translateX(calc(var(--px-w) * 1px))}}
        @media (prefers-reduced-motion:reduce){.px-sweep{animation:none;opacity:0}.px-svg rect.px-c{transition:none}}
        .px-pal{display:flex;flex-wrap:wrap;gap:4px;margin:6px 0}.px-pal button{min-width:44px;min-height:44px;padding:0;border-radius:10px;border:2px solid rgba(22,24,31,.25)}
        .px-pal button[aria-pressed=true]{outline:3px solid #16181f;outline-offset:2px}
        .px-256{display:grid;grid-template-columns:repeat(32,1fr);border-radius:10px;overflow:hidden;border:1px solid var(--line);width:100%}.px-256 span{height:14px}.px-256 span.px-on{outline:2px solid #16181f;outline-offset:-2px}
        .px-bin{display:flex;flex-wrap:wrap;gap:6px 8px;font-size:14px;max-height:12em;overflow:auto;padding:8px;border-radius:12px;background:var(--soft)}
        .px-bin span{display:inline-flex;align-items:center;gap:4px}.px-bin i{width:12px;height:12px;border-radius:3px;border:1px solid rgba(22,24,31,.3)}
      </style>
      <div class="split">
        <div><svg id="px-s" class="px-svg" role="img" aria-label="A bitmap picture made of pixels"></svg>
          <p class="note">Paint with your finger or mouse. Tap a row number to see that row in binary.</p></div>
        <div class="panel">
          <label>Colour depth (bits per pixel)</label><div class="seg" role="group" aria-label="Colour depth">${[1, 2, 4, 8, 24].map(b => `<button data-d="${b}">${b}-bit</button>`).join('')}</div>
          <p id="px-dn"></p><div id="px-pal" class="px-pal" role="group" aria-label="Palette"></div>
          <label>Resolution (width × height)</label><div class="seg" role="group" aria-label="Resolution">${RES.map(([w, h], i) => `<button data-r="${i}">${w} × ${h}</button>`).join('')}</div>
          <div class="stepper"><span>Row</span><button id="px-ru" aria-label="Row up">−</button><b id="px-rv"></b><button id="px-rd" aria-label="Row down">+</button></div>
          <div id="px-bin" class="px-bin mono" aria-live="polite"></div>
          <p class="big" id="px-big"></p><ol class="steps" id="px-w"></ol>
          <div class="card"><b>Challenge</b><p id="px-q">Press New challenge.</p><label for="px-a" id="px-al">Answer</label><input id="px-a" inputmode="decimal" autocomplete="off">
            <div class="row"><button class="pri" id="px-new">New challenge</button>${TT.levelSel('px')}<button id="px-chk">Check</button></div><p id="px-r" aria-live="polite"></p></div>
        </div></div>`;
      const $ = id => el.querySelector('#' + id), svg = $('px-s'), G = 16, OX = 30, OY = 10;
      const dims = () => RES[res];
      // Each displayed pixel is the average of its block of the master, stored at the chosen depth.
      const pixel = (x, y) => {
        const [w, h] = dims(), bw = MW / w, bh = MH / h, s = [0, 0, 0];
        for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) { const c = master[(y * bh + j) * MW + x * bw + i]; s[0] += c[0]; s[1] += c[1]; s[2] += c[2]; }
        const avg = s.map(v => Math.round(v / (bw * bh))), idx = TT.pxNearest(avg, depth);
        return { idx, rgb: TT.pxColourOf(idx, depth) };
      };
      const build = () => {
        const [w, h] = dims(), cs = 32 * G / w; row = Math.min(row, h - 1);
        let g = `<defs><filter id="px-sh" x="-5%" y="-5%" width="110%" height="115%"><feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="#16181f" flood-opacity=".18"/></filter></defs>
          <rect x="${OX - 2}" y="${OY - 2}" width="${32 * G + 4}" height="${24 * G + 4}" rx="6" fill="#fff" filter="url(#px-sh)"/>`;
        for (let y = 0; y < h; y++) {
          g += `<text x="${OX - 6}" y="${OY + y * cs + cs / 2 + 4}" text-anchor="end" data-row="${y}" style="cursor:pointer">${y + 1}</text>`;
          for (let x = 0; x < w; x++) g += `<rect class="px-c" id="px-${x}-${y}" x="${OX + x * cs}" y="${OY + y * cs}" width="${cs}" height="${cs}"/>`;
        }
        g += `<rect id="px-row" x="${OX}" width="${32 * G}" height="${cs}" fill="none" stroke="#f2a900" stroke-width="3" rx="2" pointer-events="none"/>
          <clipPath id="px-clip"><rect id="px-clipr" x="${OX}" width="${32 * G}" height="${cs}"/></clipPath><g clip-path="url(#px-clip)" pointer-events="none"><rect id="px-sw" class="px-sweep" x="${OX - cs}" width="${cs}" height="${cs}" style="--px-w:${32 * G + cs}"/></g>`;
        svg.setAttribute('viewBox', `0 0 ${OX + 32 * G + 10} ${OY + 24 * G + 12}`);
        svg.innerHTML = g; paint();
      };
      const paint = () => {
        const [w, h] = dims(), cs = 32 * G / w, codes = [];
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = pixel(x, y); el.querySelector(`#px-${x}-${y}`).setAttribute('fill', hex(p.rgb)); if (y === row) codes.push(p); }
        ['px-row', 'px-clipr', 'px-sw'].forEach(i => $(i).setAttribute('y', OY + row * cs));
        el.querySelectorAll('[data-d]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.d === depth));
        el.querySelectorAll('[data-r]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.r === res));
        $('px-rv').textContent = row + 1;
        $('px-bin').innerHTML = codes.map(p => `<span><i style="background:${hex(p.rgb)}"></i>${depth === 24 ? TT.pxCode(p.idx, 24).replace(/(.{8})(?!$)/g, '$1 ') : TT.pxCode(p.idx, depth)}</span>`).join('');
        const sz = TT.pxSize(w, h, depth);
        $('px-big').textContent = `${fmt(sz.bytes)} bytes`;
        $('px-w').innerHTML = [`File size = width × height × colour depth = ${w} × ${h} × ${depth} = <b>${fmt(sz.bits)} bits</b>`, `÷ 8 bits per byte = <b>${fmt(sz.bytes)} bytes</b>`,
          `÷ 1000 = <b>${fmt(sz.kB)} kB</b> (or ÷ 1024 = ${fmt(sz.KiB)} KiB)`, `Row ${row + 1} needs ${w} pixels × ${depth} bits = ${w * depth} bits.`,
          `A 1920 × 1080 photo at 24-bit: ${fmt(TT.pxSize(1920, 1080, 24).bytes / 1e6)} MB. More pixels or more bits per pixel give a better picture but a bigger file.`].map(x => `<li>${x}</li>`).join('');
      };
      const palette = () => {
        const n = TT.pxColours(depth), P = TT.pxPalette(depth);
        $('px-dn').innerHTML = `${depth} bit${depth > 1 ? 's' : ''} per pixel → 2<sup>${depth}</sup> = <b>${n.toLocaleString('en-GB')}</b> colours.${depth === 24 ? ' 8 bits each for red, green and blue.' : depth === 8 ? ' Here: 3 bits red, 3 bits green, 2 bits blue.' : ''}`;
        const box = $('px-pal'); box.className = 'px-pal';
        if (depth >= 8) {
          // 256 or 16.7 million colours are too many for buttons: pick with the colour input, snapped to the depth.
          const snapC = v => (colour = TT.pxColourOf(TT.pxNearest(H(v), depth), depth));
          snapC(hex(colour));
          const cur = TT.pxNearest(colour, depth);
          box.innerHTML = `<label for="px-cc" style="align-self:center">Pick a colour${depth === 8 ? ' (snaps to the nearest of the 256)' : ''}</label><input type="color" id="px-cc" value="${hex(colour)}" style="min-height:44px;width:88px">`
            + (P ? `<div class="px-256" aria-hidden="true">${P.map((c, i) => `<span style="background:${hex(c)}" class="${i === cur ? 'px-on' : ''}"></span>`).join('')}</div>` : '');
          $('px-cc').onchange = $('px-cc').oninput = e => { snapC(e.target.value); if (P) box.querySelectorAll('.px-256 span').forEach((s, i) => s.className = i === TT.pxNearest(colour, depth) ? 'px-on' : ''); };
          return;
        }
        const ci = TT.pxNearest(colour, depth); colour = P[ci];
        box.innerHTML = P.map((c, i) => `<button data-c="${i}" style="background:${hex(c)}" aria-label="Colour ${TT.pxCode(i, depth)}" aria-pressed="${i === ci}" title="${TT.pxCode(i, depth)}"></button>`).join('');
      };
      $('px-pal').onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; colour = TT.pxPalette(depth)[+b.dataset.c]; $('px-pal').querySelectorAll('[data-c]').forEach(x => x.setAttribute('aria-pressed', x === b)); };
      el.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { depth = +b.dataset.d; palette(); paint(); });
      el.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { res = +b.dataset.r; build(); });
      $('px-ru').onclick = () => { row = Math.max(0, row - 1); paint(); };
      $('px-rd').onclick = () => { row = Math.min(dims()[1] - 1, row + 1); paint(); };
      const at = e => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const q = p.matrixTransform(svg.getScreenCTM().inverse()), [w] = dims(), cs = 32 * G / w; return [Math.floor((q.x - OX) / cs), Math.floor((q.y - OY) / cs)]; };
      const dab = e => {
        const [x, y] = at(e), [w, h] = dims(); if (x < 0 || y < 0 || x >= w || y >= h) return;
        const bw = MW / w, bh = MH / h;
        for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) master[(y * bh + j) * MW + x * bw + i] = colour.slice();
        const p = pixel(x, y); el.querySelector(`#px-${x}-${y}`).setAttribute('fill', hex(p.rgb));
      };
      svg.addEventListener('pointerdown', e => {
        const r = e.target.closest('[data-row]'); if (r) { row = +r.dataset.row; paint(); return; }
        painting = true; svg.setPointerCapture(e.pointerId); dab(e);
      });
      svg.addEventListener('pointermove', e => { if (painting) dab(e); });
      const stop = () => { if (painting) { painting = false; paint(); } };
      svg.addEventListener('pointerup', stop); svg.addEventListener('pointercancel', stop);

      let cq = null;
      $('px-new').onclick = () => {
        cq = TT.pxMakeQ(TT.level('px'));
        $('px-al').textContent = cq.label; $('px-q').textContent = cq.text;
        $('px-a').value = ''; $('px-r').textContent = '';
      };
      $('px-chk').onclick = () => {
        if (!cq) return;
        const ok = TT.pxCheck(cq, $('px-a').value);
        $('px-r').className = ok ? 'ok' : 'bad'; $('px-r').textContent = ok ? `Correct: ${cq.answer.toLocaleString('en-GB')}.${cq.explain ? ' ' + cq.explain : ''}` : 'Not yet. File size = width × height × depth bits, then ÷ 8 for bytes. Colours = 2 to the power of the depth.';
      };
      palette(); build();
    }
  };
  // Printable worksheet questions (worksheet.js): the challenge above as plain text.
  TT.qmakers.pixels = { make: lv => { const key = (a, w) => String(typeof a === 'number' && !Number.isInteger(a) ? +a.toPrecision(6) : a) + (w && w.length <= 200 ? ' — ' + w : ''); const Q = TT.pxMakeQ(lv), u = (/\(([^)]+)\)/.exec(Q.label) || [])[1]; return { q: Q.text, a: key(Q.answer + (u ? ' ' + u : ''), Q.explain) }; } };
})(globalThis.TT = globalThis.TT || {});
