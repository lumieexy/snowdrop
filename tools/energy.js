(TT => {
  const G = 10;
  // ---- Pure logic ----
  TT.ke = (m, v) => 0.5 * m * v * v;
  TT.gpe = (m, h, g = G) => m * g * h;
  TT.speedFromDrop = (h, g = G) => Math.sqrt(2 * g * h); // all GPE → KE
  TT.work = (F, d) => F * d;
  TT.power = (W, t) => W / t;
  TT.efficiency = (useful, total) => useful / total * 100;
  TT.kwh = (watts, hours) => watts / 1000 * hours;
  TT.elecCost = (watts, hoursPerDay, days, tariff) => TT.kwh(watts, hoursPerDay * days) * tariff;
  // Energy challenge at level 1 Easy, 2 Medium, 3 Hard: {q, a, tol, label, work}. g = 10 N/kg.
  const e2 = x => +(+x).toFixed(2);
  TT.energyQ = lv => {
    if (lv === 1) {
      const m = TT.pick([1, 2, 5, 10]), h = TT.pick([2, 5, 10, 20]);
      return { q: `A ${m} kg ball is held ${h} m above the ground. How much gravitational potential energy does it have? Use GPE = mgh with g = 10 N/kg.`, a: TT.gpe(m, h), tol: 0.01, label: 'Energy (J)', work: `GPE = ${m} × 10 × ${h} = ${TT.gpe(m, h)} J.` };
    }
    if (lv === 3) {
      const kind = TT.rint(0, 3);
      if (kind === 0) { // roller coaster: moving at the top, find the speed lower down
        const u = TT.pick([3, 4, 6, 8]), h1 = TT.pick([25, 30, 40]), h2 = TT.pick([5, 8, 12, 15]), v = Math.sqrt(u * u + 2 * 10 * (h1 - h2));
        return { q: `A roller-coaster car passes the top of a hill ${h1} m high at ${u} m/s. Ignoring friction, how fast is it moving when it reaches a point ${h2} m above the ground? Give your answer to 1 d.p. (g = 10 N/kg)`, a: v, tol: 0.06, label: 'Speed (m/s)',
          work: `½mv² = ½mu² + mg(h₁ − h₂), so v² = ${u}² + 2 × 10 × ${h1 - h2} = ${u * u + 20 * (h1 - h2)}, v = ${v.toFixed(1)} m/s. The mass cancels.` };
      }
      if (kind === 1) { // energy lost to friction
        const m = TT.pick([40, 50, 60, 75]), h = TT.pick([15, 20, 30]), v = TT.pick([12, 14, 16].filter(v => v * v < 20 * h)), lost = TT.gpe(m, h) - TT.ke(m, v);
        return { q: `A ${m} kg skier starts from rest and slides down a slope, dropping a vertical height of ${h} m. At the bottom her speed is ${v} m/s. How much energy was converted to thermal energy by friction and air resistance? (g = 10 N/kg)`, a: lost, tol: 0.5, label: 'Energy (J)',
          work: `GPE lost = ${m} × 10 × ${h} = ${TT.gpe(m, h)} J. KE gained = ½ × ${m} × ${v}² = ${TT.ke(m, v)} J. Lost = ${TT.gpe(m, h)} − ${TT.ke(m, v)} = ${lost} J.` };
      }
      if (kind === 2) { // efficiency of a motor lifting a load
        const m = TT.pick([20, 25, 40, 60]), h = TT.pick([3, 4.5, 6, 8]), t = TT.pick([5, 6, 8, 12]), P = TT.pick([600, 750, 900, 1200]), eff = TT.efficiency(TT.gpe(m, h), P * t);
        if (eff >= 100) return TT.energyQ(3);
        return { q: `An electric motor rated ${P} W lifts a ${m} kg load through ${h} m in ${t} s. What is its efficiency? Give your answer to 1 d.p. (g = 10 N/kg)`, a: eff, tol: 0.06, label: 'Efficiency (%)',
          work: `Useful output = mgh = ${m} × 10 × ${h} = ${TT.gpe(m, h)} J. Input = Pt = ${P} × ${t} = ${P * t} J. Efficiency = ${TT.gpe(m, h)} ÷ ${P * t} × 100 = ${eff.toFixed(1)}%.` };
      }
      // thrown upwards: how high?
      const v = TT.pick([7, 9, 12, 15, 18]), h = v * v / 20;
      return { q: `A ball is thrown straight up at ${v} m/s. Ignoring air resistance, how high above the launch point does it rise? Give your answer to 2 d.p. (g = 10 N/kg)`, a: h, tol: 0.006, label: 'Height (m)',
        work: `At the top all the KE has become GPE: ½mv² = mgh, so h = v² ÷ 2g = ${v * v} ÷ 20 = ${e2(h)} m.` };
    }
    const h = TT.pick([5, 20, 45, 80, 1.25, 11.25]), m = TT.pick([2, 5, 10, 50]), v = TT.speedFromDrop(h);
    return { q: `A ${m} kg ball is dropped from ${h} m. Ignoring air resistance, how fast is it going just before it hits the ground? (g = 10 N/kg)`, a: v, tol: 0.05, label: 'Speed (m/s)', work: `${+v.toFixed(1)} m/s. mgh = ½mv², so the mass cancels.` };
  };
  TT.energyQ.check = (q, s) => Math.abs(parseFloat(s) - q.a) < q.tol;

  TT.tools.energy = {
    name: 'Energy lab', subject: 'Physics', level: 'Sec 1–4',
    blurb: 'Watch kinetic, potential and thermal energy swap on a pendulum and a roller coaster; work, power, efficiency and your electricity bill.',
    mount(el) {
      const still = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      el.innerHTML = `<style>
        .en-svg{width:100%;display:block;border:2px solid var(--line);border-radius:16px;background:var(--soft);color:var(--ink)}
        .en-svg .ax{stroke:currentColor;stroke-width:2;fill:none}.en-svg .t{font:700 12px Nunito,sans-serif;fill:currentColor}
        .en-tab input{width:6.5em!important;min-height:40px}.en-tab select{width:auto;min-height:40px}.en-tab td{padding:4px 6px}
      </style>
      <div class="seg" role="group" aria-label="Topic">${[['pend', 'Pendulum'], ['coast', 'Roller coaster'], ['work', 'Work, power & efficiency'], ['bill', 'Electricity bill']].map(([k, t]) => `<button data-k="${k}">${t}</button>`).join('')}</div><div id="en-body"></div>`;
      const $ = id => el.querySelector('#' + id), body = $('en-body'), f1 = x => +(+x).toFixed(1), f2 = x => +(+x).toFixed(2);
      let run = 0;
      const sl = (s, k, l, mn, mx, st, u) => `<label for="en-${k}">${l} = <b id="en-${k}v">${s[k]}</b> ${u}</label><input type="range" id="en-${k}" min="${mn}" max="${mx}" step="${st}" value="${s[k]}">`;
      const bind = (s, keys, after) => keys.forEach(k => $('en-' + k).oninput = e => { s[k] = +e.target.value; $('en-' + k + 'v').textContent = s[k]; after(); });
      const loop = (tok, step) => { let last = performance.now(); const go = now => { if (!el.isConnected || tok !== run) return; const dt = Math.min(0.05, (now - last) / 1000); last = now; step(dt); requestAnimationFrame(go); }; requestAnimationFrame(go); };
      // Energy bars: [name, joules, colour]; scaled to the total.
      const bars = (x, y, h, items, total) => items.map(([n, v, c], i) => { const bh = Math.max(0, v) / total * h, bx = x + i * 62; return `<rect x="${bx}" y="${y + h - bh}" width="44" height="${bh}" style="fill:${c}"/><rect x="${bx}" y="${y}" width="44" height="${h}" class="ax" style="stroke-width:1;opacity:.4"/><text x="${bx + 22}" y="${y + h + 16}" class="t" style="text-anchor:middle">${n}</text><text x="${bx + 22}" y="${y + h - bh - 5}" class="t" style="text-anchor:middle">${Math.round(v)} J</text>`; }).join('');
      const playBtn = () => `<div class="row"><button id="en-p" class="pri"></button><button id="en-r">Restart</button></div>`;

      const pend = tok => {
        const s = { m: 2, a0: 40 }, L = 2;
        let th, w, play = !still, air = false;
        const reset = () => { th = s.a0 * Math.PI / 180; w = 0; };
        body.innerHTML = `<div class="split"><svg id="en-s" class="en-svg" viewBox="0 0 520 300" role="img" aria-label="Pendulum with energy bars"></svg>
          <div class="panel">${sl(s, 'm', 'Mass of bob', 0.5, 5, 0.5, 'kg')}${sl(s, 'a0', 'Release angle', 10, 70, 5, '°')}
          <label><input type="checkbox" id="en-air"> Air resistance</label>${playBtn()}<ul class="facts" id="en-w" aria-live="polite"></ul></div></div>`;
        const draw = () => {
          const E0 = TT.gpe(s.m, L * (1 - Math.cos(s.a0 * Math.PI / 180))), h = L * (1 - Math.cos(th)), v = Math.abs(w) * L, P = TT.gpe(s.m, h), K = TT.ke(s.m, v), Th = Math.max(0, E0 - P - K);
          const px = 140 + Math.sin(th) * 200, py = 30 + Math.cos(th) * 200, R = 10 + s.m * 3;
          $('en-s').innerHTML = `<line x1="60" y1="30" x2="220" y2="30" class="ax" style="stroke-width:4"/><line x1="140" y1="30" x2="${px}" y2="${py}" class="ax"/><line x1="20" y1="230" x2="260" y2="230" class="ax" style="opacity:.3;stroke-dasharray:4 4"/>
            <text x="24" y="224" class="t">lowest point</text><circle cx="${px}" cy="${py}" r="${R}" style="fill:var(--blue)"/>
            ${bars(290, 40, 200, [['GPE', P, 'var(--blue)'], ['KE', K, 'var(--red)'], ['thermal', Th, 'var(--sun)']], E0)}`;
          $('en-p').textContent = play ? '❚❚ Pause' : '▶ Play';
          $('en-w').innerHTML = [`Height above lowest point h = ${f2(h)} m, speed v = ${f2(v)} m/s`, `GPE = mgh = ${s.m} × 10 × ${f2(h)} = ${f1(P)} J`, `KE = ½mv² = ½ × ${s.m} × ${f2(v)}² = ${f1(K)} J`,
            air ? `Thermal energy (air resistance) = ${f1(Th)} J. The total ${f1(E0)} J is still conserved, it just spreads into the surroundings, so each swing is lower.` : `GPE + KE = ${f1(P + K)} J stays the same: energy is conserved. At the bottom it is all kinetic: v = √(2gh) = ${f2(TT.speedFromDrop(E0 / s.m / G))} m/s.`].map(x => `<li>${x}</li>`).join('');
        };
        reset();
        bind(s, ['m', 'a0'], () => { reset(); draw(); });
        $('en-air').onchange = e => { air = e.target.checked; reset(); draw(); };
        $('en-p').onclick = () => { play = !play; draw(); }; $('en-r').onclick = () => { reset(); play = true; draw(); };
        loop(tok, dt => { if (!play) return; for (let i = 0; i < 40; i++) { const d = dt / 40; w += (-G / L * Math.sin(th) - (air ? 0.25 : 0) * w) * d; th += w * d; } draw(); });
        draw();
      };

      const coast = tok => {
        const s = { m: 500, fr: 0 }, CP = [[0, 20], [15, 2], [35, 14], [55, 3], [75, 10], [92, 2], [100, 24]];
        // Smooth track through the control points (cosine interpolation), heights in metres.
        const y = x => { x = Math.max(0, Math.min(100, x)); let i = CP.findIndex((p, j) => x <= CP[j + 1]?.[0]); if (i < 0) i = CP.length - 2; const [a, b] = [CP[i], CP[i + 1]], t = (x - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * (1 - Math.cos(Math.PI * t)) / 2; };
        let x, dir, dist, play = !still, ch = null;
        const reset = () => { x = 0.01; dir = 1; dist = 0; };
        body.innerHTML = `<div class="split"><svg id="en-s" class="en-svg" viewBox="0 0 520 300" role="img" aria-label="Roller coaster with energy bars"></svg>
          <div class="panel">${sl(s, 'm', 'Mass of car', 100, 1000, 50, 'kg')}${sl(s, 'fr', 'Friction force', 0, 200, 10, 'N')}${playBtn()}<ul class="facts" id="en-w" aria-live="polite"></ul>
          <div class="card"><b>Challenge</b><p id="en-q">Press New challenge.</p><label for="en-a" id="en-al">Speed (m/s)</label><input id="en-a" inputmode="decimal" autocomplete="off"><div class="row"><button class="pri" id="en-new">New challenge</button>${TT.levelSel('en')}<button id="en-chk">Check</button></div><p id="en-rs" aria-live="polite"></p></div></div></div>`;
        const X = q => 10 + q * 3.2, Y = q => 280 - q * 10;
        let track = ''; for (let q = 0; q <= 100; q += 0.5) track += (q ? 'L' : 'M') + X(q).toFixed(1) + ' ' + Y(y(q)).toFixed(1);
        const E0 = () => TT.gpe(s.m, y(0));
        const draw = () => {
          const P = TT.gpe(s.m, y(x)), Th = s.fr * dist, K = Math.max(0, E0() - Th - P), v = Math.sqrt(2 * K / s.m);
          $('en-s').innerHTML = `<path d="${track}" class="ax" style="stroke-width:4"/><path d="${track}L${X(100)} 290L${X(0)} 290Z" style="fill:currentColor;opacity:.06"/>
            <circle cx="${X(x)}" cy="${Y(y(x)) - 9}" r="9" style="fill:var(--red);stroke:#14161f;stroke-width:2"/>
            ${bars(345, 20, 110, [['GPE', P, 'var(--blue)'], ['KE', K, 'var(--red)'], ['thermal', Th, 'var(--sun)']], E0())}`;
          $('en-p').textContent = play ? '❚❚ Pause' : '▶ Play';
          $('en-w').innerHTML = [`Start: ${y(0)} m high at rest, so total energy = mgh = ${s.m} × 10 × ${y(0)} = ${E0()} J`, `Now: height ${f1(y(x))} m, speed ${f1(v)} m/s`,
            `GPE = ${Math.round(P)} J, KE = ${Math.round(K)} J, thermal = friction × distance = ${s.fr} × ${f1(dist)} = ${Math.round(Th)} J`,
            s.fr ? 'Friction turns some energy into thermal energy, so the car can never climb back to 20 m.' : 'No friction: GPE + KE stays constant. The car can climb back to exactly 20 m but never higher. Its speed does not depend on its mass.'].map(t => `<li>${t}</li>`).join('');
        };
        reset();
        bind(s, ['m', 'fr'], () => { reset(); draw(); });
        $('en-p').onclick = () => { play = !play; draw(); }; $('en-r').onclick = () => { reset(); play = true; draw(); };
        loop(tok, dt => {
          if (!play) return;
          for (let i = 0; i < 20; i++) {
            const d = dt * 1.5 / 20, avail = q => E0() - s.fr * dist - TT.gpe(s.m, q);
            const v = Math.max(0.4, Math.sqrt(2 * Math.max(0, avail(y(x))) / s.m)), slope = (y(x + 0.01) - y(x - 0.01)) / 0.02, dx = dir * v * d / Math.sqrt(1 + slope * slope), nx = Math.max(0, Math.min(100, x + dx));
            if (avail(y(nx)) < 0) { dir = -dir; continue; } // not enough energy to go higher: roll back
            dist += Math.hypot(nx - x, y(nx) - y(x)); x = nx;
          }
          draw();
        });
        $('en-new').onclick = () => { ch = TT.energyQ(TT.level('en')); $('en-q').textContent = ch.q; $('en-al').textContent = ch.label; $('en-rs').textContent = ''; $('en-a').value = ''; };
        $('en-chk').onclick = () => { if (ch == null) return; const ok = TT.energyQ.check(ch, $('en-a').value); $('en-rs').className = ok ? 'ok' : 'bad'; $('en-rs').textContent = ok ? `Correct: ${ch.work}` : 'Not yet. Energy is conserved: GPE = mgh, KE = ½mv², and any energy "lost" goes to thermal energy. Efficiency = useful output ÷ total input × 100%.'; };
        draw();
      };

      const work = tok => {
        const s = { m: 50, h: 10, t: 20, P: 500 };
        let lift = 0, go = false;
        body.innerHTML = `<div class="split"><svg id="en-s" class="en-svg" viewBox="0 0 520 300" role="img" aria-label="A motor lifting a box"></svg>
          <div class="panel">${sl(s, 'm', 'Mass of load', 10, 200, 10, 'kg')}${sl(s, 'h', 'Height lifted', 1, 20, 1, 'm')}${sl(s, 't', 'Time taken', 2, 60, 1, 's')}${sl(s, 'P', 'Motor input power', 100, 3000, 50, 'W')}
          <button id="en-go" class="pri">▶ Lift it</button><ol class="steps" id="en-w"></ol></div></div>`;
        const draw = () => {
          const F = s.m * G, W = TT.work(F, s.h), Pout = TT.power(W, s.t), Ein = s.P * s.t, eff = TT.efficiency(W, Ein), by = 270 - lift * 220;
          $('en-s').innerHTML = `<rect x="160" y="10" width="70" height="40" rx="6" style="fill:var(--blue)"/><text x="195" y="35" class="t" style="text-anchor:middle;fill:#fff">MOTOR</text>
            <line x1="195" y1="50" x2="195" y2="${by - 30}" class="ax"/><rect x="165" y="${by - 30}" width="60" height="30" style="fill:var(--sun);stroke:#14161f;stroke-width:2"/><text x="195" y="${by - 10}" class="t" style="text-anchor:middle;fill:#14161f">${s.m} kg</text>
            <line x1="40" y1="270" x2="320" y2="270" class="ax"/><line x1="270" y1="270" x2="270" y2="50" class="ax" style="stroke-width:1;stroke-dasharray:4 4"/><text x="276" y="160" class="t">${s.h} m</text>
            <rect x="360" y="40" width="44" height="200" class="ax" style="stroke-width:1"/><rect x="360" y="${240 - Math.min(1, eff / 100) * 200}" width="44" height="${Math.min(1, eff / 100) * 200}" style="fill:${eff > 100 ? 'var(--red)' : 'var(--ok)'}"/><text x="382" y="258" class="t" style="text-anchor:middle">efficiency</text><text x="382" y="30" class="t" style="text-anchor:middle">${eff > 100 ? '—' : Math.round(eff) + '%'}</text>`;
          $('en-w').innerHTML = [`Force needed = weight = mg = ${s.m} × 10 = <b>${F} N</b>`, `Work done = F × d = ${F} × ${s.h} = <b>${W} J</b> (gain in GPE)`, `Useful power = W ÷ t = ${W} ÷ ${s.t} = <b>${f1(Pout)} W</b>`,
            `Energy put in = P × t = ${s.P} × ${s.t} = ${Ein} J`, eff > 100 ? `<span class="bad">Impossible: the motor would have to give out more energy than it takes in. It needs at least ${Math.ceil(Pout)} W, or more time.</span>` : `Efficiency = useful energy out ÷ total energy in × 100% = ${W} ÷ ${Ein} × 100% = <b>${f1(eff)}%</b>. The other ${Ein - W} J is wasted, mostly as thermal energy and sound.`].map(x => `<li>${x}</li>`).join('');
        };
        bind(s, ['m', 'h', 't', 'P'], () => { lift = 0; draw(); });
        $('en-go').onclick = () => { lift = 0; go = true; };
        loop(tok, dt => { if (!go) return; lift = Math.min(1, lift + dt / Math.min(4, s.t / 5)); if (lift >= 1) go = false; draw(); });
        draw();
      };

      const bill = () => {
        const A = [['Air-conditioner', 1000], ['Refrigerator', 150], ['LED light', 10], ['Television', 100], ['Laptop', 60], ['Electric kettle', 2000], ['Water heater', 3000], ['Fan', 50], ['Washing machine', 500], ['Hair dryer', 1200]];
        let rows = [[0, 1000, 8], [1, 150, 24], [2, 10, 6], [3, 100, 4]], tariff = 0.30, days = 30;
        body.innerHTML = `<div class="panel wide"><p class="note">Energy (kWh) = power (kW) × time (h). Cost = kWh × price per kWh. Change the numbers to match your home.</p>
          <div class="row"><label for="en-tf" style="margin:0">Price per kWh ($)</label><input id="en-tf" type="number" min="0" step="0.01" value="${tariff}" style="width:7em"><label for="en-dy" style="margin:0">Days</label><input id="en-dy" type="number" min="1" max="366" value="${days}" style="width:6em"></div>
          <div class="scroll"><table class="en-tab"><thead><tr><th>Appliance</th><th>Power (W)</th><th>Hours a day</th><th>kWh</th><th>Cost</th><th></th></tr></thead><tbody id="en-rows"></tbody></table></div>
          <button id="en-add">+ Add appliance</button><div class="big" id="en-tot"></div><ul class="facts" id="en-w"></ul></div>`;
        const draw = () => {
          $('en-rows').innerHTML = rows.map(([a, w, h], i) => `<tr><td><select data-i="${i}" data-k="0" aria-label="Appliance">${A.map((x, j) => `<option value="${j}"${j === a ? ' selected' : ''}>${x[0]}</option>`).join('')}</select></td>
            <td><input type="number" min="0" data-i="${i}" data-k="1" value="${w}" aria-label="Power in watts"></td><td><input type="number" min="0" max="24" step="0.5" data-i="${i}" data-k="2" value="${h}" aria-label="Hours a day"></td><td id="en-k${i}"></td><td id="en-c${i}"></td><td><button data-del="${i}" aria-label="Remove">✕</button></td></tr>`).join('');
          calc();
        };
        const calc = () => {
          let tk = 0, tc = 0;
          rows.forEach(([, w, h], i) => { const k = TT.kwh(w, h * days), c = TT.elecCost(w, h, days, tariff); tk += k; tc += c; $('en-k' + i).textContent = f1(k); $('en-c' + i).textContent = '$' + c.toFixed(2); });
          $('en-tot').textContent = `Total: ${f1(tk)} kWh = $${tc.toFixed(2)}`;
          const top = rows.map(([a, w, h]) => [A[a][0], TT.kwh(w, h)]).sort((p, q) => q[1] - p[1])[0];
          $('en-w').innerHTML = rows.length ? `<li>Example: ${A[rows[0][0]][0]}: ${rows[0][1]} W = ${rows[0][1] / 1000} kW. ${rows[0][1] / 1000} kW × ${rows[0][2]} h × ${days} days = ${f1(TT.kwh(rows[0][1], rows[0][2] * days))} kWh, × $${tariff} = $${TT.elecCost(rows[0][1], rows[0][2], days, tariff).toFixed(2)}</li><li>The biggest user is the ${top[0]} (${f2(top[1])} kWh a day). High power for many hours costs the most.</li><li>1 kWh is 3 600 000 J: a 1 kW appliance running for 1 hour.</li>` : '';
        };
        $('en-rows').oninput = e => { const t = e.target; if (t.dataset.i == null) return; rows[t.dataset.i][t.dataset.k] = Math.max(0, +t.value || 0); if (t.dataset.k === '0') { rows[t.dataset.i][1] = A[t.value][1]; draw(); } else calc(); };
        $('en-rows').onclick = e => { const d = e.target.closest('[data-del]'); if (d) { rows.splice(+d.dataset.del, 1); draw(); } };
        $('en-add').onclick = () => { rows.push([5, 2000, 0.5]); draw(); };
        $('en-tf').oninput = e => { tariff = Math.max(0, +e.target.value || 0); calc(); };
        $('en-dy').oninput = e => { days = Math.max(1, Math.min(366, +e.target.value || 1)); calc(); };
        draw();
      };

      const M = { pend, coast, work, bill }, tabs = el.querySelectorAll('.seg[aria-label=Topic] button');
      const show = k => { run++; tabs.forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); M[k](run); };
      tabs.forEach(b => b.onclick = () => show(b.dataset.k));
      show('pend');
    }
  };

  // Printable worksheet question (worksheet.js): number and unit from the label, then the working.
  const wsNum = (q, x) => { const m = q.match(/to (\d) (d\.p|s\.f)\./), v = m ? (m[2] === 'd.p' ? (+x).toFixed(m[1]) : String(+(+x).toPrecision(m[1]))) : String(+(+x).toPrecision(4)); return v.replace(/^-/, '−'); }; // keep the rounding the question asks for
  TT.qmakers.energy = { make: lv => { const c = TT.energyQ(lv), u = (c.label.match(/\((.+)\)$/) || [])[1] || ''; return { q: c.q, a: `${wsNum(c.q, c.a)} ${u}`.trim() + ' — ' + c.work }; } };
})(globalThis.TT = globalThis.TT || {});
