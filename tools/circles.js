(TT => {
  // ---- Pure logic (tested in checks/circles.js) ----
  // Points on a circle are given by their angle θ (degrees, anticlockwise from the right). The theorems:
  // centre angle = 2 × angle at the circumference; angle in a semicircle = 90°; angles in the same segment are equal;
  // opposite angles of a cyclic quadrilateral add to 180°; tangent ⟂ radius; tangent-chord angle = angle in the
  // alternate segment; tangents from a point are equal; the line from the point to the centre bisects the angle.
  const d2r = Math.PI / 180, r2d = 180 / Math.PI;
  const norm = d => ((d % 360) + 360) % 360;
  const pt = (O, R, deg) => [O[0] + R * Math.cos(deg * d2r), O[1] - R * Math.sin(deg * d2r)];
  // Angle at V between rays VP and VQ, in degrees (0 to 180).
  const angAt = (P, V, Q) => {
    const a = Math.atan2(P[1] - V[1], P[0] - V[0]), b = Math.atan2(Q[1] - V[1], Q[0] - V[0]);
    let d = Math.abs(a - b) * r2d; if (d > 180) d = 360 - d; return d;
  };
  // Centre angle AOB for chord AB, taking the arc that does not contain C (C is at tC on the circle).
  const centreAngle = (tA, tB, tC) => { const ccw = norm(tB - tA); return norm(tC - tA) < ccw ? 360 - ccw : ccw; };
  const side = (A, B, P) => Math.sign((B[0] - A[0]) * (P[1] - A[1]) - (B[1] - A[1]) * (P[0] - A[0]));
  // Question makers: each gives a number to find and the working that uses the theorem.
  const make = (rnd, lvl) => {
    const ri = (lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1));
    if (lvl === 'easy') {
      if (rnd() < 0.5) { const c = ri(20, 80); return { lvl, mode: 'centre', q: `A, B and C are on the circle and O is the centre. Angle ACB = ${c}°. Find angle AOB.`, answer: [2 * c], tol: 0.5,
        hint: 'The angle at the centre is twice the angle at the circumference on the same arc.', steps: [`Angle AOB = 2 × angle ACB = 2 × ${c}°.`, `Angle AOB = ${2 * c}°.`] }; }
      const a = ri(20, 70); return { lvl, mode: 'semi', q: `AB is a diameter of the circle, and C is a point on the circle. Angle CAB = ${a}°. Find angle ABC.`, answer: [90 - a], tol: 0.5,
        hint: 'The angle in a semicircle is 90°, so triangle ABC has a right angle at C.', steps: ['The angle in a semicircle is 90°, so angle ACB = 90°.', `In triangle ABC: angle ABC = 180° − 90° − ${a}° = ${90 - a}°.`] };
    }
    if (lvl === 'medium') {
      const k = ri(0, 2);
      if (k === 0) { const c = ri(25, 75); return { lvl, mode: 'segment', q: `A, B, C and D are on the circle, and C and D are on the same side of AB. Angle ACB = ${c}°. Find angle ADB.`, answer: [c], tol: 0.5,
        hint: 'Angles subtended by the same chord from the same segment are equal.', steps: ['C and D are on the same arc, so angle ADB = angle ACB.', `Angle ADB = ${c}°.`] }; }
      if (k === 1) { const a = ri(50, 120); return { lvl, mode: 'cyclic', q: `ABCD is a cyclic quadrilateral (all four corners on a circle). Angle ABC = ${a}°. Find angle ADC.`, answer: [180 - a], tol: 0.5,
        hint: 'Opposite angles of a cyclic quadrilateral add to 180°.', steps: [`Angle ABC + angle ADC = 180°.`, `Angle ADC = 180° − ${a}° = ${180 - a}°.`] }; }
      const x = ri(20, 70); return { lvl, mode: 'tangent', q: `TA is a tangent to the circle at A, and angle OAB = ${x}°, where O is the centre and B is on the circle. Find angle TAB.`, answer: [90 - x], tol: 0.5,
        hint: 'A tangent is perpendicular to the radius at the point of contact.', steps: [`The tangent is perpendicular to the radius OA, so angle OAT = 90°.`, `Angle TAB = 90° − ${x}° = ${90 - x}°.`] };
    }
    const k = ri(0, 2);
    if (k === 0) { const t = ri(25, 70); return { lvl, mode: 'alt', q: `TA is a tangent at A. Angle TAB = ${t}°. C is a point on the circle on the other side of AB. Find angle ACB.`, answer: [t], tol: 0.5,
      hint: 'The angle between a tangent and a chord equals the angle in the alternate segment.', steps: ['The tangent-chord angle equals the angle in the alternate segment.', `Angle ACB = ${t}°.`] }; }
    if (k === 1) { const [r, dd] = [[5, 3], [13, 5], [10, 6], [17, 8]][ri(0, 3)]; const tl = Math.sqrt(r * r - dd * dd); return { lvl, mode: 'chord', q: `A chord of a circle with radius ${r} cm is ${dd} cm from the centre. Find half the length of the chord.`, answer: [Math.sqrt(r * r - dd * dd)], tol: 0.01,
      hint: 'The line from the centre to the chord\u2019s midpoint is perpendicular to the chord. Use Pythagoras.', steps: [`Right angle at the midpoint M: half-chord² = ${r}² − ${dd}² = ${r * r - dd * dd}.`, `Half-chord = √${r * r - dd * dd} = ${tl}.`] }; }
    const [r, D] = [[3, 5], [5, 13], [6, 10], [8, 17]][ri(0, 3)]; const L = Math.sqrt(D * D - r * r);
    return { lvl, mode: 'tangents', q: `From a point T outside a circle of radius ${r} cm, the centre O is ${D} cm away. Each tangent from T touches the circle at A. Find the length TA.`, answer: [L], tol: 0.01,
      hint: 'Triangle OAT has a right angle at A. Use Pythagoras.', steps: [`OA is perpendicular to TA, so TA² = ${D}² − ${r}² = ${D * D - r * r}.`, `TA = √${D * D - r * r} = ${L}.`] };
  };
  const check = (q, t) => { const v = (String(t).replace(/−/g, '-').match(/-?\d+(\.\d+)?/g) || []).map(Number); return v.length >= 1 && Math.abs(v[0] - q.answer[0]) <= q.tol; };
  TT.circles = { make, check, pt, angAt, centreAngle, side, norm };

  // ---- Interface ----
  TT.tools.circles = {
    name: 'Circle theorems', subject: 'Maths', level: 'Sec 3–4',
    blurb: 'Drag points on a circle and watch the angles change. Then use the circle theorems on tangents, chords, semicircles and cyclic quadrilaterals.',
    mount(el) {
      const O = [160, 120], R = 100, W = 320, H = 240;
      const MODES = [['centre', 'Centre angle'], ['semi', 'Semicircle'], ['segment', 'Same segment'], ['cyclic', 'Cyclic quadrilateral'], ['tangent', 'Tangent and radius'], ['alt', 'Alternate segment (A Maths)'], ['chord', 'Chord and centre'], ['eqchord', 'Equal chords'], ['tangents', 'Two tangents']];
      let lvl = 'easy', q, wrong = 0, mode = 'centre', th = { A: 200, B: 340, C: 60, D: 120 }, drag = null, labels = '';
      el.innerHTML = `<style>.ci-chip{min-height:40px;margin:2px}.ci-ok{color:var(--ok);font-weight:700}.ci-no{color:var(--bad);font-weight:700}
        .ci-svg{width:100%;max-width:440px;height:auto;display:block;color:inherit;touch-action:none;user-select:none}</style>
        <div role="group" aria-label="Level" id="ci-lvl"></div>
        <div role="group" aria-label="Diagram" id="ci-mode" style="margin-top:6px"></div>
        <section style="margin-top:10px;padding:10px;border-radius:14px;border:1px solid var(--line);background:var(--card)">
          <p id="ci-help"><strong>Explore:</strong></p>
          <svg id="ci-svg" class="ci-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Circle with draggable points and live angles"></svg>
          <p id="ci-live" aria-live="polite"></p>
        </section>
        <h3 id="ci-q" style="margin-top:12px"></h3>
        <label for="ci-a" style="display:block;margin-top:8px">Your answer (degrees or cm)</label>
        <input id="ci-a" type="text" inputmode="decimal" autocomplete="off" style="width:100%;max-width:320px;min-height:44px">
        <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">
          <button id="ci-hint" type="button">Give me a hint</button>
          <button id="ci-chk" class="pri" type="button">Check</button>
          <button id="ci-show" type="button" hidden>Show steps</button>
          <button id="ci-new" type="button">Another one</button>
        </div>
        <p id="ci-hi" class="note" style="margin-top:8px"></p>
        <p id="ci-r" aria-live="polite" style="margin-top:10px"></p>
        <ol id="ci-steps" style="padding-left:1.4em" hidden></ol>`;
      const $ = id => el.querySelector('#' + id);
      const f = n => (Math.round(n * 10) / 10) + '°';
      const points = () => {
        // Points used by each diagram: A, B, C and D on the circle, and T outside it for the tangents.
        const P = {}; for (const k of Object.keys(th)) P[k] = TT.circles.pt(O, R, TT.circles.norm(th[k]));
        return P;
      };
      const drawing = () => {
        const P = points(); let g = '';
        const used = { centre: ['A', 'B', 'C'], semi: ['A', 'C'], segment: ['A', 'B', 'C', 'D'], cyclic: ['A', 'B', 'C', 'D'], tangent: ['A', 'B'], alt: ['A', 'B', 'C'], chord: ['A', 'B'], eqchord: ['A', 'B', 'C'], tangents: [] }[mode];
        g += `<circle cx="${O[0]}" cy="${O[1]}" r="${R}" style="fill:none;stroke:currentColor;stroke-width:2"/>`;
        g += `<circle cx="${O[0]}" cy="${O[1]}" r="2.5" style="fill:currentColor"/><text x="${O[0] + 6}" y="${O[1] - 6}" style="fill:currentColor;font-size:12px">O</text>`;
        const line = (a, b, st = '') => `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" style="stroke:currentColor;stroke-opacity:.7;${st}"/>`;
        let live = '';
        if (mode === 'centre') {
          g += line(O, P.A, 'stroke-dasharray:3 3') + line(O, P.B, 'stroke-dasharray:3 3') + line(P.A, P.B, 'stroke-width:2') + line(P.C, P.A) + line(P.C, P.B);
          const cen = TT.circles.centreAngle(th.A, th.B, th.C), inscr = TT.circles.angAt(P.A, P.C, P.B);
          live = `Angle AOB (centre) = ${f(cen)}. Angle ACB (circumference) = ${f(inscr)}. Centre angle ÷ circumference angle = ${(cen / inscr).toFixed(2)}, which is 2.`;
        } else if (mode === 'semi') {
          P.B = TT.circles.pt(O, R, TT.circles.norm(th.A + 180)); // opposite A, without changing B for other modes
          g += line(P.A, P.B, 'stroke-width:2') + line(P.C, P.A) + line(P.C, P.B);
          live = `Angle ACB = ${f(TT.circles.angAt(P.A, P.C, P.B))}, whatever C is on the circle.`;
        } else if (mode === 'segment') {
          const [sa, sb] = [TT.circles.side(P.A, P.B, P.C), TT.circles.side(P.A, P.B, P.D)];
          g += line(P.A, P.B, 'stroke-width:2') + line(P.C, P.A) + line(P.C, P.B) + line(P.D, P.A) + line(P.D, P.B);
          live = `Angle ACB = ${f(TT.circles.angAt(P.A, P.C, P.B))}, angle ADB = ${f(TT.circles.angAt(P.A, P.D, P.B))}. ${sa === sb ? 'C and D are on the same side, so the angles are equal.' : 'C and D are on opposite sides: the angles add to 180°.'}`;
        } else if (mode === 'cyclic') {
          const order = ['A', 'B', 'C', 'D'].sort((x, y) => TT.circles.norm(th[x]) - TT.circles.norm(th[y]));
          const Q = order.map(k => P[k]);
          for (let i = 0; i < 4; i++) g += line(Q[i], Q[(i + 1) % 4], 'stroke-width:2');
          const ang = i => angAt3(Q[(i + 3) % 4], Q[i], Q[(i + 1) % 4]);
          const s1 = ang(0) + ang(2), s2 = ang(1) + ang(3);
          live = `Opposite angles: ${f(ang(0))} + ${f(ang(2))} = ${f(s1)}, and ${f(ang(1))} + ${f(ang(3))} = ${f(s2)}. Both pairs make 180°.`;
          labels = order.map((k, i) => `<text x="${Q[i][0] + (Q[i][0] > O[0] ? 10 : -10)}" y="${Q[i][1] + (Q[i][1] > O[1] ? 14 : -8)}" style="fill:currentColor;font-size:13px;text-anchor:middle">${k}</text>`).join('');
        } else if (mode === 'tangent' || mode === 'alt') {
          // Tangent at A is perpendicular to OA.
          const dx = P.A[0] - O[0], dy = P.A[1] - O[1], tx = -dy, ty = dx;
          g += line([P.A[0] - tx * 0.9, P.A[1] - ty * 0.9], [P.A[0] + tx * 0.9, P.A[1] + ty * 0.9], 'stroke-dasharray:6 4') + line(O, P.A, 'stroke-dasharray:3 3') + line(P.A, P.B, 'stroke-width:2');
          if (mode === 'alt') g += line(P.C, P.A) + line(P.C, P.B);
          const tc = TT.circles.angAt(P.A, P.A, [P.A[0] + tx, P.A[1] + ty]);
          live = mode === 'tangent'
            ? `Angle OAT = 90° (the tangent is perpendicular to the radius). Angle OAB = ${f(TT.circles.angAt(O, P.A, P.B))}.`
            : `Angle between the tangent and chord AB = ${f(TT.circles.angAt([P.A[0] + tx, P.A[1] + ty], P.A, P.B))}. Angle ACB = ${f(TT.circles.angAt(P.A, P.C, P.B))}, from the other side.`;
        } else if (mode === 'chord') {
          const M = [(P.A[0] + P.B[0]) / 2, (P.A[1] + P.B[1]) / 2];
          g += line(P.A, P.B, 'stroke-width:2') + line(O, M, 'stroke-dasharray:3 3');
          const d = Math.hypot(M[0] - O[0], M[1] - O[1]), half = Math.hypot(P.A[0] - M[0], P.A[1] - M[1]);
          live = `Distance from O to the chord = ${(d / R * 10).toFixed(1)} cm (for radius 10 cm). Half the chord = ${(half / R * 10).toFixed(1)} cm. The line from O hits the chord at right angles, at its midpoint.`;
        } else if (mode === 'eqchord') {
          // CD is drawn over the same arc length as AB, so the two chords are equal.
          th.D = TT.circles.norm(th.C + (th.B - th.A)); P.D = TT.circles.pt(O, R, th.D);
          const M1 = [(P.A[0] + P.B[0]) / 2, (P.A[1] + P.B[1]) / 2], M2 = [(P.C[0] + P.D[0]) / 2, (P.C[1] + P.D[1]) / 2];
          g += line(P.A, P.B, 'stroke-width:2') + line(P.C, P.D, 'stroke-width:2') + line(O, M1, 'stroke-dasharray:3 3') + line(O, M2, 'stroke-dasharray:3 3');
          const c1 = Math.hypot(P.B[0] - P.A[0], P.B[1] - P.A[1]), c2 = Math.hypot(P.D[0] - P.C[0], P.D[1] - P.C[1]);
          const d1 = Math.hypot(M1[0] - O[0], M1[1] - O[1]), d2 = Math.hypot(M2[0] - O[0], M2[1] - O[1]);
          live = `Chord AB = ${(c1 / R * 10).toFixed(1)} cm and chord CD = ${(c2 / R * 10).toFixed(1)} cm (radius 10 cm). Distance from O: ${(d1 / R * 10).toFixed(1)} cm and ${(d2 / R * 10).toFixed(1)} cm. Equal chords are the same distance from the centre.`;
        } else if (mode === 'tangents') {
          // T is outside the circle, placed by its angle th.A and distance; two tangent points touch the circle.
          const T = [O[0] + 1.6 * R * Math.cos(th.A * d2r), O[1] - 1.6 * R * Math.sin(th.A * d2r)];
          const dd = Math.hypot(T[0] - O[0], T[1] - O[1]), phi = th.A, half = Math.acos(R / dd) * r2d;
          const t1 = TT.circles.pt(O, R, norm2(phi + half)), t2 = TT.circles.pt(O, R, norm2(phi - half));
          g += line(T, t1) + line(T, t2) + line(O, T, 'stroke-dasharray:3 3') + `<circle cx="${T[0]}" cy="${T[1]}" r="4" style="fill:currentColor"/><text x="${T[0] + 8}" y="${T[1]}" style="fill:currentColor;font-size:13px">T</text>`;
          const L = Math.sqrt(dd * dd - R * R) / R * 10;
          live = `Tangent lengths TA = TB = ${L.toFixed(1)} (radius 10 cm). The angle OTA equals the angle OTB, so OT bisects the angle between the tangents.`;
        }
        if (mode !== 'tangents') used.forEach(k => { g += `<circle cx="${P[k][0]}" cy="${P[k][1]}" r="${drag === k ? 8 : 6}" data-k="${k}" style="fill:var(--ok);cursor:grab"/><text x="${P[k][0] + (P[k][0] > O[0] ? 12 : -12)}" y="${P[k][1] + (P[k][1] > O[1] ? 16 : -8)}" style="fill:currentColor;font-size:13px;text-anchor:middle">${k}</text>`; });
        g += labels; labels = '';
        return { g, live };
      };
      const angAt3 = (P, V, Q) => TT.circles.angAt(P, V, Q);
      const norm2 = d => TT.circles.norm(d);
      const chips = () => {
        $('ci-lvl').innerHTML = ['easy', 'medium', 'hard'].map(l => `<button type="button" class="ci-chip" data-k="${l}" aria-pressed="${l === lvl}">${l[0].toUpperCase() + l.slice(1)}</button>`).join('');
        $('ci-lvl').querySelectorAll('button').forEach(b => b.onclick = () => { lvl = b.dataset.k; pick(); });
        $('ci-mode').innerHTML = MODES.map(([k, l]) => `<button type="button" class="ci-chip" data-k="${k}" aria-pressed="${k === mode}">${l}</button>`).join('');
        $('ci-mode').querySelectorAll('button').forEach(b => b.onclick = () => { mode = b.dataset.k; draw(); chips(); });
      };
      const pick = () => { q = TT.circles.make(Math.random, lvl); wrong = 0; mode = q.mode; draw(); chips(); };
      const draw = () => {
        const d = drawing();
        $('ci-svg').innerHTML = d.g;
        $('ci-live').textContent = d.live;
        $('ci-q').textContent = q.q;
        $('ci-help').innerHTML = `<strong>Explore:</strong> drag the green points around the circle. The angles update as you move them.`;
        $('ci-a').value = ''; $('ci-r').textContent = ''; $('ci-r').className = ''; $('ci-hi').textContent = ''; $('ci-hint').disabled = false;
        $('ci-show').hidden = true; $('ci-steps').hidden = true;
        $('ci-steps').innerHTML = q.steps.map(s => `<li>${s}</li>`).join('');
      };
      // Dragging a point around the circle.
      const svgPoint = e => { const box = $('ci-svg').getBoundingClientRect(); return [(e.clientX - box.left) * W / box.width, (e.clientY - box.top) * H / box.height]; };
      $('ci-svg').onpointerdown = e => {
        const t = e.target.closest && e.target.closest('circle[data-k]'); if (!t) return;
        drag = t.dataset.k; $('ci-svg').setPointerCapture(e.pointerId);
      };
      $('ci-svg').onpointermove = e => {
        if (!drag) return;
        const [x, y] = svgPoint(e);
        th[drag] = TT.circles.norm(Math.atan2(O[1] - y, x - O[0]) * r2d);
        draw();
      };
      $('ci-svg').onpointerup = () => { drag = null; };
      $('ci-hint').onclick = () => { $('ci-hi').textContent = q.hint; $('ci-hint').disabled = true; };
      $('ci-chk').onclick = () => {
        if (!$('ci-a').value.trim()) { $('ci-r').className = 'ci-no'; $('ci-r').textContent = 'Type an answer first.'; return; }
        if (TT.circles.check(q, $('ci-a').value)) { $('ci-r').className = 'ci-ok'; $('ci-r').textContent = 'Correct! The working is below.'; $('ci-steps').hidden = false; return; }
        wrong++; $('ci-r').className = 'ci-no'; $('ci-r').textContent = 'Not yet. Which theorem fits this shape? Try again.';
        if (wrong >= 2) $('ci-show').hidden = false;
      };
      $('ci-show').onclick = () => { $('ci-steps').hidden = false; $('ci-r').className = 'ci-ok'; $('ci-r').textContent = `The answer is ${q.answer[0]}.`; };
      $('ci-new').onclick = pick;
      pick();
    }
  };
})(globalThis.TT = globalThis.TT || {});
