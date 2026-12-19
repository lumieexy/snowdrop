(TT => {
  // ---- Pure logic (tested in checks/arcsectors.js) ----
  // Angle θ in degrees. Arc length = r θ/360 × 2πr, i.e. rθ (radians). Sector area = ½ r² θ (radians).
  // Segment = sector − triangle, triangle area = ½ r² sin θ. Sector perimeter = 2r + arc length (a composite figure).
  const rad = t => t * Math.PI / 180;
  const arc = (r, t) => r * rad(t);
  const sector = (r, t) => 0.5 * r * r * rad(t);
  const segment = (r, t) => 0.5 * r * r * (rad(t) - Math.sin(rad(t)));
  const perim = (r, t) => 2 * r + arc(r, t);
  const f2 = v => Math.round(v * 100) / 100;
  const make = (rnd, lvl) => {
    const ri = (lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1));
    const r = ri(3, 12), t = ri(3, 12) * 15; // angles in multiples of 15°, from 45° to 180°
    if (lvl === 'easy') {
      if (rnd() < 0.5) return { lvl, kind: 'arc', r, t, q: `A sector of a circle has radius ${r} cm and angle ${t}°. Find its arc length, to 2 decimal places.`, answer: [f2(arc(r, t))], tol: 0.01,
        hint: 'Arc length = (angle ÷ 360) × 2πr.', steps: [`Arc = (${t} ÷ 360) × 2π × ${r} = ${f2(arc(r, t))} cm.`] };
      return { lvl, kind: 'sector', r, t, q: `A sector of a circle has radius ${r} cm and angle ${t}°. Find its area, to 2 decimal places.`, answer: [f2(sector(r, t))], tol: 0.01,
        hint: 'Sector area = (angle ÷ 360) × πr².', steps: [`Area = (${t} ÷ 360) × π × ${r}² = ${f2(sector(r, t))} cm².`] };
    }
    if (lvl === 'medium') {
      if (rnd() < 0.5) return { lvl, kind: 'segment', r, t, q: `A chord cuts a circle of radius ${r} cm, and the angle at the centre is ${t}°. Find the area of the segment between the chord and the arc, to 2 decimal places.`, answer: [f2(segment(r, t))], tol: 0.01,
        hint: 'Segment = sector − triangle. The triangle has area ½r² sin θ.', steps: [`Sector = ${f2(sector(r, t))} cm².`, `Triangle = ½ × ${r}² × sin ${t}° = ${f2(0.5 * r * r * Math.sin(rad(t)))} cm².`, `Segment = ${f2(sector(r, t))} − ${f2(0.5 * r * r * Math.sin(rad(t)))} = ${f2(segment(r, t))} cm².`] };
      return { lvl, kind: 'perim', r, t, q: `A sector has radius ${r} cm and angle ${t}°. Find its perimeter (the two radii and the arc), to 2 decimal places.`, answer: [f2(perim(r, t))], tol: 0.01,
        hint: 'Perimeter = 2 radii + arc length.', steps: [`Arc = ${f2(arc(r, t))} cm.`, `Perimeter = 2 × ${r} + ${f2(arc(r, t))} = ${f2(perim(r, t))} cm.`] };
    }
    // hard: radians
    if (rnd() < 0.5) { const th = [1, 2, 3, 0.5, 1.5][ri(0, 4)]; return { lvl, kind: 'radarea', r, th, q: `A sector of radius ${r} cm has angle ${th} radians. Find its area, to 2 decimal places.`, answer: [f2(0.5 * r * r * th)], tol: 0.01,
      hint: 'With the angle in radians, sector area = ½ r² θ.', steps: [`Area = ½ × ${r}² × ${th} = ${f2(0.5 * r * r * th)} cm².`] }; }
    const L = ri(5, 30); const th = L / r;
    return { lvl, kind: 'radangle', r, L, q: `A sector of radius ${r} cm has arc length ${L} cm. Find the angle, in radians to 2 decimal places.`, answer: [f2(th)], tol: 0.01,
      hint: 'Arc length = rθ, so θ = arc ÷ r.', steps: [`θ = arc ÷ r = ${L} ÷ ${r} = ${f2(th)} radians.`] };
  };
  const check = (q, t) => { const v = (String(t).match(/-?\d+(\.\d+)?/g) || []).map(Number); return v.length >= 1 && Math.abs(v[0] - q.answer[0]) <= q.tol + 1e-9; };
  // Sector path for the picture: centre O, radius r, angle t, starting along the positive x-axis.
  const path = (r, t, scale) => {
    const x0 = 160, y0 = 125, R = r * scale;
    const P1 = [x0 + R, y0], P2 = [x0 + R * Math.cos(rad(t)), y0 - R * Math.sin(rad(t))];
    return `M${x0} ${y0} L${P1[0].toFixed(1)} ${P1[1].toFixed(1)} A${R.toFixed(1)} ${R.toFixed(1)} 0 ${t > 180 ? 1 : 0} 0 ${P2[0].toFixed(1)} ${P2[1].toFixed(1)} Z`;
  };
  TT.arcSector = { make, check, arc, sector, segment, perim, path };

  // ---- Interface ----
  TT.tools.arcsectors = {
    name: 'Arcs, sectors and segments', subject: 'Maths', level: 'Sec 3–4',
    blurb: 'Move the radius and angle sliders to draw a sector, then find arc lengths, sector areas, segment areas and perimeters.',
    mount(el) {
      let lvl = 'easy', q, wrong = 0, rr = 6, tt = 90;
      el.innerHTML = `<style>.as-chip{min-height:40px;margin:2px}.as-ok{color:var(--ok);font-weight:700}.as-no{color:var(--bad);font-weight:700}</style>
        <div role="group" aria-label="Level" id="as-lvl"></div>
        <section style="margin-top:10px;padding:10px;border-radius:14px;border:1px solid var(--line);background:var(--card)">
          <p><strong>Explore:</strong> the sector is part of a circle. Move the radius and the angle; the arc is the curved edge.</p>
          <label for="as-r">Radius r = <span id="as-rv"></span> cm</label>
          <input id="as-r" type="range" min="2" max="12" step="1" value="6" style="width:100%;min-height:44px">
          <label for="as-t">Angle θ = <span id="as-tv"></span>°</label>
          <input id="as-t" type="range" min="10" max="360" step="5" value="90" style="width:100%;min-height:44px">
          <svg id="as-pic" viewBox="0 0 320 250" role="img" aria-label="Sector with radius r and angle θ" style="width:100%;max-width:560px;height:auto;color:inherit"></svg>
          <p id="as-read" aria-live="polite"></p>
        </section>
        <h3 id="as-q" style="margin-top:12px"></h3>
        <label for="as-a" style="display:block;margin-top:8px">Your answer</label>
        <input id="as-a" type="text" inputmode="decimal" autocomplete="off" style="width:100%;max-width:320px;min-height:44px">
        <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">
          <button id="as-hint" type="button">Give me a hint</button>
          <button id="as-chk" class="pri" type="button">Check</button>
          <button id="as-show" type="button" hidden>Show steps</button>
          <button id="as-new" type="button">Another one</button>
        </div>
        <p id="as-hi" class="note" style="margin-top:8px"></p>
        <p id="as-r2" aria-live="polite" style="margin-top:10px"></p>
        <ol id="as-steps" style="padding-left:1.4em" hidden></ol>`;
      const $ = id => el.querySelector('#' + id);
      const chips = () => {
        $('as-lvl').innerHTML = ['easy', 'medium', 'hard'].map(l => `<button type="button" class="as-chip" data-k="${l}" aria-pressed="${l === lvl}">${l[0].toUpperCase() + l.slice(1)}</button>`).join('');
        $('as-lvl').querySelectorAll('button').forEach(b => b.onclick = () => { lvl = b.dataset.k; pick(); });
      };
      const pick = () => { q = TT.arcSector.make(Math.random, lvl); wrong = 0; draw(); chips(); };
      const draw = () => {
        $('as-q').textContent = q.q; $('as-a').value = ''; $('as-r2').textContent = ''; $('as-r2').className = ''; $('as-hi').textContent = ''; $('as-hint').disabled = false;
        $('as-show').hidden = true; $('as-steps').hidden = true;
        $('as-steps').innerHTML = q.steps.map(s => `<li>${s}</li>`).join('');
        drawPic();
      };
      const drawPic = () => {
        $('as-rv').textContent = rr; $('as-tv').textContent = tt;
        const scale = 128 / 12, R = rr * scale;
        $('as-pic').innerHTML = `<path d="${TT.arcSector.path(rr, tt, scale)}" style="fill:var(--ok);fill-opacity:.25;stroke:currentColor;stroke-width:2"/>`
          + `<text x="160" y="142" text-anchor="middle" style="fill:currentColor;font-size:12px">O</text>`
          + `<text x="${160 + R / 2}" y="118" text-anchor="middle" style="fill:currentColor;font-size:14px;font-weight:700">r</text>`
          + `<text x="${160 + 0.42 * R * Math.cos(rad(tt / 2))}" y="${125 - 0.42 * R * Math.sin(rad(tt / 2)) + 5}" text-anchor="middle" style="fill:currentColor;font-size:14px;font-weight:700">θ</text>`
          + `<text x="${160 + (R + 14) * Math.cos(rad(tt / 2))}" y="${125 - (R + 14) * Math.sin(rad(tt / 2)) + 5}" text-anchor="middle" style="fill:currentColor;font-size:14px;font-weight:700">arc</text>`;
        const a = TT.arcSector.arc(rr, tt), s = TT.arcSector.sector(rr, tt), g = TT.arcSector.segment(rr, tt);
        // Numbers for the question are not shown here, so the explore never gives its answer away.
        const same = q && q.r === rr && q.t === tt;
        $('as-read').textContent = same
          ? 'These are the question’s numbers. Try other values to explore the picture.'
          : `At r = ${rr} cm and θ = ${tt}°: arc = ${a.toFixed(2)} cm, sector = ${s.toFixed(2)} cm², ${tt <= 180 ? `segment = ${g.toFixed(2)} cm², ` : 'no segment (the chord only bounds an angle up to 180°), '}perimeter = ${TT.arcSector.perim(rr, tt).toFixed(2)} cm.`;
      };
      $('as-r').oninput = () => { rr = +$('as-r').value; drawPic(); };
      $('as-t').oninput = () => { tt = +$('as-t').value; drawPic(); };
      $('as-hint').onclick = () => { $('as-hi').textContent = q.hint; $('as-hint').disabled = true; };
      $('as-chk').onclick = () => {
        if (!$('as-a').value.trim()) { $('as-r2').className = 'as-no'; $('as-r2').textContent = 'Type an answer first.'; return; }
        if (TT.arcSector.check(q, $('as-a').value)) { $('as-r2').className = 'as-ok'; $('as-r2').textContent = 'Correct! The working is below.'; $('as-steps').hidden = false; return; }
        wrong++; $('as-r2').className = 'as-no'; $('as-r2').textContent = 'Not yet. Check the formula and the units, then try again.';
        if (wrong >= 2) $('as-show').hidden = false;
      };
      $('as-show').onclick = () => { $('as-steps').hidden = false; $('as-r2').className = 'as-ok'; $('as-r2').textContent = `The answer is ${q.answer[0]}.`; };
      $('as-new').onclick = pick;
      pick();
    }
  };
})(globalThis.TT = globalThis.TT || {});
