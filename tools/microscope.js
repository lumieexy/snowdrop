(TT => {
  // Units in micrometres. 1 cm = 10 mm, 1 mm = 1000 µm, 1 µm = 1000 nm. 'um' is accepted for µm.
  TT.MI_UM = { nm: 0.001, 'µm': 1, um: 1, mm: 1000, cm: 10000 };
  const clean = x => +(+x).toPrecision(12); // drop floating-point noise such as 0.30000000000000004
  TT.miToUm = (v, u) => { if (!(u in TT.MI_UM)) throw new Error('unknown unit ' + u); return clean(v * TT.MI_UM[u]); };
  TT.miConvert = (v, from, to) => clean(TT.miToUm(v, from) / TT.MI_UM[to]);
  TT.miTotal = (eyepiece, objective) => eyepiece * objective;
  // magnification = image size ÷ actual size, with both sizes in the same unit first.
  TT.miMag = (img, imgU, act, actU) => clean(TT.miToUm(img, imgU) / TT.miToUm(act, actU));
  TT.miActual = (img, imgU, mag, outU = 'µm') => clean(TT.miToUm(img, imgU) / mag / TT.MI_UM[outU]);
  TT.miImage = (act, actU, mag, outU = 'mm') => clean(TT.miToUm(act, actU) * mag / TT.MI_UM[outU]);
  // Field of view diameter in µm: field number (mm, printed on the eyepiece, 18 here) ÷ objective magnification.
  TT.miFov = (objective, fieldNumber = 18) => clean(fieldNumber * 1000 / objective);

  // Challenge questions: {text, ans, why}. Level 2 (Medium) is the original question set, unchanged.
  TT.miCheck = (v, ans) => Math.abs(v - ans) < 1e-6 * Math.max(1, Math.abs(ans));
  TT.miMakeQ = (lv = 2, rng = Math.random) => {
    const pick = a => a[Math.floor(rng() * a.length)], rint = (a, b) => a + Math.floor(rng() * (b - a + 1));
    if (lv === 1) {
      const kind = rint(0, 2);
      if (kind === 0) { const o = pick([4, 10, 40]); return { text: `An eyepiece of ×10 is used with a ×${o} objective. What is the total magnification? (Multiply the two lenses.)`, ans: 10 * o, why: `Total magnification = eyepiece × objective = 10 × ${o} = ${10 * o}.` }; }
      if (kind === 1) { const v = pick([1, 2, 3, 5, 8]); return { text: `Convert ${v} mm into µm. (1 mm = 1000 µm)`, ans: v * 1000, why: `${v} mm × 1000 = ${v * 1000} µm.` }; }
      const act = pick([10, 20, 25, 50]), M = pick([10, 20, 40, 100]), img = act * M;
      return { text: `A cell is ${act} µm long. Its image is ${img} µm long (both in µm, so no converting). What is the magnification?`, ans: M, why: `Magnification = image size ÷ actual size = ${img} ÷ ${act} = ${M}.` };
    }
    if (lv === 3) {
      const kind = rint(0, 4);
      if (kind === 0) {
        const act = pick([15, 24, 36, 45, 60, 75, 120, 150]), M = pick([200, 250, 400, 500, 800, 1000]), cm = clean(act * M / 10000);
        return { text: `A student's drawing of a cell is ${cm} cm long. The drawing is at ×${M}. What is the actual length of the cell in µm?`, ans: act, why: `${cm} cm = ${clean(cm * 10000)} µm (× 10 000). Actual size = image ÷ magnification = ${clean(cm * 10000)} ÷ ${M} = ${act} µm.` };
      }
      if (kind === 1) {
        const e = pick([10, 15]), o = pick([10, 40]), act = pick([12, 20, 25, 30, 40]), mm = clean(act * e * o / 1000);
        return { text: `A photo is taken through a microscope with a ×${e} eyepiece and a ×${o} objective, so the photo has the same total magnification. A cell in the photo is ${mm} mm long. What is its actual length in µm?`, ans: act, why: `Total magnification = ${e} × ${o} = ${e * o}. ${mm} mm = ${clean(mm * 1000)} µm, and ${clean(mm * 1000)} ÷ ${e * o} = ${act} µm.` };
      }
      if (kind === 2) {
        const o = pick([4, 10, 40]), fov = TT.miFov(o), L = pick([50, 60, 75, 90, 100, 150, 180, 225, 300, 450, 500].filter(l => fov % l === 0 && fov / l >= 3 && fov / l <= 60)), n = fov / L;
        return { text: `With the ×${o} objective, the field of view is ${fov} µm across. About ${n} cells fit end to end across its diameter. Estimate the length of one cell in µm.`, ans: L, why: `One cell ≈ field of view ÷ number of cells = ${fov} ÷ ${n} = ${L} µm.` };
      }
      if (kind === 3) {
        const bar = pick([10, 20, 25, 40, 50]), lab = pick([10, 20, 50, 100]), r = pick([0.5, 1.5, 2, 2.5, 3, 4]), img = clean(bar * r);
        return { text: `On a drawing, a scale bar ${bar} mm long represents ${lab} µm. A cell on the same drawing is ${img} mm long. What is the actual length of the cell in µm?`, ans: clean(lab * r), why: `Magnification = ${bar * 1000} µm ÷ ${lab} µm = ×${clean(bar * 1000 / lab)}. Actual = ${clean(img * 1000)} µm ÷ ${clean(bar * 1000 / lab)} = ${clean(lab * r)} µm (or: the cell is ${r} scale bars long).` };
      }
      const act = pick([20, 25, 40, 50, 80]), M = pick([150, 250, 400, 600, 800, 1200]), cm = clean(act * M / 10000);
      return { text: `A cell that is ${act} µm across appears ${cm} cm across in a textbook photo. What is the magnification of the photo?`, ans: M, why: `${cm} cm = ${clean(cm * 10000)} µm. Magnification = ${clean(cm * 10000)} ÷ ${act} = ×${M}.` };
    }
    const why = 'Change mm to µm first (× 1000), then use magnification = image size ÷ actual size.';
    const kind = rint(0, 3), act = pick([20, 25, 40, 50, 60, 80, 120, 250]), M = pick([40, 100, 200, 250, 400, 500]);
    if (kind === 0) { const o = pick([4, 10, 40]), e = pick([5, 10, 15]); return { text: `An eyepiece of ×${e} is used with a ×${o} objective. What is the total magnification?`, ans: TT.miTotal(e, o), why }; }
    if (kind === 1) { const img = TT.miImage(act, 'µm', M, 'mm'); return { text: `A cell is ${act} µm long. In a drawing it is ${img} mm long. What is the magnification of the drawing?`, ans: M, why }; }
    if (kind === 2) { const img = TT.miImage(act, 'µm', M, 'mm'); return { text: `A drawing of a cell is ${img} mm long at ×${M}. What is the actual length of the cell in µm?`, ans: act, why }; }
    const v = pick([0.05, 0.2, 0.25, 1.5, 3]); return { text: `Convert ${v} mm into µm.`, ans: TT.miConvert(v, 'mm', 'µm'), why };
  };

  const PARTS = {
    eyepiece: ['Eyepiece lens', 'The lens you look through. It magnifies the image again, usually ×10.'],
    tube: ['Body tube', 'Holds the eyepiece and the objective lens the right distance apart, and keeps out stray light.'],
    nosepiece: ['Revolving nosepiece', 'Holds the objective lenses. Turn it until the next objective clicks into place above the slide.'],
    objective: ['Objective lenses', 'The lenses nearest the specimen, usually ×4, ×10 and ×40. The longer the lens, the higher its magnification. Always start with the lowest power to find the specimen.'],
    clips: ['Stage clips', 'Hold the slide still on the stage.'],
    stage: ['Stage', 'The flat platform for the slide. Light passes up through the hole in the middle.'],
    diaphragm: ['Diaphragm', 'Opens and closes to control how much light passes up through the specimen. Less light often gives more contrast.'],
    light: ['Light source', 'A lamp (or a mirror on older microscopes) that shines light up through the thin specimen into the lenses.'],
    coarse: ['Coarse focus knob', 'Moves the stage a large distance to bring the specimen roughly into focus. Use it only with the low-power objectives: with ×40 the lens could hit and crack the slide.'],
    fine: ['Fine focus knob', 'Moves the stage a tiny distance to make the image sharp. Use it at high power.'],
    arm: ['Arm', 'Joins the top of the microscope to the base. Carry the microscope by the arm, with your other hand under the base.'],
    base: ['Base', 'The heavy bottom that keeps the microscope steady.']
  };
  const OBJ = { 4: { len: 40, band: '#e53935', ang: -38 }, 10: { len: 54, band: '#fdd835', ang: 0 }, 40: { len: 72, band: '#1e88e5', ang: 38 } };
  const FOCUS = { 4: 12, 10: 12.2, 40: 12.4 }; // nearly parfocal: after changing lens only a touch of fine focus is needed
  const SPEC = {
    onion: { name: 'Onion epidermis (iodine stain)', cell: 'An onion epidermis cell is about 250 µm long and 70 µm wide.', size: 250, note: 'Iodine stains the nuclei and cell walls yellow-brown. No chloroplasts: the onion bulb grows underground.' },
    cheek: { name: 'Cheek cells (methylene blue)', cell: 'A cheek cell is about 60 µm across.', size: 60, note: 'Methylene blue stains the nucleus dark blue. No cell wall: the cells are rounded and irregular.' }
  };
  const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  // Specimens drawn in micrometres, centred on 0,0, big enough to fill the ×4 field (4500 µm).
  const specimen = k => {
    const R = rng(k === 'onion' ? 7 : 11); let g = '';
    if (k === 'onion') {
      for (let row = -34; row < 34; row++) { const y = row * 70, off = (row % 2) * 120 + R() * 40; for (let x = -2400 - off; x < 2400; x += 260) { const w = 240 + R() * 40; g += `<rect x="${x.toFixed(0)}" y="${y}" width="${w.toFixed(0)}" height="68" rx="10" style="fill:#f3e3b0;stroke:#9a7428;stroke-width:1.4" vector-effect="non-scaling-stroke"/><ellipse cx="${(x + 40 + R() * (w - 80)).toFixed(0)}" cy="${y + 34}" rx="13" ry="10" style="fill:#a8792e"/>`; } }
    } else {
      for (let i = 0; i < 260; i++) {
        const a = R() * 6.283, d = Math.sqrt(R()) * 2300, cx = Math.cos(a) * d, cy = Math.sin(a) * d, r = 26 + R() * 8;
        const pts = [...Array(7)].map((_, j) => { const b = j / 7 * 6.283 + R() * 0.4, rr = r * (0.8 + R() * 0.35); return `${(cx + Math.cos(b) * rr).toFixed(0)},${(cy + Math.sin(b) * rr).toFixed(0)}`; });
        g += `<polygon points="${pts.join(' ')}" style="fill:rgba(170,200,240,.55);stroke:#4a74b8;stroke-width:1.2;stroke-linejoin:round" vector-effect="non-scaling-stroke"/><circle cx="${(cx + (R() - .5) * 8).toFixed(0)}" cy="${(cy + (R() - .5) * 8).toFixed(0)}" r="5.5" style="fill:#1f3f8a"/>`;
      }
    }
    return g;
  };

  TT.tools.microscope = {
    name: 'Microscope & magnification', subject: 'Biology', level: 'Sec 1–4',
    blurb: 'Learn the parts of a light microscope, switch objective lenses to zoom into onion or cheek cells, focus the image, and work out magnification = image size ÷ actual size with unit conversions.',
    mount(el) {
      const still = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const s = { obj: 4, spec: 'onion', coarse: 12, fine: 0, sel: 'objective', shown: 280 / 4500, ans: null };
      el.classList.add('mi-root');
      const lab = (o, t, x, y, tx, ty) => { const L = tx < 250; return `<g class="mi-lab" data-o="${o}"><line x1="${x}" y1="${y}" x2="${tx + (L ? 4 : -4)}" y2="${ty}"/><circle cx="${x}" cy="${y}" r="2.4"/><text x="${tx}" y="${ty + 4}" text-anchor="${L ? 'end' : 'start'}">${t}</text></g>`; };
      const objs = Object.entries(OBJ).map(([m, o]) => `<g transform="rotate(${o.ang} 250 272)" data-o="objective"><rect x="241" y="282" width="18" height="${o.len}" rx="3" style="fill:url(#mi-chrome);stroke:#6b7280;stroke-width:1"/><rect x="241" y="${282 + o.len * .45}" width="18" height="5" style="fill:${o.band}"/><rect x="244" y="${280 + o.len}" width="12" height="6" rx="2" style="fill:#4b5563"/><text x="250" y="${282 + o.len * .3}" text-anchor="middle" style="font:800 7px Nunito,system-ui,sans-serif;fill:#1f2633">×${m}</text></g>`).join('');
      const knurl = r => [...Array(12)].map((_, i) => { const a = i * Math.PI / 6; return `<line x1="${(Math.cos(a) * r * .55).toFixed(1)}" y1="${(Math.sin(a) * r * .55).toFixed(1)}" x2="${(Math.cos(a) * r * .95).toFixed(1)}" y2="${(Math.sin(a) * r * .95).toFixed(1)}"/>`; }).join('');

      el.innerHTML = `<style>
        .mi-root [hidden]{display:none!important}
        .mi-svg{width:100%;height:auto;display:block;background:#fff;border:1px solid var(--line);border-radius:16px}
        .mi-svg [data-o]{cursor:pointer}.mi-svg [data-o]:hover{filter:brightness(1.08)}
        .mi-svg .mi-sel{filter:drop-shadow(0 0 2px #e4002b) drop-shadow(0 0 5px rgba(228,0,43,.55))}
        .mi-lab text{font:700 12.5px Nunito,system-ui,sans-serif;fill:#1f2633}.mi-lab line{stroke:#8a94a6;stroke-width:1}.mi-lab circle{fill:#4b5567}
        .mi-turret{transform-box:view-box;transform-origin:250px 272px;transition:transform .6s cubic-bezier(.4,0,.2,1)}
        .mi-move{transition:transform .25s ease}
        .mi-view{width:100%;max-width:440px;height:auto;display:block;margin:0 auto;border-radius:50%;background:#111;box-shadow:0 6px 18px rgba(0,0,0,.25)}
        .mi-in{max-width:9em}
        @media (prefers-reduced-motion:reduce){.mi-turret,.mi-move{transition:none}}
      </style>
      <div class="split">
        <div>
          <svg id="mi-svg" class="mi-svg" viewBox="0 0 500 500" role="img" aria-label="Labelled light microscope. Click a part.">
            <defs>
              <linearGradient id="mi-body" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2f3542"/><stop offset=".4" stop-color="#5b6475"/><stop offset="1" stop-color="#262b36"/></linearGradient>
              <linearGradient id="mi-chrome" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9aa3ae"/><stop offset=".45" stop-color="#f4f6f8"/><stop offset="1" stop-color="#7d8692"/></linearGradient>
              <linearGradient id="mi-base" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a5262"/><stop offset="1" stop-color="#1f232c"/></linearGradient>
              <radialGradient id="mi-lamp" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fffbe0"/><stop offset=".6" stop-color="#ffe27a"/><stop offset="1" stop-color="#ffc107" stop-opacity="0"/></radialGradient>
              <filter id="mi-sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="4" stdDeviation="5" flood-color="#000" flood-opacity=".22"/></filter>
            </defs>
            <ellipse cx="250" cy="484" rx="150" ry="8" fill="#000" opacity=".12"/>
            <path d="M120 450 Q120 438 134 438 L370 438 Q384 438 384 450 L384 470 Q384 480 372 480 L132 480 Q120 480 120 470Z" data-o="base" style="fill:url(#mi-base)" filter="url(#mi-sh)"/>
            <path d="M150 440 C140 380 150 330 170 300 C186 276 204 240 222 210 L240 214 C226 250 206 286 192 312 C176 342 174 390 182 440Z" data-o="arm" style="fill:url(#mi-body);stroke:#1f232c;stroke-width:1"/>
            <g data-o="light"><circle cx="250" cy="426" r="30" fill="url(#mi-lamp)"/><rect x="232" y="420" width="36" height="14" rx="4" style="fill:#d7dbe0;stroke:#6b7280"/><circle cx="250" cy="420" r="9" style="fill:#fff6c8;stroke:#c9a227;stroke-width:1.5"/></g>
            <path d="M250 412 L250 385" style="stroke:#ffd54f;stroke-width:6;opacity:.6;stroke-linecap:round;pointer-events:none"/>
            <g id="mi-stageG" class="mi-move">
              <rect x="232" y="384" width="36" height="12" rx="3" data-o="diaphragm" style="fill:url(#mi-chrome);stroke:#6b7280"/>
              <path d="M240 390 L260 390" style="stroke:#374151;stroke-width:2;pointer-events:none"/>
              <rect x="170" y="370" width="180" height="12" rx="3" data-o="stage" style="fill:url(#mi-body);stroke:#1f232c" filter="url(#mi-sh)"/>
              <rect x="205" y="364" width="90" height="6" rx="1" style="fill:#d6ecf7;stroke:#7fb0cc;stroke-width:1;pointer-events:none"/>
              <ellipse cx="250" cy="366" rx="9" ry="2" style="fill:${'#c79a3a'};pointer-events:none" id="mi-dot"/>
              <path d="M182 364 L214 360 M318 364 L286 360" data-o="clips" style="stroke:#c0c6cf;stroke-width:3.5;stroke-linecap:round"/>
            </g>
            <g data-o="coarse"><circle cx="172" cy="330" r="26" style="fill:url(#mi-chrome);stroke:#6b7280;stroke-width:1.2"/><g id="mi-kc" transform="translate(172 330)" style="stroke:#6b7280;stroke-width:1.4">${knurl(26)}</g></g>
            <g data-o="fine"><circle cx="172" cy="330" r="12" style="fill:#3f4756;stroke:#1f232c;stroke-width:1"/><g id="mi-kf" transform="translate(172 330)" style="stroke:#9aa3ae;stroke-width:1.2">${knurl(12)}</g></g>
            <rect x="232" y="110" width="36" height="150" rx="4" data-o="tube" style="fill:url(#mi-body);stroke:#1f232c" filter="url(#mi-sh)"/>
            <path d="M218 214 L232 214 L232 250 L222 250Z" style="fill:url(#mi-body);pointer-events:none"/>
            <g data-o="eyepiece"><rect x="237" y="58" width="26" height="54" rx="3" style="fill:url(#mi-chrome);stroke:#6b7280"/><ellipse cx="250" cy="58" rx="13" ry="4" style="fill:#7fb3d5;stroke:#4b6f8a"/><rect x="237" y="96" width="26" height="5" style="fill:#374151"/><text x="250" y="84" text-anchor="middle" style="font:800 8px Nunito,system-ui,sans-serif;fill:#1f2633">×10</text></g>
            <g id="mi-turret" class="mi-turret">${objs}<path d="M222 262 L278 262 L284 284 L216 284Z" data-o="nosepiece" style="fill:url(#mi-chrome);stroke:#6b7280"/></g>
            ${lab('eyepiece', 'Eyepiece lens (×10)', 263, 75, 330, 70)}${lab('tube', 'Body tube', 268, 180, 330, 170)}${lab('nosepiece', 'Revolving nosepiece', 282, 272, 330, 250)}${lab('objective', 'Objective lenses', 258, 316, 340, 300)}
            ${lab('clips', 'Stage clips', 312, 362, 360, 344)}${lab('stage', 'Stage', 340, 376, 380, 376)}${lab('diaphragm', 'Diaphragm', 268, 392, 380, 400)}${lab('light', 'Light source', 274, 426, 380, 426)}
            ${lab('coarse', 'Coarse focus knob', 156, 312, 120, 270)}${lab('fine', 'Fine focus knob', 168, 336, 120, 350)}${lab('arm', 'Arm', 200, 260, 120, 222)}${lab('base', 'Base', 140, 462, 110, 462)}
          </svg>
          <div class="chips row" id="mi-parts" aria-label="Microscope parts" style="margin-top:8px">${Object.entries(PARTS).map(([k, v]) => `<button class="chip" data-p="${k}">${v[0]}</button>`).join('')}</div>
          <h3 id="mi-name"></h3><p id="mi-fn"></p>
        </div>
        <div>
          <svg id="mi-view" class="mi-view" viewBox="0 0 300 300" role="img" aria-label="View down the microscope">
            <defs><clipPath id="mi-clip"><circle cx="150" cy="150" r="140"/></clipPath><filter id="mi-blur" filterUnits="userSpaceOnUse" x="0" y="0" width="300" height="300"><feGaussianBlur id="mi-bl" stdDeviation="0"/></filter>
              <radialGradient id="mi-vig" cx="50%" cy="50%" r="50%"><stop offset=".75" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient></defs>
            <circle cx="150" cy="150" r="140" fill="#fbf8ef"/>
            <g clip-path="url(#mi-clip)"><g filter="url(#mi-blur)"><g id="mi-zoom"><g id="mi-cells"></g></g></g><g id="mi-bar"></g></g>
            <circle cx="150" cy="150" r="140" fill="url(#mi-vig)" style="pointer-events:none"/><circle cx="150" cy="150" r="141" fill="none" stroke="#000" stroke-width="4"/>
          </svg>
          <div class="row"><span>Objective</span><div class="seg" id="mi-obj" role="group" aria-label="Objective lens">${[4, 10, 40].map(o => `<button data-m="${o}">×${o}</button>`).join('')}</div></div>
          <div class="row"><label for="mi-spec" style="margin-top:0">Slide</label><select id="mi-spec" style="width:auto">${Object.entries(SPEC).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join('')}</select></div>
          <label for="mi-co">Coarse focus</label><input type="range" id="mi-co" min="0" max="20" step="1">
          <label for="mi-fi">Fine focus</label><input type="range" id="mi-fi" min="-10" max="10" step="1">
          <p id="mi-warn" aria-live="polite"></p>
          <ul class="facts" id="mi-facts"></ul>
        </div>
      </div>
      <div class="split" style="margin-top:12px">
        <div class="card"><b>Magnification calculator</b>
          <p class="mono">magnification = image size ÷ actual size</p>
          <div class="row"><label for="mi-find" style="margin-top:0">Find the</label><select id="mi-find" style="width:auto"><option value="mag">magnification</option><option value="act">actual size</option><option value="img">image size</option></select></div>
          <div class="row" id="mi-ri"><label style="margin-top:0">Image size <input type="number" id="mi-img" class="mi-in" value="18" min="0" step="any"></label><select id="mi-imgU" aria-label="Image size unit" style="width:auto"><option>mm</option><option>cm</option><option>µm</option></select></div>
          <div class="row" id="mi-ra"><label style="margin-top:0">Actual size <input type="number" id="mi-act" class="mi-in" value="60" min="0" step="any"></label><select id="mi-actU" aria-label="Actual size unit" style="width:auto"><option>µm</option><option>mm</option><option>nm</option></select></div>
          <div class="row" id="mi-rm"><label style="margin-top:0">Magnification × <input type="number" id="mi-mag" class="mi-in" value="300" min="0" step="any"></label></div>
          <ol class="steps" id="mi-steps"></ol>
        </div>
        <div class="card"><b>Unit converter</b>
          <div class="row"><label style="margin-top:0">Length <input type="number" id="mi-cv" class="mi-in" value="0.25" step="any"></label><select id="mi-cu" aria-label="Unit" style="width:auto"><option>mm</option><option>µm</option><option>cm</option><option>nm</option></select></div>
          <ul class="facts" id="mi-conv"></ul>
          <p class="note">1 cm = 10 mm, 1 mm = 1000 µm, 1 µm = 1000 nm. mm → µm: multiply by 1000. µm → mm: divide by 1000.</p>
        </div>
      </div>
      <div class="card"><b>Challenge</b><p id="mi-q"></p>
        <div class="row"><label for="mi-a" style="margin-top:0;flex:1">Your answer (number only)<input id="mi-a" inputmode="decimal" autocomplete="off"></label><button class="pri" id="mi-chk">Check</button></div>
        <div class="row"><button id="mi-new">New challenge</button>${TT.levelSel('mi')}</div><p id="mi-r" aria-live="polite"></p></div>`;
      const $ = id => el.querySelector('#' + id), nice = x => +(+x).toPrecision(4), svg = $('mi-svg');

      const info = () => {
        $('mi-name').textContent = PARTS[s.sel][0]; $('mi-fn').textContent = PARTS[s.sel][1];
        svg.querySelectorAll('[data-o]').forEach(g => g.classList.toggle('mi-sel', g.dataset.o === s.sel && !g.classList.contains('mi-lab')));
        el.querySelectorAll('[data-p]').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === s.sel));
      };
      const pick = p => { s.sel = p; info(); };
      svg.onclick = e => { const g = e.target.closest('[data-o]'); if (g) pick(g.dataset.o); };
      $('mi-parts').onclick = e => { const b = e.target.closest('[data-p]'); if (b) pick(b.dataset.p); };

      // ---- View down the eyepiece, with an animated zoom between objectives ----
      let anim = 0;
      const setZoom = k => { $('mi-zoom').setAttribute('transform', `translate(150 150) scale(${k.toFixed(5)})`); };
      const zoomTo = target => {
        const from = s.shown, t0 = performance.now(), my = ++anim;
        if (still || !el.isConnected) { s.shown = target; setZoom(target); return; }
        const step = now => {
          if (!el.isConnected || my !== anim) return;
          const u = Math.min(1, (now - t0) / 700), e = u < .5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2;
          s.shown = from * Math.pow(target / from, e); setZoom(s.shown); // geometric easing feels like a steady zoom
          if (u < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      };
      const view = () => {
        const fov = TT.miFov(s.obj), M = TT.miTotal(10, s.obj), px = 280 / fov, sp = SPEC[s.spec];
        el.querySelectorAll('#mi-obj button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.m === s.obj));
        $('mi-turret').style.transform = `rotate(${-OBJ[s.obj].ang}deg)`;
        zoomTo(px);
        const pos = s.coarse + s.fine / 10, err = Math.abs(pos - FOCUS[s.obj]), blur = Math.min(9, err * { 4: 0.8, 10: 2, 40: 5 }[s.obj]);
        $('mi-bl').setAttribute('stdDeviation', blur.toFixed(2));
        $('mi-stageG').style.transform = `translateY(${(-(pos - 12) * 0.8).toFixed(2)}px)`;
        $('mi-kc').setAttribute('transform', `translate(172 330) rotate(${s.coarse * 30})`); $('mi-kf').setAttribute('transform', `translate(172 330) rotate(${s.fine * 18})`);
        $('mi-dot').style.fill = s.spec === 'onion' ? '#c79a3a' : '#5b7fc4';
        const bar = [2000, 1000, 500, 200, 100, 50].find(b => b * px <= 90) || 50, bw = bar * px;
        $('mi-bar').innerHTML = `<rect x="${150 - bw / 2 - 6}" y="236" width="${bw + 12}" height="26" rx="4" fill="#fff" opacity=".8"/><line x1="${150 - bw / 2}" y1="244" x2="${150 + bw / 2}" y2="244" style="stroke:#111;stroke-width:3"/><text x="150" y="258" text-anchor="middle" style="font:800 11px Nunito,system-ui,sans-serif;fill:#111">${bar >= 1000 ? bar / 1000 + ' mm' : bar + ' µm'}</text>`;
        const sharp = blur < 0.35;
        $('mi-facts').innerHTML = `<li>Total magnification = eyepiece × objective = 10 × ${s.obj} = <b>×${M}</b></li><li>Field of view ≈ ${nice(fov / 1000)} mm = ${nice(fov)} µm across. Higher power: a smaller area, seen in more detail.</li><li>${sp.cell} Image of one cell at ×${M}: ${nice(TT.miImage(sp.size, 'µm', M, 'mm'))} mm (actual × magnification).</li><li>${sp.note}</li><li class="${sharp ? 'ok' : 'bad'}">${sharp ? 'In focus.' : s.obj === 40 ? 'Blurred: use the FINE focus knob only.' : 'Blurred: turn the focus knobs until the cells are sharp.'}</li>`;
      };
      const spec = () => { $('mi-spec').value = s.spec; $('mi-cells').innerHTML = specimen(s.spec); };
      el.querySelectorAll('#mi-obj button').forEach(b => b.onclick = () => { s.obj = +b.dataset.m; $('mi-warn').textContent = ''; view(); });
      $('mi-spec').onchange = e => { s.spec = e.target.value; spec(); view(); };
      $('mi-co').oninput = e => {
        s.coarse = +e.target.value;
        $('mi-warn').textContent = s.obj === 40 ? 'Careful! Never use the coarse focus knob with the ×40 objective: it moves the stage so far that the lens can hit and crack the slide. Use the fine focus knob.' : '';
        $('mi-warn').className = s.obj === 40 ? 'bad' : ''; view();
      };
      $('mi-fi').oninput = e => { s.fine = +e.target.value; view(); };

      // ---- Calculator and converter ----
      const calc = () => {
        const f = $('mi-find').value, img = +$('mi-img').value, iu = $('mi-imgU').value, act = +$('mi-act').value, au = $('mi-actU').value, mag = +$('mi-mag').value;
        $('mi-ri').hidden = f === 'img'; $('mi-ra').hidden = f === 'act'; $('mi-rm').hidden = f === 'mag';
        let st;
        if (f === 'mag') st = act > 0 ? [`Change both sizes to µm: image = ${img} ${iu} = ${nice(TT.miToUm(img, iu))} µm; actual = ${act} ${au} = ${nice(TT.miToUm(act, au))} µm.`, `Magnification = image ÷ actual = ${nice(TT.miToUm(img, iu))} ÷ ${nice(TT.miToUm(act, au))}`, `<b>= ×${nice(TT.miMag(img, iu, act, au))}</b> (no unit)`] : ['Enter an actual size above 0.'];
        else if (f === 'act') st = mag > 0 ? ['Rearrange: actual size = image size ÷ magnification.', `Image = ${img} ${iu} = ${nice(TT.miToUm(img, iu))} µm`, `Actual = ${nice(TT.miToUm(img, iu))} ÷ ${mag} = <b>${nice(TT.miActual(img, iu, mag))} µm</b> (= ${nice(TT.miActual(img, iu, mag, 'mm'))} mm)`] : ['Enter a magnification above 0.'];
        else st = ['Rearrange: image size = actual size × magnification.', `Actual = ${act} ${au} = ${nice(TT.miToUm(act, au))} µm`, `Image = ${nice(TT.miToUm(act, au))} × ${mag} = ${nice(TT.miToUm(act, au) * mag)} µm = <b>${nice(TT.miImage(act, au, mag))} mm</b>`];
        $('mi-steps').innerHTML = st.map(x => `<li>${x}</li>`).join('');
      };
      ['mi-find', 'mi-img', 'mi-imgU', 'mi-act', 'mi-actU', 'mi-mag'].forEach(id => $(id).oninput = calc);
      const conv = () => { const v = +$('mi-cv').value, u = $('mi-cu').value; $('mi-conv').innerHTML = ['cm', 'mm', 'µm', 'nm'].filter(x => x !== u).map(x => `<li>${nice(v)} ${u} = <b>${nice(TT.miConvert(v, u, x))} ${x}</b></li>`).join(''); };
      $('mi-cv').oninput = $('mi-cu').oninput = conv;

      // ---- Challenge ----
      const newQ = () => {
        $('mi-r').textContent = ''; $('mi-a').value = '';
        s.lv = TT.level('mi'); s.q = TT.miMakeQ(s.lv); s.ans = s.q.ans; $('mi-q').textContent = s.q.text;
      };
      $('mi-new').onclick = newQ; $('mi-lvl').onchange = newQ;
      const check = () => {
        if (s.ans == null) return;
        const v = parseFloat($('mi-a').value.replace(/[×x,\s]/gi, ''));
        if (Number.isNaN(v)) { $('mi-r').textContent = 'Type a number.'; $('mi-r').className = 'bad'; return; }
        const ok = TT.miCheck(v, s.ans);
        $('mi-r').textContent = ok ? 'Correct, well done!' + (s.lv === 2 ? '' : ' ' + s.q.why) : `Not yet: the answer is ${s.ans}. ${s.q.why}`;
        $('mi-r').className = ok ? 'ok' : 'bad';
      };
      $('mi-chk').onclick = check; $('mi-a').onkeydown = e => { if (e.key === 'Enter') check(); };

      $('mi-co').value = s.coarse; $('mi-fi').value = s.fine;
      spec(); s.shown = 280 / TT.miFov(s.obj); setZoom(s.shown); view(); info(); calc(); conv(); newQ();
    }
  };
  // Printable worksheet questions (worksheet.js): the challenge above as plain text.
  TT.qmakers.microscope = { make: lv => { const key = (a, w) => String(typeof a === 'number' && !Number.isInteger(a) ? +a.toPrecision(6) : a) + (w && w.length <= 200 ? ' — ' + w : ''); const Q = TT.miMakeQ(lv); return { q: Q.text, a: key(Q.ans, Q.why) }; } };
})(globalThis.TT = globalThis.TT || {});
