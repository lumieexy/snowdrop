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

  TT.tools.density = {
    name: 'Density & pressure', subject: 'Physics', level: 'P5–Sec 4',
    blurb: 'Float and sink objects in different liquids, find density with a displacement can, and explore pressure on solids, in liquids and in the air.',
    mount(el) {
      const still = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      el.innerHTML = `<style>
        .de-svg{width:100%;display:block;border:2px solid var(--line);border-radius:16px;background:var(--soft);color:var(--ink)}
        .de-svg .ax{stroke:currentColor;stroke-width:2;fill:none}.de-svg .t{font:700 13px Nunito,sans-serif;fill:currentColor;text-anchor:middle}.de-svg .wt{fill:#4dabf7;opacity:.45}
      </style>
      <div class="seg" role="group" aria-label="Topic">${[['float', 'Float or sink'], ['disp', 'Displacement can'], ['solid', 'Pressure on solids'], ['liquid', 'Liquid & air pressure']].map(([k, t]) => `<button data-k="${k}">${t}</button>`).join('')}</div><div id="de-body"></div>`;
      const $ = id => el.querySelector('#' + id), body = $('de-body'), f2 = x => +(+x).toFixed(2), n0 = x => Math.round(x).toLocaleString('en');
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
          $('de-w').innerHTML = [s.custom ? `Density = mass ÷ volume = ${s.m} ÷ ${s.V} = <b>${f2(rho)} g/cm³</b>` : `Density of ${name.toLowerCase()} = ${rho} g/cm³ (= ${n0(rho * 1000)} kg/m³)`,
            fl ? `${f2(rho)} < ${rl}: less dense than the ${ln.toLowerCase()}, so it floats with <b>${Math.round(fr * 100)}%</b> of it under the surface (${f2(rho)} ÷ ${rl}).` : `${f2(rho)} ${rho === rl ? '=' : '>'} ${rl}: ${rho === rl ? 'the same density, so it stays wherever you put it' : `denser than the ${ln.toLowerCase()}, so it sinks`}.`,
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
          <div class="panel"><label for="de-o">Object</label><select id="de-o">${S.map((o, i) => `<option value="${i}">${o[0]}</option>`).join('')}</select><div class="row"><button id="de-go" class="pri">Lower it in</button></div><ol class="steps" id="de-w"></ol>
          <div class="card"><b>Challenge</b><p id="de-q">Press New challenge.</p><label for="de-a" id="de-al">Density (g/cm³)</label><input id="de-a" inputmode="decimal" autocomplete="off"><div class="row"><button class="pri" id="de-new">New challenge</button>${TT.levelSel('de')}<button id="de-chk">Check</button></div><p id="de-r" aria-live="polite"></p></div></div></div>`;
        const draw = () => {
          const [name, m, V] = S[k], oh = 26 + V / 6, oy = 30 + p * (238 - oh), out = TT.dipped(oy, oh, 120) * V; // ends resting on the bottom of the can (y = 268)
          $('de-s').innerHTML = `<path d="M60 90 V270 H200 V90 M200 120 L250 140" class="ax" style="stroke-width:4"/>
            <line x1="130" y1="10" x2="130" y2="${oy}" class="ax" style="stroke-width:1"/><rect x="${130 - 16 - V / 5}" y="${oy}" width="${32 + V / 2.5}" height="${oh}" rx="8" style="fill:#868e96;stroke:#14161f"/><rect x="62" y="120" width="136" height="148" class="wt"/>
            ${out > 0 && out < V ? `<path d="M200 118 L250 138 Q262 146 262 ${278 - out * 1.8}" style="stroke:#4dabf7;stroke-width:4;fill:none"/>` : ''}
            <path d="M240 150 V280 H290 V150" class="ax" style="stroke-width:3"/><rect x="242" y="${278 - out * 1.8}" width="46" height="${out * 1.8}" class="wt"/>${[0, 20, 40, 60].map(v => `<line x1="290" x2="300" y1="${278 - v * 1.8}" y2="${278 - v * 1.8}" class="ax" style="stroke-width:1"/><text x="320" y="${282 - v * 1.8}" class="t">${v}</text>`).join('')}
            <text x="330" y="140" class="t" style="text-anchor:start">cm³</text><text x="430" y="60" class="t">mass on balance</text><text x="430" y="84" class="t" style="font-size:20px">${m} g</text>`;
          $('de-w').innerHTML = [`Fill the can to the spout, then lower the ${name.toLowerCase()} in gently.`, `The water it pushes out runs into the measuring cylinder: <b>${f2(out)} cm³</b>${p < 1 ? ' so far' : ''}. That is the object's volume.`,
            p >= 1 ? `<code>density = m ÷ V = ${m} ÷ ${V} = ${f2(TT.density(m, V))} g/cm³</code>` : 'Wait until it rests on the bottom.', 'This works for irregular objects that you cannot measure with a ruler.'].map(x => `<li>${x}</li>`).join('');
        };
        $('de-o').onchange = e => { k = +e.target.value; p = still ? 1 : 0; draw(); };
        $('de-go').onclick = () => { if (still) { p = 1; draw(); } else { p = 0; go = true; } };
        const step = t => { if (!el.isConnected || tok !== run) return; const dt = Math.min(50, t - last); last = t; if (go) { p = Math.min(1, p + dt / 3500); if (p >= 1) go = false; draw(); } requestAnimationFrame(step); };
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
            $('de-s').innerHTML = `<rect x="20" y="${220}" width="480" height="70" style="fill:#e9c46a"/><rect x="${260 - w / 2 - 10}" y="220" width="${w + 20}" height="${sink}" style="fill:#c9a24a"/><rect x="${260 - w / 2}" y="${220 + sink - h * .9}" width="${w}" height="${h * .9}" style="fill:#b5543c;stroke:#14161f;stroke-width:2"/><text x="260" y="40" class="t">4 kg brick, weight 40 N. Dent in the sand: ${f2(sink / 3)} cm</text>`;
            $('de-ctl').innerHTML = `<div class="seg" role="group" aria-label="Face">${FACES.map((f, i) => `<button data-f="${i}" aria-pressed="${i === s.face}">${f[0]}</button>`).join('')}</div>`;
            el.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { s.face = +b.dataset.f; draw(); });
            $('de-w').innerHTML = [`Force = weight = mg = 4 × 10 = 40 N (the same every way up)`, `Area = ${a} m × ${b} m = ${f2(A * 1e4) / 1e4} m² (${FACES[s.face][3]})`, `<code>pressure = F ÷ A = 40 ÷ ${A} = ${n0(P)} Pa</code>`, 'Same force on a smaller area gives a bigger pressure, so the brick sinks further into the sand.'].map(x => `<li>${x}</li>`).join('');
          } else {
            const As = 0.1e-3 * 0.1, Ab = 1e-3 * 0.1, Ps = TT.pressure(s.F, As), Pb = TT.pressure(s.F, Ab);
            $('de-s').innerHTML = [[130, 'Sharp', 2, Ps], [390, 'Blunt', 14, Pb]].map(([x, n, e, P]) => `<path d="M${x - 40} 60 H${x + 40} V150 L${x + e / 2} 200 H${x - e / 2} L${x - 40} 150Z" style="fill:#ced4da;stroke:#14161f;stroke-width:2"/><rect x="${x - 70}" y="200" width="140" height="70" style="fill:#e8590c;opacity:.8"/>${P > 1e6 ? `<path d="M${x} 200 V240" style="stroke:#14161f;stroke-width:3"/>` : ''}<text x="${x}" y="40" class="t">${n}: ${n0(P / 1000)} kPa</text>`).join('');
            $('de-ctl').innerHTML = sl(s, 'F', 'Push', 10, 100, 5, 'N'); bind(s, ['F'], draw);
            $('de-w').innerHTML = [`Sharp edge: 0.1 mm wide × 10 cm long = ${As} m². <code>p = ${s.F} ÷ ${As} = ${n0(Ps)} Pa</code>`, `Blunt edge: 1 mm wide × 10 cm long = ${f2(Ab * 1e4) / 1e4} m². <code>p = ${s.F} ÷ ${Ab} = ${n0(Pb)} Pa</code>`, 'The sharp knife\'s area is 10 times smaller, so the pressure is 10 times bigger with the same push: it cuts easily. That is also why nails are pointed and tractors have wide tyres.'].map(x => `<li>${x}</li>`).join('');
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
          $('de-big').textContent = `${n0(P)} Pa from the ${ln.toLowerCase()}`;
          $('de-w').innerHTML = [`<code>p = hρg = ${s.h} × ${n0(rho)} × 10 = ${n0(P)} Pa</code> (ρ in kg/m³)`, `Add the air pressure on the surface: total ≈ ${n0(TT.ATM)} + ${n0(P)} = <b>${n0(TT.ATM + P)} Pa</b>`,
            'Liquid pressure grows with depth and density, and pushes equally in all directions. It does not depend on the shape or width of the container.', 'That is why dams are thicker at the bottom.'].map(x => `<li>${x}</li>`).join('');
        };
        bind(s, ['h'], draw); $('de-l').onchange = e => { s.l = +e.target.value; draw(); };
        draw();
      };

      const M = { float, disp, solid, liquid }, tabs = el.querySelectorAll('.seg[aria-label=Topic] button');
      const show = k => { run++; tabs.forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); M[k](run); };
      tabs.forEach(b => b.onclick = () => show(b.dataset.k));
      show('float');
    }
  };

  // Printable worksheet question (worksheet.js): number and unit from the label, then the working.
  const wsNum = (q, x) => { const m = q.match(/to (\d) (d\.p|s\.f)\./), v = m ? (m[2] === 'd.p' ? (+x).toFixed(m[1]) : String(+(+x).toPrecision(m[1]))) : String(+(+x).toPrecision(4)); return v.replace(/^-/, '−'); }; // keep the rounding the question asks for
  TT.qmakers.density = { make: lv => { const c = TT.densityQ(lv), u = (c.label.match(/\((.+)\)$/) || [])[1] || ''; return { q: c.q, a: `${wsNum(c.q, c.a)} ${u}`.trim() + ' — ' + c.work }; } };
})(globalThis.TT = globalThis.TT || {});
