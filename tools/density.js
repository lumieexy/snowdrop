(TT => {
  const G = 10;
  // ---- Pure logic ----
  TT.density = (m, V) => m / V;
  TT.floats = (rhoObj, rhoLiq) => rhoObj < rhoLiq;
  // Fraction of a floating object under the surface (1 = fully under, it sinks or just hovers).
  TT.submerged = (rhoObj, rhoLiq) => Math.min(1, rhoObj / rhoLiq);
  // Lowering an object of height h into a full can: how much of it is under the water line, 0 to 1 (y grows downwards).
  TT.dipped = (top, h, water) => Math.min(1, Math.max(0, (top + h - water) / h));
  TT.pressure = (F, A) => F / A;
  // Pressure from a liquid column, ρ in kg/m³, h in m → Pa.
  TT.liquidPressure = (h, rho, g = G) => h * rho * g;
  TT.ATM = 1.0e5; // Pa, approximate atmospheric pressure at sea level
  // Presses and manometers: F2 = F1 × A2 ÷ A1; the gauge pressure difference gives the height difference h = Δp ÷ (ρ × g).
  TT.pressLaw = { F2: (F1, A1, A2) => F1 * A2 / A1, h: (dp, rho) => dp / (rho * G) };
  // Pressure-on-solids working lines (checks/pressure.js reads them). Areas to 4 significant figures; the knife areas are powers of ten.
  const area = x => String(+(+x).toPrecision(4)), nf = x => Math.round(x).toLocaleString('en');
  TT.brickWork = (a, b, note) => { const A = a * b, P = TT.pressure(40, A); return ['Force = weight = mg = 4 × 10 = <span data-num>40</span> N (the same every way up)', `Area = ${area(a)} m × ${area(b)} m = <span data-num>${area(A)}</span> m² (${note})`, `<code>pressure = F ÷ A = <span data-num>40</span> ÷ <span data-num>${area(A)}</span> = <span data-num>${nf(P)}</span> Pa</code>`, 'Same force on a smaller area gives a bigger pressure, so the brick sinks further into the sand.']; };
  TT.knifeWork = F => [`Sharp edge: 0.1 mm wide × 10 cm long = 1 × 10⁻⁵ m². <code>p = ${F} ÷ (1 × 10⁻⁵) = <span data-num>${nf(TT.pressure(F, 1e-5))}</span> Pa</code>`, `Blunt edge: 1 mm wide × 10 cm long = 1 × 10⁻⁴ m². <code>p = ${F} ÷ (1 × 10⁻⁴) = <span data-num>${nf(TT.pressure(F, 1e-4))}</span> Pa</code>`, 'The sharp knife\'s area is 10 times smaller, so the pressure is 10 times bigger with the same push: it cuts easily. That is also why nails are pointed and tractors have wide tyres.'];
  // Displacement-can challenge at level 1 Easy, 2 Medium, 3 Hard: {q, a, tol, label, work}. g = 10 N/kg, water 1000 kg/m³.
  const d2 = x => +(+x).toFixed(2);
  TT.densityQ = lv => {
    if (lv === 1) {
      const V = TT.pick([10, 20, 50]), rho = TT.pick([2, 3, 4, 5]);
      return { q: `A stone has mass ${rho * V} g. It pushes ${V} cm³ of water out of a displacement can, so its volume is ${V} cm³. Density = mass ÷ volume. Find its density.`, a: rho, tol: 0.01, label: 'Density (g/cm³)', work: `${rho * V} ÷ ${V} = ${rho} g/cm³.` };
    }
    if (lv === 3) {
      const kind = TT.rint(0, 3);
      if (kind === 0) { // measuring cylinder, answer in kg/m³
        const V1 = TT.pick([30, 40, 45, 52]), V = TT.pick([12, 15, 18, 24]), rho = TT.pick([2.6, 2.7, 7.8, 8.9, 11.3]), m = d2(rho * V);
        return { q: `The water in a measuring cylinder reads ${V1} cm³. A metal block of mass ${m} g is lowered in and the reading rises to ${V1 + V} cm³. Find the density of the metal in kg/m³.`, a: rho * 1000, tol: 5, label: 'Density (kg/m³)',
          work: `Volume = ${V1 + V} − ${V1} = ${V} cm³. Density = ${m} ÷ ${V} = ${rho} g/cm³ = ${rho * 1000} kg/m³ (× 1000).` };
      }
      if (kind === 1) { // reverse: find the mass
        const V = TT.pick([35, 48, 64, 75]), rho = TT.pick([0.92, 2.7, 7.9, 19.3]);
        return { q: `An object pushes ${V} cm³ of water out of a displacement can. Its material has density ${rho} g/cm³. What is its mass? Give your answer to 1 d.p.`, a: rho * V, tol: 0.051, label: 'Mass (g)', work: `Mass = density × volume = ${rho} × ${V} = ${+(rho * V).toFixed(1)} g.` };
      }
      if (kind === 2) { // depth from total pressure
        const h = TT.pick([4, 7.5, 12, 18, 25]), rho = TT.pick([[1000, 'fresh water'], [1030, 'sea water']]), P = TT.ATM + TT.liquidPressure(h, rho[0]);
        return { q: `The total pressure on a diver in ${rho[1]} (density ${rho[0]} kg/m³) is ${+(P / 1000).toFixed(2)} kPa. Atmospheric pressure is 100 kPa and g = 10 N/kg. How deep is the diver? Give your answer to 1 d.p.`, a: h, tol: 0.06, label: 'Depth (m)',
          work: `Pressure from the water = ${+(P / 1000).toFixed(2)} − 100 = ${+((P - TT.ATM) / 1000).toFixed(2)} kPa. h = P ÷ (ρg) = ${+(P - TT.ATM).toFixed(0)} ÷ (${rho[0]} × 10) = ${h} m.` };
      }
      // block standing on its smallest face: largest pressure
      const [a, b, c] = TT.pick([[10, 20, 40], [5, 10, 20], [8, 15, 25], [4, 12, 30]]), m = TT.pick([2, 4.8, 6, 12]), A = a * b / 1e4, P = m * 10 / A;
      return { q: `A block of mass ${m} kg measures ${a} cm × ${b} cm × ${c} cm. It can rest on any face. What is the greatest pressure it can exert on the floor? (g = 10 N/kg)`, a: P, tol: Math.max(0.5, P * 0.005), label: 'Pressure (Pa)',
        work: `Greatest pressure on the smallest face: ${a} cm × ${b} cm = ${d2(A * 1e4)} cm² = ${A} m². Weight = ${m} × 10 = ${m * 10} N. P = ${m * 10} ÷ ${A} = ${+P.toFixed(1)} Pa.` };
    }
    const V = TT.pick([10, 20, 25, 40, 50]), rho = TT.pick([0.8, 1.5, 2.5, 2.7, 7.9, 8.5]);
    return { q: `An object has mass ${d2(rho * V)} g. It pushes ${V} cm³ of water out of a displacement can. Find its density.`, a: rho, tol: 0.01, label: 'Density (g/cm³)', work: `${rho} g/cm³. ${rho < 1 ? 'It would float in water.' : 'It would sink in water.'}` };
  };
  TT.densityQ.check = (q, s) => Math.abs(parseFloat(s) - q.a) < q.tol;

  // Presses and manometers: the working as text, so checks/density-press.js can test every sum on screen.
  const sf3 = x => Number(x.toPrecision(3));
  const showN = x => { if (Number.isInteger(x)) return x.toLocaleString('en'); const v = sf3(x); return Number.isInteger(v) ? v.toLocaleString('en') : String(v); };
  // Hydraulic press. s = {A1 cm², A2 cm², F1 N, d1 cm, bub}. With an air bubble the liquid moves less and the air takes some of the work.
  TT.pressHyd = s => {
    const bub = !!s.bub, k = bub ? 0.4 : 1;
    const p = s.F1 / (s.A1 * 1e-4), F2 = s.F1 * s.A2 / s.A1 * k, d2 = s.d1 * s.A1 / s.A2 * k;
    const W1 = s.F1 * s.d1 / 100, W2 = F2 * d2 / 100, area = String(+(s.A1 * 1e-4).toPrecision(4));
    let steps, big;
    if (!bub) {
      big = `Pressure in the liquid: ${showN(p)} Pa, the same at both pistons.`;
      steps = [
        `Pressure in the liquid = force ÷ area: ${s.F1} ÷ ${area} = <b>${showN(p)} Pa</b>.`,
        `Large piston force: F₂ = F₁ × A₂ ÷ A₁ = ${s.F1} × ${s.A2} ÷ ${s.A1} = <b>${showN(F2)} N</b>.`,
        `The same liquid moves into the large cylinder: A₁ × d₁ = ${s.A1} × ${s.d1} = ${showN(s.A1 * s.d1)} cm³. The large piston moves ${showN(s.A1 * s.d1)} ÷ ${s.A2} = <b>${showN(d2)} cm</b>.`,
        `Work in = F₁ × d₁ ÷ 100 = ${s.F1} × ${s.d1} ÷ 100 = <b>${showN(W1)} J</b>.`,
        `Work out = F₂ × d₂ ÷ 100 = ${showN(F2)} × ${showN(d2)} ÷ 100 = <b>${showN(W2)} J</b>. The press gives more force, not more energy: work out equals work in.`
      ];
    } else {
      big = `With an air bubble the large piston moves less, and the press loses work.`;
      steps = [
        `Air can be compressed, liquid cannot. The push squashes the air bubble first, so little liquid moves into the large cylinder.`,
        `The large piston rises only <b>${showN(d2)} cm</b>, less than it would without the bubble.`,
        `Work in = F₁ × d₁ ÷ 100 = ${s.F1} × ${s.d1} ÷ 100 = <b>${showN(W1)} J</b>.`,
        `Work out is less than work in: <b>${showN(W2)} J</b>. Some of the work went into squashing the air, so it was not passed on.`
      ];
    }
    return { big, steps, p, F2, d2, W1, W2, bub };
  };
  // U-tube manometer. s = {p kPa (gas pressure), liq 0 water | 1 mercury}. h comes out to 3 significant figures and every sum uses that same h.
  TT.pressMan = s => {
    const ATM = TT.ATM, rho = s.liq ? 13600 : 1000, dp = s.p * 1000 - ATM;
    const hm = sf3(Math.abs(dp) / (rho * G)), hs = hm.toPrecision(3), hcm = hm * 100;
    const dpShown = sf3(hm * rho * G), pF = dp < 0 ? ATM - dpShown : ATM + dpShown;
    const big = `Gas pressure: ${showN(pF)} Pa (air is ${showN(ATM)} Pa)`;
    let steps;
    if (hm === 0) steps = ['The levels are equal: the gas is at air pressure.'];
    else steps = [
      dp < 0 ? 'The liquid is higher on the gas side, so the gas pressure is less than air pressure.' : 'The liquid is higher on the open side, so the gas pressure is more than air pressure.',
      `Difference in levels: h = ${hs} m = ${showN(hcm)} cm.`,
      `Pressure from the liquid: h × ρ × g = ${hs} × ${showN(rho)} × 10 = <b>${showN(dpShown)} Pa</b>.`,
      dp < 0 ? `Gas pressure = air pressure − liquid pressure = ${showN(ATM)} − ${showN(dpShown)} = <b>${showN(pF)} Pa</b>` : `Gas pressure = air pressure + liquid pressure = ${showN(ATM)} + ${showN(dpShown)} = <b>${showN(pF)} Pa</b>`,
      `ρ = ${showN(rho)} kg/m³, g = 10 N/kg. Mercury is 13.6 times as dense, so the same pressure difference gives a level difference 13.6 times smaller.`
    ];
    return { big, steps, hm, hs, hcm, dp, dpShown, pF };
  };

  // Floating depth. Simple model: a 10 cm cube block; hollow ball with air's mass ignored. Densities in g/cm³, weights in N (g = 10 N/kg).
  const fdR1 = x => Math.round(x * 10) / 10;
  TT.fdBlock = (b, l) => {
    const sinks = b > l, neutral = b === l;
    return { sinks, neutral, depth: sinks ? 10 : +(10 * b / l).toFixed(2), weight: fdR1(b * 10), push: fdR1(Math.min(b, l) * 10) };
  };
  TT.fdBall = (metal, mv, ov, l) => {
    // The printed mass and average are worked from the rounded mass; the sink decision uses the exact average.
    const exact = metal * mv / ov, mass = fdR1(metal * mv), avg = Math.round(mass / ov * 100) / 100, sinks = exact > l, neutral = exact === l;
    const weight = fdR1(mass / 100), push = fdR1(Math.min(weight, l * ov / 100));
    return { mass, avg, share: sinks ? 100 : +(Math.min(1, exact / l) * 100).toFixed(1), sinks, neutral, weight, push };
  };
  // Height of a sphere cap (cm) that holds the given fraction of the ball's volume under the surface.
  const capH = (r, frac) => { let lo = 0, hi = 2 * r; for (let i = 0; i < 60; i++) { const h = (lo + hi) / 2; if (h * h * (3 * r - h) / (4 * r * r * r) < frac) lo = h; else hi = h; } return (lo + hi) / 2; };
  const FD_HTML = `
    <div class="seg" role="group" aria-label="Object" id="fd-obj"><button data-fd="block" aria-pressed="true">Solid block</button><button data-fd="ball" aria-pressed="false">Hollow ball</button></div>
    ${TT.slide('dn-fd-l', 'Liquid density (g/cm³)', 0.7, 1.3, 0.05, 1)}
    <div id="fd-block"><div class="split"><div>
      ${TT.slide('dn-fd-b', 'Block density (g/cm³)', 0.1, 1.5, 0.05, 0.6)}
    </div><div>
      <svg id="fd-bsvg" viewBox="0 0 420 270" role="img" aria-label="Block floating or sinking" style="width:100%;max-width:420px"></svg>
      <ul class="facts" id="fd-bfacts"></ul>
    </div></div></div>
    <div id="fd-ball" hidden><div class="split"><div>
      <label for="dn-fd-m">Metal</label>
      <select id="dn-fd-m"><option value="Aluminium">Aluminium</option><option value="Steel">Steel</option></select>
      ${TT.slide('dn-fd-mv', 'Volume of metal (cm³)', 10, 100, 5, 20)}
      ${TT.slide('dn-fd-ov', 'Outside volume (cm³)', 50, 600, 10, 200)}
    </div><div>
      <svg id="fd-ssvg" viewBox="0 0 420 270" role="img" aria-label="Hollow ball in the liquid" style="width:100%;max-width:420px"></svg>
      <ul class="facts" id="fd-sfacts"></ul>
    </div></div></div>`;
  const fdMount = sec => {
    const $ = id => sec.querySelector('#' + id), v = id => +$(id).value, out = (id, s) => TT.setOut(sec, id, s);
    const tank = (surfY, body) => `<rect x="110" y="${surfY}" width="200" height="${240 - surfY}" fill="#9ad0ec" opacity=".55"/><line x1="110" y1="${surfY}" x2="310" y2="${surfY}" stroke="#14161f" stroke-width="3"/><line x1="110" y1="240" x2="310" y2="240" stroke="#14161f" stroke-width="4"/>` + body;
    let obj = 'block';
    const drawBlock = () => {
      const b = v('dn-fd-b'), l = v('dn-fd-l'), D = TT.fdBlock(b, l), S = 8, surf = 60;
      out('dn-fd-b', b.toFixed(2) + ' g/cm³'); out('dn-fd-l', l.toFixed(2) + ' g/cm³');
      let top;
      if (D.sinks) top = 240 - 10 * S; else if (D.neutral) top = surf + 12; else top = surf + D.depth * S - 10 * S;
      const cx = 210, pushPx = D.push * 4, wPx = D.weight * 4;
      $('fd-bsvg').innerHTML = tank(surf, `<rect x="${cx - 40}" y="${top}" width="80" height="${10 * S}" fill="#c9a86a" stroke="#14161f" stroke-width="3"/>` +
        TT.arrow(cx, top + 40, cx, top + 40 + wPx, '#d6336c') + TT.arrow(cx + 60, top + 40, cx + 60, top + 40 - pushPx, '#0b7a4b') +
        `<text x="${cx + 66}" y="${top + 46 + wPx / 2}" font-size="14" font-weight="700" fill="#d6336c">weight ${D.weight} N</text>` +
        `<text x="${cx + 66}" y="${top + 40 - pushPx / 2}" font-size="14" font-weight="700" fill="#0b7a4b">upthrust ${D.push} N</text>` +
        `<text x="30" y="262" font-size="14" font-weight="700">block ${b.toFixed(2)} g/cm³ · liquid ${l.toFixed(2)} g/cm³</text>`);
      $('fd-bfacts').innerHTML = [
        D.sinks ? `Block ${b.toFixed(2)} is denser than the liquid ${l.toFixed(2)}, so it <b>sinks</b> to the bottom.`
          : D.neutral ? `Same density as the liquid: <span data-num>it stays wherever it is put, just under the surface</span>.`
          : `Depth under the surface = 10 cm × block ÷ liquid = <span data-num>10 × ${b.toFixed(2)} ÷ ${l.toFixed(2)} = <b>${D.depth} cm</b></span>`,
        `Weight = block density × 1000 cm³ × g = <span data-num>${b.toFixed(2)} × 1000 g ÷ 100 = <b>${D.weight} N</b></span>`,
        `Push of the liquid = <span data-num>${D.push} N</span>${D.sinks ? ' (less than the weight, so it sinks)' : ' (equal to the weight when floating)'}`
      ].map(x => `<li>${x}</li>`).join('');
    };
    const drawBall = () => {
      const metal = { Aluminium: 2.7, Steel: 7.8 }[$('dn-fd-m').value], mv = v('dn-fd-mv'), ovEl = $('dn-fd-ov'), l = v('dn-fd-l');
      // a multiple of 10 keeps the slider's 10-step grid, so 390 and the other whole tens always fit
      if (+ovEl.value < Math.ceil(mv / 10) * 10) ovEl.value = String(Math.ceil(mv / 10) * 10); // keep the 50 to 600 step-10 slider; lift only when the metal would not fit
      const ov = v('dn-fd-ov'), B = TT.fdBall(metal, mv, ov, l);
      out('dn-fd-mv', mv + ' cm³'); out('dn-fd-ov', ov + ' cm³'); out('dn-fd-l', l.toFixed(2) + ' g/cm³');
      const rCm = Math.cbrt(3 * ov / (4 * Math.PI)), r = rCm * 8, cx = 210;
      let cy;
      if (B.sinks) cy = 240 - r; else { const hpx = capH(rCm, B.share / 100) * 8; cy = 60 + hpx - r; }
      const base = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#c9a86a" stroke="#14161f" stroke-width="3"/>`;
      $('fd-ssvg').innerHTML = tank(60, base) + `<defs><clipPath id="fd-clip"><rect x="0" y="60" width="420" height="200"/></clipPath></defs><g clip-path="url(#fd-clip)"><circle cx="${cx}" cy="${cy}" r="${r}" fill="#9ad0ec"/></g><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#14161f" stroke-width="3"/>` +
        `<text x="30" y="262" font-size="14" font-weight="700">${$('dn-fd-m').value} · liquid ${l.toFixed(2)} g/cm³</text>`;
      $('fd-sfacts').innerHTML = [
        `Mass of metal = density × volume = <span data-num>${metal} g/cm³ × ${mv} cm³ = <b>${B.mass} g</b></span>`,
        `Average density = mass ÷ outside volume = <span data-num>${B.mass} g ÷ ${ov} cm³ = <b>${B.avg} g/cm³</b></span>`,
        B.sinks ? 'The average density is more than the liquid, so the ball <b>sinks</b>.'
          : B.neutral ? 'The average density equals the liquid: it stays wherever it is put.'
          : `Share of the ball under the surface = average ÷ liquid = <span data-num><b>${B.share} %</b></span>`,
        `Weight = mass × g = <span data-num>${B.weight} N</span>, push of the liquid = <span data-num>${B.push} N</span>`,
        'Air\'s mass is ignored (simple model).'
      ].map(x => `<li>${x}</li>`).join('');
    };
    const draw = () => (obj === 'block' ? drawBlock() : drawBall());
    sec.querySelectorAll('[data-fd]').forEach(b => b.onclick = () => {
      obj = b.dataset.fd;
      sec.querySelectorAll('[data-fd]').forEach(q => q.setAttribute('aria-pressed', String(q.dataset.fd === obj)));
      $('fd-block').hidden = obj !== 'block'; $('fd-ball').hidden = obj !== 'ball'; draw();
    });
    sec.addEventListener('input', draw); sec.addEventListener('change', draw);
    draw();
  };

  TT.tools.density = {
    name: 'Density & pressure', subject: 'Physics', level: 'P5–Sec 4',
    blurb: 'Float and sink objects in different liquids, find density with a displacement can, and explore pressure on solids, in liquids and in the air.',
    mount(el) {
      const still = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      el.innerHTML = `<style>
        .de-svg{width:100%;display:block;border:2px solid var(--line);border-radius:16px;background:var(--soft);color:var(--ink)}
        .de-svg .ax{stroke:currentColor;stroke-width:2;fill:none}.de-svg .t{font:700 13px Nunito,sans-serif;fill:currentColor;text-anchor:middle}.de-svg .wt{fill:#4dabf7;opacity:.45}
      </style>
      <div class="seg" role="group" aria-label="Topic">${[['float', 'Float or sink'], ['disp', 'Displacement can'], ['solid', 'Pressure on solids'], ['liquid', 'Liquid & air pressure'], ['press', 'Presses and manometers']].map(([k, t]) => `<button data-k="${k}">${t}</button>`).join('')}</div><div id="de-body"></div>`;
      const $ = id => el.querySelector('#' + id), body = $('de-body'), f2 = x => +(+x).toFixed(2), n0 = x => Math.round(x).toLocaleString('en');
      // A reading the student works out: Hide numbers covers it. Values the teacher sets with a slider are not wrapped.
      const N = v => `<span data-num>${v}</span>`;
      let run = 0;
      const sl = (s, k, l, mn, mx, st, u) => `<label for="de-${k}">${l} = <b id="de-${k}v">${s[k]}</b> ${u}</label><input type="range" id="de-${k}" min="${mn}" max="${mx}" step="${st}" value="${s[k]}">`;
      const bind = (s, keys, after) => keys.forEach(k => $('de-' + k).oninput = e => { s[k] = +e.target.value; $('de-' + k + 'v').textContent = s[k]; after(); });
      const LIQ = [['Water', 1.0], ['Sea water', 1.03], ['Cooking oil', 0.92], ['Honey', 1.4], ['Mercury', 13.6]];
      const liqSel = id => `<label for="${id}">Liquid</label><select id="${id}">${LIQ.map(([n, r], i) => `<option value="${i}">${n} (${r} g/cm³)</option>`).join('')}</select>`;

      const float = () => {
        const O = [['Cork', 0.24, '#c08a4a'], ['Wood (pine)', 0.5, '#a0522d'], ['Candle wax', 0.9, '#f1e3c1'], ['Ice', 0.92, '#d0ebff'], ['Rubber', 1.2, '#343a40'], ['Aluminium', 2.7, '#ced4da'], ['Iron', 7.9, '#868e96'], ['Gold', 19.3, '#fcc419']];
        const s = { o: 1, l: 0, m: 60, V: 100, custom: false };
        body.innerHTML = `<div class="split"><svg id="de-s" class="de-svg" viewBox="0 0 520 300" role="img" aria-label="Tank of liquid with an object"></svg>
          <div class="panel"><div class="row chips">${O.map((o, i) => `<button class="chip" data-o="${i}">${o[0]}</button>`).join('')}<button class="chip" data-o="c">Make your own</button></div>${liqSel('de-l')}
          <div id="de-c" hidden>${sl(s, 'm', 'Mass', 10, 300, 5, 'g')}${sl(s, 'V', 'Volume', 20, 200, 5, 'cm³')}</div><div class="big" id="de-big"></div><ul class="facts" id="de-w" aria-live="polite"></ul></div></div>`;
        const draw = () => {
          const [name, rho, col] = s.custom ? ['Your object', TT.density(s.m, s.V), '#ae3ec9'] : O[s.o], [ln, rl] = LIQ[s.l], fr = TT.submerged(rho, rl), fl = TT.floats(rho, rl), surf = 110, bh = 70;
          const top = fl ? surf - bh * (1 - fr) : rho === rl ? 160 : 270 - bh;
          $('de-s').innerHTML = `<rect x="110" y="${surf}" width="300" height="170" style="fill:${s.l === 4 ? '#adb5bd' : s.l === 3 ? '#f59f00' : s.l === 2 ? '#ffe066' : '#4dabf7'};opacity:.45"/><path d="M110 40 V280 H410 V40" class="ax" style="stroke-width:4"/>
            <rect x="220" y="${top}" width="80" height="${bh}" rx="4" style="fill:${col};stroke:#14161f;stroke-width:2"/><text x="260" y="${top + bh / 2 + 5}" class="t" style="fill:#14161f">${f2(rho)}</text><text x="460" y="${surf + 5}" class="t">${ln}</text>`;
          $('de-big').textContent = `${name}: ${fl ? 'floats' : rho === rl ? 'hovers' : 'sinks'}`;
          $('de-w').innerHTML = [s.custom ? `Density = mass ÷ volume = ${s.m} ÷ ${s.V} = <b>${N(f2(rho))} g/cm³</b>` : `Density of ${name.toLowerCase()} = ${N(rho)} g/cm³ (= ${N(n0(rho * 1000))} kg/m³)`,
            fl ? `${N(f2(rho))} < ${rl}: less dense than the ${ln.toLowerCase()}, so it floats with <b>${N(Math.round(fr * 100))}%</b> of it under the surface (${N(f2(rho))} ÷ ${rl}).` : `${N(f2(rho))} ${rho === rl ? '=' : '>'} ${rl}: ${rho === rl ? 'the same density, so it stays wherever you put it' : `denser than the ${ln.toLowerCase()}, so it sinks`}.`,
            'Size does not matter: cut a piece of wood in half and both halves still float, because the density stays the same.',
            s.l === 4 ? 'Mercury is so dense that even iron floats in it. Only gold sinks!' : 'Try the same object in a different liquid.'].map(x => `<li>${x}</li>`).join('');
          el.querySelectorAll('[data-o]').forEach(b => b.setAttribute('aria-pressed', s.custom ? b.dataset.o === 'c' : b.dataset.o == s.o));
        };
        el.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { s.custom = b.dataset.o === 'c'; if (!s.custom) s.o = +b.dataset.o; $('de-c').hidden = !s.custom; draw(); });
        $('de-l').onchange = e => { s.l = +e.target.value; draw(); };
        bind(s, ['m', 'V'], draw);
        draw();
      };

      const disp = tok => {
        const S = [['Small stone', 54, 20], ['Big stone', 135, 50], ['Steel bolt', 158, 20], ['Brass weight', 340, 40], ['Glass marble', 25, 10]];
        let k = 0, p = still ? 1 : 0, go = false, last = 0, ch = null;
        body.innerHTML = `<div class="split"><svg id="de-s" class="de-svg" viewBox="0 0 520 300" role="img" aria-label="Displacement can and measuring cylinder"></svg>
          <div class="panel"><label for="de-o">Object</label><select id="de-o">${S.map((o, i) => `<option value="${i}">${o[0]}</option>`).join('')}</select><div class="row"><button id="de-go" class="pri">Lower it in</button>${TT.speedRow()}</div><ol class="steps" id="de-w"></ol>
          <div class="card"><b>Challenge</b><p id="de-q">Press New challenge.</p><label for="de-a" id="de-al">Density (g/cm³)</label><input id="de-a" inputmode="decimal" autocomplete="off"><div class="row"><button class="pri" id="de-new">New challenge</button>${TT.levelSel('de')}<button id="de-chk">Check</button></div><p id="de-r" aria-live="polite"></p></div></div></div>`;
        const draw = () => {
          const [name, m, V] = S[k], oh = 26 + V / 6, oy = 30 + p * (238 - oh), out = TT.dipped(oy, oh, 120) * V; // ends resting on the bottom of the can (y = 268)
          $('de-s').innerHTML = `<path d="M60 90 V270 H200 V90 M200 120 L250 140" class="ax" style="stroke-width:4"/>
            <line x1="130" y1="10" x2="130" y2="${oy}" class="ax" style="stroke-width:1"/><rect x="${130 - 16 - V / 5}" y="${oy}" width="${32 + V / 2.5}" height="${oh}" rx="8" style="fill:#868e96;stroke:#14161f"/><rect x="62" y="120" width="136" height="148" class="wt"/>
            ${out > 0 && out < V ? `<path d="M200 118 L250 138 Q262 146 262 ${278 - out * 1.8}" style="stroke:#4dabf7;stroke-width:4;fill:none"/>` : ''}
            <path d="M240 150 V280 H290 V150" class="ax" style="stroke-width:3"/><rect x="242" y="${278 - out * 1.8}" width="46" height="${out * 1.8}" class="wt"/>${[0, 20, 40, 60].map(v => `<line x1="290" x2="300" y1="${278 - v * 1.8}" y2="${278 - v * 1.8}" class="ax" style="stroke-width:1"/><text x="320" y="${282 - v * 1.8}" class="t">${v}</text>`).join('')}
            <text x="330" y="140" class="t" style="text-anchor:start">cm³</text><text x="430" y="60" class="t">mass on balance</text><text x="430" y="84" class="t" style="font-size:20px">${m} g</text>`;
          $('de-w').innerHTML = [`Fill the can to the spout, then lower the ${name.toLowerCase()} in gently.`, `The water it pushes out runs into the measuring cylinder: <b>${N(f2(out))} cm³</b>${p < 1 ? ' so far' : ''}. That is the object's volume.`,
            p >= 1 ? `<code>density = m ÷ V = ${m} ÷ ${V} = ${N(f2(TT.density(m, V)))} g/cm³</code>` : 'Wait until it rests on the bottom.', 'This works for irregular objects that you cannot measure with a ruler.'].map(x => `<li>${x}</li>`).join('');
        };
        $('de-o').onchange = e => { k = +e.target.value; p = still ? 1 : 0; draw(); };
        $('de-go').onclick = () => { if (still) { p = 1; draw(); } else { p = 0; go = true; } };
        const step = t => { if (!el.isConnected || tok !== run) return; const dt = Math.min(50, t - last); last = t; if (go) { p = Math.min(1, p + dt * (TT.speed || 1) / 3500); if (p >= 1) go = false; draw(); } requestAnimationFrame(step); };
        requestAnimationFrame(step);
        $('de-new').onclick = () => { ch = TT.densityQ(TT.level('de')); $('de-q').textContent = ch.q; $('de-al').textContent = ch.label; $('de-r').textContent = ''; $('de-a').value = ''; };
        $('de-chk').onclick = () => { if (ch == null) return; const ok = TT.densityQ.check(ch, $('de-a').value); $('de-r').className = ok ? 'ok' : 'bad'; $('de-r').textContent = ok ? `Correct: ${ch.work}` : 'Not yet. Density = mass ÷ volume (the volume is the water pushed out), pressure = force ÷ area, and liquid pressure = hρg.'; };
        draw();
      };

      const solid = () => {
        const s = { face: 0, F: 50, kind: 'brick' }, FACES = [['Big face down', 0.2, 0.1, 'largest area'], ['Side down', 0.2, 0.05, 'medium area'], ['End down', 0.1, 0.05, 'smallest area']], W = 40;
        body.innerHTML = `<div class="split"><svg id="de-s" class="de-svg" viewBox="0 0 520 300" role="img" aria-label="Brick resting on sand, or a knife cutting"></svg>
          <div class="panel"><div class="seg" role="group" aria-label="Example"><button data-x="brick">Brick on sand</button><button data-x="knife">Sharp vs blunt knife</button></div><div id="de-ctl"></div><ol class="steps" id="de-w"></ol></div></div>`;
        const draw = () => {
          el.querySelectorAll('[data-x]').forEach(b => b.setAttribute('aria-pressed', b.dataset.x === s.kind));
          if (s.kind === 'brick') {
            const [n, a, b] = FACES[s.face], A = a * b, P = TT.pressure(W, A), w = a * 1000, h = s.face === 0 ? 50 : s.face === 1 ? 100 : 200, sink = P / 8000 * 30;
            $('de-s').innerHTML = `<rect x="20" y="${220}" width="480" height="70" style="fill:#e9c46a"/><rect x="${260 - w / 2 - 10}" y="220" width="${w + 20}" height="${sink}" style="fill:#c9a24a"/><rect x="${260 - w / 2}" y="${220 + sink - h * .9}" width="${w}" height="${h * .9}" style="fill:#b5543c;stroke:#14161f;stroke-width:2"/><text x="260" y="24" class="t">4 kg brick. Dent in the sand:</text><text data-num x="260" y="44" class="t">${f2(sink / 3)} cm</text>`;
            $('de-ctl').innerHTML = `<div class="seg" role="group" aria-label="Face">${FACES.map((f, i) => `<button data-f="${i}" aria-pressed="${i === s.face}">${f[0]}</button>`).join('')}</div>`;
            el.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { s.face = +b.dataset.f; draw(); });
            $('de-w').innerHTML = TT.brickWork(a, b, FACES[s.face][3]).map(x => `<li>${x}</li>`).join('');
          } else {
            const As = 0.1e-3 * 0.1, Ab = 1e-3 * 0.1, Ps = TT.pressure(s.F, As), Pb = TT.pressure(s.F, Ab);
            $('de-s').innerHTML = [[130, 'Sharp', 2, Ps], [390, 'Blunt', 14, Pb]].map(([x, n, e, P]) => `<path d="M${x - 40} 60 H${x + 40} V150 L${x + e / 2} 200 H${x - e / 2} L${x - 40} 150Z" style="fill:#ced4da;stroke:#14161f;stroke-width:2"/><rect x="${x - 70}" y="200" width="140" height="70" style="fill:#e8590c;opacity:.8"/>${P > 1e6 ? `<path d="M${x} 200 V240" style="stroke:#14161f;stroke-width:3"/>` : ''}<text x="${x}" y="22" class="t">${n}:</text><text data-num x="${x}" y="40" class="t">${n0(P / 1000)} kPa</text>`).join('');
            $('de-ctl').innerHTML = sl(s, 'F', 'Push', 10, 100, 5, 'N'); bind(s, ['F'], draw);
            $('de-w').innerHTML = TT.knifeWork(s.F).map(x => `<li>${x}</li>`).join('');
          }
        };
        el.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { s.kind = b.dataset.x; draw(); });
        draw();
      };

      const liquid = () => {
        const s = { h: 5, l: 0 };
        body.innerHTML = `<div class="split"><svg id="de-s" class="de-svg" viewBox="0 0 520 300" role="img" aria-label="Tank with holes at different depths"></svg>
          <div class="panel">${sl(s, 'h', 'Depth h', 0, 10, 0.5, 'm')}${liqSel('de-l')}<div class="big" id="de-big"></div><ol class="steps" id="de-w"></ol>
          <div class="card"><b>Air pressure</b><ul class="facts"><li>The air above us pushes down with about 1.0 × 10⁵ Pa (100 000 N on every square metre).</li><li>A mercury barometer: the air holds up about 760 mm of mercury: 0.76 × 13 600 × 10 ≈ 1.03 × 10⁵ Pa.</li><li>Water: about 10 m of water makes the same pressure as the whole atmosphere.</li><li>Drinking straws work because sucking lowers the pressure inside, and air pressure pushes the drink up.</li><li>Higher up a mountain there is less air above you, so the pressure is lower.</li></ul></div></div></div>`;
        const draw = () => {
          const [ln, r] = LIQ[s.l], rho = r * 1000, P = TT.liquidPressure(s.h, rho), y = 40 + s.h * 22;
          let g = `<rect x="60" y="40" width="160" height="220" style="fill:#4dabf7;opacity:.4"/><path d="M60 20 V260 H220 V20" class="ax" style="stroke-width:4"/>`;
          [2.5, 5, 7.5].forEach(d => { const yy = 40 + d * 22, reach = Math.sqrt(d) * 60; g += `<path d="M220 ${yy} Q${220 + reach * .6} ${yy} ${220 + reach} 270" style="stroke:#4dabf7;stroke-width:4;fill:none"/>`; });
          g += `<line x1="40" x2="240" y1="${y}" y2="${y}" style="stroke:var(--red);stroke-width:2;stroke-dasharray:6 4"/><circle cx="140" cy="${y}" r="7" style="fill:var(--red)"/><text x="140" y="${y - 12}" class="t">${s.h} m deep</text><text x="380" y="280" class="t">deeper hole → faster jet</text>`;
          $('de-s').innerHTML = g;
          $('de-big').innerHTML = `${N(n0(P))} Pa from the ${ln.toLowerCase()}`;
          $('de-w').innerHTML = [`<code>p = hρg = ${s.h} × ${N(n0(rho))} × 10 = ${N(n0(P))} Pa</code> (ρ in kg/m³)`, `Add the air pressure on the surface: total ≈ ${n0(TT.ATM)} + ${N(n0(P))} = <b>${N(n0(TT.ATM + P))} Pa</b>`,
            'Liquid pressure grows with depth and density, and pushes equally in all directions. It does not depend on the shape or width of the container.', 'That is why dams are thicker at the bottom.'].map(x => `<li>${x}</li>`).join('');
        };
        bind(s, ['h'], draw); $('de-l').onchange = e => { s.l = +e.target.value; draw(); };
        draw();
      };

            // Presses and manometers: a hydraulic press (pressure is the same in the liquid) and a U-tube manometer.
      const press = () => {
        body.innerHTML = `<div class="seg" role="group" aria-label="Device"><button data-d="hyd" aria-pressed="true">Hydraulic press</button><button data-d="man" aria-pressed="false">Manometer</button></div><div id="de-pr"></div>`;
        const devs = k => {
          body.querySelectorAll('[data-d]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.d === k)));
          if (k === 'hyd') hyd(); else man();
        };
        const hyd = () => {
          const s = { A1: 2, A2: 20, F1: 50, d1: 0, bub: false };
          $('de-pr').innerHTML = `<div class="split"><svg id="de-s" class="de-svg" viewBox="0 0 520 300" role="img" aria-label="Hydraulic press: a small piston and a large piston joined by one sealed pipe of liquid"></svg>
            <div class="panel">${sl(s, 'A1', 'Small piston area', 1, 10, 1, 'cm²')}${sl(s, 'A2', 'Large piston area', 10, 100, 5, 'cm²')}${sl(s, 'F1', 'Force on the small piston', 10, 200, 10, 'N')}${sl(s, 'd1', 'Push the small piston in', 0, 10, 0.5, 'cm')}
              <div class="row"><button type="button" class="chip" id="de-bub" aria-pressed="false">Air bubble in the liquid: no</button></div>
              <div class="big" id="de-big" aria-live="polite"></div><ol class="steps" id="de-w"></ol></div></div>`;
          const draw = () => {
            const L = TT.pressHyd(s), c1 = 120, c2 = 390, w1 = 20 + 8 * s.A1, w2 = 40 + 1.5 * s.A2;
            const pis1 = 110 + s.d1 * 6, pis2 = 110 - L.d2 * 6, len = F => 8 + 28 * Math.log10(F + 1), L1 = len(s.F1), L2 = len(L.F2);
            const LX1 = c1 + w1 / 2, RX2 = c2 - w2 / 2, t = 'font:700 13px Nunito,sans-serif;fill:#14161f';
            $('de-s').innerHTML = `<defs><marker id="de-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#e03131"/></marker></defs>
              <rect x="${c1 - w1 / 2}" y="${pis1 + 8}" width="${w1}" height="${240 - pis1 - 8}" style="fill:#4dabf7;opacity:.4"/>
              <rect x="${c2 - w2 / 2}" y="${pis2 + 8}" width="${w2}" height="${240 - pis2 - 8}" style="fill:#4dabf7;opacity:.4"/>
              <rect x="${LX1}" y="222" width="${RX2 - LX1}" height="18" style="fill:#4dabf7;opacity:.4"/>
              <path d="M${c1 - w1 / 2} 60 V240 H${LX1} V222 H${RX2} V240 H${c2 + w2 / 2} V60 M${LX1} 60 V222 M${RX2} 60 V222 M${LX1} 240 H${RX2}" class="ax" style="stroke-width:4;fill:none"/>
              <line x1="40" x2="500" y1="110" y2="110" style="stroke:#868e96;stroke-width:2;stroke-dasharray:6 5"/>
              <text x="500" y="104" style="${t};text-anchor:end">start level</text>
              <rect x="${c1 - w1 / 2 + 2}" y="${pis1}" width="${w1 - 4}" height="8" rx="3" style="fill:#868e96"/>
              <rect x="${c2 - w2 / 2 + 2}" y="${pis2}" width="${w2 - 4}" height="8" rx="3" style="fill:#868e96"/>
              ${s.bub ? `<ellipse cx="250" cy="231" rx="${14 * (1 - 0.02 * s.d1)}" ry="6" style="fill:#fff;stroke:#868e96"/>` : ''}
              <line x1="${c1}" y1="${pis1 - L1}" x2="${c1}" y2="${pis1 - 2}" style="stroke:#e03131;stroke-width:3" marker-end="url(#de-ar)"/>
              <line x1="${c2}" y1="${pis2 + 2}" x2="${c2}" y2="${pis2 - L2}" style="stroke:#e03131;stroke-width:3" marker-end="url(#de-ar)"/>
              <text x="${c1 - w1 / 2 - 8}" y="${pis1 - L1 / 2 + 4}" style="${t};text-anchor:end">F₁ = ${s.F1} N</text>
              <text x="${c2 + w2 / 2 + 8}" y="${pis2 - L2 / 2 + 4}" style="${t};text-anchor:start">${s.bub ? 'F₂' : 'F₂ = ' + showN(L.F2) + ' N'}</text>
              <text x="${LX1 + 6}" y="100" style="${t};text-anchor:start">↓ ${s.d1} cm</text>
              <text x="${RX2 - 6}" y="100" style="${t};text-anchor:end">↑ ${showN(L.d2)} cm</text>
              <text x="${c1}" y="278" style="${t};text-anchor:middle">small: ${s.A1} cm²</text><text x="${c2}" y="278" style="${t};text-anchor:middle">large: ${s.A2} cm²</text>`;
            $('de-big').innerHTML = L.big;
            $('de-w').innerHTML = L.steps.map(x => `<li>${x}</li>`).join('');
          };
          $('de-bub').onclick = () => { s.bub = !s.bub; $('de-bub').textContent = 'Air bubble in the liquid: ' + (s.bub ? 'yes' : 'no'); $('de-bub').setAttribute('aria-pressed', String(s.bub)); draw(); };
          bind(s, ['A1', 'A2', 'F1', 'd1'], draw);
          draw();
        };
        const man = () => {
          const RANGE = [[TT.ATM / 1000 - 3, TT.ATM / 1000 + 3], [70, 130]];
          const s = { p: TT.ATM / 1000 + 2, liq: 0 };
          $('de-pr').innerHTML = `<div class="split"><svg id="de-s" class="de-svg" viewBox="0 0 520 300" role="img" aria-label="U-tube manometer: the gas supply joins the left arm, the right arm is open to the air"></svg>
            <div class="panel"><label for="de-p">Gas pressure = <b id="de-pv">${s.p}</b> kPa</label><input type="range" id="de-p" min="${RANGE[0][0]}" max="${RANGE[0][1]}" step="0.5" value="${s.p}" style="width:100%;min-height:32px">
              <label for="de-ml">Liquid</label><select id="de-ml"><option value="0">Water (1.0 g/cm³)</option><option value="1">Mercury (13.6 g/cm³)</option></select>
              <div class="big" id="de-big" aria-live="polite"></div><ol class="steps" id="de-w"></ol></div></div>`;
          const draw = () => {
            const L = TT.pressMan(s), hpx = L.hcm * 3, yB = 150;
            const yL = L.hm === 0 ? yB : L.dp < 0 ? yB - hpx / 2 : yB + hpx / 2, yR = 2 * yB - yL, top = Math.min(yL, yR), bot = Math.max(yL, yR);
            const col = s.liq ? '#adb5bd' : '#4dabf7', t = 'font:700 13px Nunito,sans-serif;fill:#14161f';
            $('de-s').innerHTML = `<defs><marker id="de-h" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#14161f"/></marker></defs>
              <path d="M147 60 V200 Q147 240 187 240 H333 Q373 240 373 200 V60" style="fill:none;stroke:#495057;stroke-width:20"/>
              <path d="M147 60 V200 Q147 240 187 240 H333 Q373 240 373 200 V60" style="fill:none;stroke:#f1f3f5;stroke-width:16"/>
              <path d="M147 ${yL} V200 Q147 240 187 240 H333 Q373 240 373 200 V${yR}" style="fill:none;stroke:${col};stroke-width:12"/>
              <path d="M40 60 H147" style="stroke:#868e96;stroke-width:8"/>
              <text x="40" y="46" style="${t};text-anchor:start">gas supply</text>
              <text x="373" y="46" style="${t};text-anchor:middle">open to air</text>
              ${L.hm === 0 ? `<text x="430" y="${yB + 5}" style="${t};text-anchor:start">levels equal</text>` : `<line x1="420" x2="420" y1="${top}" y2="${bot}" style="stroke:#14161f;stroke-width:2" marker-start="url(#de-h)" marker-end="url(#de-h)"/><text x="430" y="${(top + bot) / 2 + 5}" style="${t};text-anchor:start">h = ${showN(L.hcm)} cm</text>`}`;
            $('de-big').innerHTML = L.big;
            $('de-w').innerHTML = L.steps.map(x => `<li>${x}</li>`).join('');
          };
          bind(s, ['p'], draw);
          $('de-ml').onchange = e => {
            s.liq = +e.target.value; const r = RANGE[s.liq], sl2 = $('de-p');
            s.p = s.liq ? 130 : TT.ATM / 1000 + 2; sl2.min = r[0]; sl2.max = r[1]; sl2.value = s.p; $('de-pv').textContent = s.p; draw();
          };
          draw();
        };
        body.querySelectorAll('[data-d]').forEach(b => b.onclick = () => devs(b.dataset.d));
        devs('hyd');
      };

const M = { float, disp, solid, liquid, press }, tabs = el.querySelectorAll('.seg[aria-label=Topic] button');
      const show = k => { run++; tabs.forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); M[k](run); };
      tabs.forEach(b => b.onclick = () => show(b.dataset.k));
      show('float');
      TT.parts(el, [{ key: 'old', label: 'Density & pressure' }, { key: 'fd', label: 'Floating depth', html: FD_HTML, mount: fdMount }]);
    }
  };

  // Printable worksheet question (worksheet.js): number and unit from the label, then the working.
  const wsNum = (q, x) => { const m = q.match(/to (\d) (d\.p|s\.f)\./), v = m ? (m[2] === 'd.p' ? (+x).toFixed(m[1]) : String(+(+x).toPrecision(m[1]))) : String(+(+x).toPrecision(4)); return v.replace(/^-/, '−'); }; // keep the rounding the question asks for
  TT.qmakers.density = { make: lv => { const c = TT.densityQ(lv), u = (c.label.match(/\((.+)\)$/) || [])[1] || ''; return { q: c.q, a: `${wsNum(c.q, c.a)} ${u}`.trim() + ' — ' + c.work }; } };
})(globalThis.TT = globalThis.TT || {});
