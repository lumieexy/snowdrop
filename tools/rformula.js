(TT => {
  // ---- Pure logic (tested in checks/rformula.js) ----
  // R sin(θ + α) = a sin θ + b cos θ with R = √(a² + b²), tan α = b/a. Its maximum is R, at θ = 90° − α.
  // R cos(θ − α) = a cos θ + b sin θ with the same R, and α = arctan(b/a).
  const deg = r => r * 180 / Math.PI;
  // A term with its coefficient, leaving out a coefficient of 1: 'sin θ', '6 sin θ'.
  const term = (c, f) => (c === 1 ? f : `${c} ${f}`);
  const nums = t => (String(t).replace(/−/g, '-').match(/-?\d+(\.\d+)?(\/\d+)?/g) || []).map(s => (s.includes('/') ? s.split('/').reduce((x, y) => x / y) : +s));
  const make = (rnd, lvl) => {
    const ri = (lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1));
    const a = ri(1, 6), b = ri(1, 6), R = Math.hypot(a, b), al = deg(Math.atan2(b, a));
    const steps = [
      `R = √(${a}² + ${b}²) = √${a * a + b * b} = ${R.toFixed(2)}.`,
      `tan α = b/a = ${b}/${a}, so α = ${al.toFixed(1)}°.`,
      `Check: R sin α = ${R.toFixed(2)} × sin ${al.toFixed(1)}° = ${(R * Math.sin(al * Math.PI / 180)).toFixed(2)} = ${b}, and R cos α = ${a}.`
    ];
    if (lvl === 'easy' && rnd() < 0.3) {
      // Identity: sin²θ + cos²θ = 1 for an acute angle.
      const [sn, cs] = [[3, 5, 4], [5, 13, 12], [8, 17, 15]][Math.floor(rnd() * 3)];
      const c = Math.sqrt(1 - (sn / cs) ** 2);
      return { lvl, kind: 'id', a: 1, b: 0, R: 1, al: 90, q: `If sin θ = ${sn}/${cs} and θ is acute, find cos θ. Give it to 2 decimal places.`, answer: [c], tol: [0.01],
        hint: 'Use sin²θ + cos²θ = 1.', steps: [`cos²θ = 1 − sin²θ = 1 − (${sn}/${cs})².`, `cos θ = ${c.toFixed(3)}, so cos θ = ${c.toFixed(2)}.`] };
    }
    if (lvl === 'hard') {
      return { lvl, kind: 'max', a, b, R, al, q: `For ${term(a, 'sin θ')} + ${term(b, 'cos θ')}: give the maximum value (to 2 decimal places), and the smallest positive angle θ in degrees (to 1 decimal place) where it happens. Separate them with a comma.`,
        answer: [R, 90 - al], tol: [0.01, 0.1], hint: 'The maximum is R. It happens when θ + α = 90°.',
        steps: [...steps, `The maximum is R = ${R.toFixed(2)}, when θ + α = 90°, so θ = 90° − ${al.toFixed(1)}° = ${(90 - al).toFixed(1)}°.`] };
    }
    if (lvl === 'medium' || rnd() < 0.5) {
      return { lvl, kind: 'cos', a, b, R, al, q: `Write ${term(a, 'cos θ')} + ${term(b, 'sin θ')} in the form R cos(θ − α), with R > 0 and 0° < α < 90°. Give R to 2 decimal places and α to 1 decimal place, separated by a comma.`,
        answer: [R, al], tol: [0.01, 0.1], hint: 'R is the same as before. Then tan α = b/a.',
        steps: [...steps.slice(0, 2), `So ${term(a, 'cos θ')} + ${term(b, 'sin θ')} = ${R.toFixed(2)} cos(θ − ${al.toFixed(1)}°).`] };
    }
    return { lvl, kind: 'sin', a, b, R, al, q: `Write ${term(a, 'sin θ')} + ${term(b, 'cos θ')} in the form R sin(θ + α), with R > 0 and 0° < α < 90°. Give R to 2 decimal places and α to 1 decimal place, separated by a comma.`,
      answer: [R, al], tol: [0.01, 0.1], hint: 'R = √(a² + b²). Then tan α = b/a.',
      steps: [...steps.slice(0, 2), `So ${term(a, 'sin θ')} + ${term(b, 'cos θ')} = ${R.toFixed(2)} sin(θ + ${al.toFixed(1)}°).`] };
  };
  const check = (q, t) => {
    const v = nums(t);
    return v.length >= q.answer.length && q.answer.every((x, i) => Math.abs(v[i] - x) < q.tol[i] + 1e-9);
  };
  // Waves for a sin θ and b cos θ, and their sum, over 0° to 360°.
  const graph = (a, b, R, th) => {
    const X = t => 30 + t / 360 * 260, Y = y => 105 - y / (R + 1) * 80;
    const path = f => { let d = ''; for (let t = 0; t <= 360; t += 3) d += (t ? 'L' : 'M') + X(t).toFixed(1) + ' ' + Y(f(t)).toFixed(1); return d; };
    const sum = t => a * Math.sin(t * Math.PI / 180) + b * Math.cos(t * Math.PI / 180);
    const f1 = t => a * Math.sin(t * Math.PI / 180), f2 = t => b * Math.cos(t * Math.PI / 180);
    return `<line x1="${X(0)}" y1="${Y(0)}" x2="${X(360)}" y2="${Y(0)}" style="stroke:currentColor;stroke-opacity:.4"/>`
      + `<path d="${path(f1)}" style="fill:none;stroke:currentColor;stroke-opacity:.45;stroke-dasharray:4 3"/>`
      + `<path d="${path(f2)}" style="fill:none;stroke:currentColor;stroke-opacity:.45;stroke-dasharray:1 3"/>`
      + `<path d="${path(sum)}" style="fill:none;stroke:var(--ok);stroke-width:2.5"/>`
      + [0, 90, 180, 270, 360].map(t => `<text x="${X(t)}" y="${Y(0) + 12}" text-anchor="middle" style="fill:currentColor;font-size:10px">${t}°</text>`).join('')
      + [-Math.floor(R), Math.floor(R)].concat(R >= 4 ? [] : [0]).map(v => `<text x="${X(0) - 4}" y="${Y(v) + 3}" text-anchor="end" style="fill:currentColor;font-size:10px">${v}</text>`).join('')
      + `<text x="${X(360) - 2}" y="${Y(0) - 5}" text-anchor="end" style="fill:currentColor;font-size:11px">θ</text>`
      + `<line x1="${X(th)}" y1="${Y(-R - 0.5)}" x2="${X(th)}" y2="${Y(R + 0.5)}" style="stroke:var(--bad);stroke-width:1"/>`
      + `<circle cx="${X(th)}" cy="${Y(sum(th))}" r="4.5" style="fill:var(--bad)"/>`;
  };
  TT.rFormula = { make, check, graph, nums };

  // ---- Interface ----
  TT.tools.rformula = {
    name: 'R-formula and trig identities', subject: 'Maths', level: 'Sec 3–4',
    blurb: 'Watch a sin θ and b cos θ add up to one wave R sin(θ + α), then write it in each form and find its maximum.',
    mount(el) {
      let lvl = 'easy', q, wrong = 0, th = 0, solved = false;
      // Explore uses a different pair of numbers, so R for the question is never shown before it is answered.
      const demo = () => (q.kind === 'id' ? { a: 1, b: 0, R: 1 } : { a: (q.a % 6) + 1, b: q.b, R: Math.hypot((q.a % 6) + 1, q.b) });
      el.innerHTML = `<style>.rf-chip{min-height:40px;margin:2px}.rf-ok{color:var(--ok);font-weight:700}.rf-no{color:var(--bad);font-weight:700}</style>
        <div role="group" aria-label="Level" id="rf-lvl"></div>
        <section style="margin-top:10px;padding:10px;border-radius:14px;border:1px solid var(--line);background:var(--card)">
          <p><strong>Explore:</strong> the two dashed waves add up to the solid wave. Move θ; the red dot is the sum, and the highest point of the solid wave is R.</p>
          <label for="rf-t">θ = <span id="rf-tv"></span>°</label>
          <input id="rf-t" type="range" min="0" max="360" step="1" value="0" style="width:100%;min-height:44px">
          <svg id="rf-pic" viewBox="0 0 300 210" role="img" aria-label="Two waves adding to one wave" style="width:100%;max-width:440px;height:auto;color:inherit"></svg>
          <p id="rf-read" aria-live="polite"></p>
        </section>
        <h3 id="rf-q" style="margin-top:12px"></h3>
        <label for="rf-a" style="display:block;margin-top:8px">Your answer</label>
        <input id="rf-a" type="text" autocomplete="off" style="width:100%;max-width:360px;min-height:44px">
        <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">
          <button id="rf-hint" type="button">Give me a hint</button>
          <button id="rf-chk" class="pri" type="button">Check</button>
          <button id="rf-show" type="button" hidden>Show steps</button>
          <button id="rf-new" type="button">Another one</button>
        </div>
        <p id="rf-hi" class="note" style="margin-top:8px"></p>
        <p id="rf-r" aria-live="polite" style="margin-top:10px"></p>
        <ol id="rf-steps" style="padding-left:1.4em" hidden></ol>`;
      const $ = id => el.querySelector('#' + id);
      const chips = () => {
        $('rf-lvl').innerHTML = ['easy', 'medium', 'hard'].map(l => `<button type="button" class="rf-chip" data-k="${l}" aria-pressed="${l === lvl}">${l[0].toUpperCase() + l.slice(1)}</button>`).join('');
        $('rf-lvl').querySelectorAll('button').forEach(b => b.onclick = () => { lvl = b.dataset.k; pick(); });
      };
      const pick = () => { q = TT.rFormula.make(Math.random, lvl); wrong = 0; solved = false; draw(); chips(); };
      const draw = () => {
        $('rf-q').textContent = q.q; $('rf-a').value = ''; $('rf-r').textContent = ''; $('rf-r').className = '';
        $('rf-hi').textContent = ''; $('rf-hint').disabled = false; $('rf-show').hidden = true; $('rf-steps').hidden = true;
        $('rf-steps').innerHTML = q.steps.map(s => `<li>${s}</li>`).join('');
        drawPic();
      };
      const drawPic = () => {
        $('rf-tv').textContent = th;
        const d = demo(), sum = d.a * Math.sin(th * Math.PI / 180) + d.b * Math.cos(th * Math.PI / 180);
        $('rf-pic').innerHTML = TT.rFormula.graph(d.a, d.b, d.R, th);
        $('rf-read').textContent = `Demo wave: ${term(d.a, 'sin θ')} + ${term(d.b, 'cos θ')}. At θ = ${th}°, its value is ${sum.toFixed(2)}.`
          + (solved ? ` Your question's wave has highest value R = ${q.R.toFixed(2)}.` : ' Answer the question to see the highest value for your wave.');
      };
      $('rf-t').oninput = () => { th = +$('rf-t').value; drawPic(); };
      $('rf-hint').onclick = () => { $('rf-hi').textContent = q.hint || 'R = √(a² + b²). Then find α from tan α = b/a.'; $('rf-hint').disabled = true; };
      $('rf-chk').onclick = () => {
        if (!$('rf-a').value.trim()) { $('rf-r').className = 'rf-no'; $('rf-r').textContent = 'Type an answer first.'; return; }
        if (TT.rFormula.check(q, $('rf-a').value)) { solved = true; drawPic(); $('rf-r').className = 'rf-ok'; $('rf-r').textContent = 'Correct! The working is below.'; $('rf-steps').hidden = false; return; }
        wrong++; $('rf-r').className = 'rf-no'; $('rf-r').textContent = 'Not yet. Check R first, then the angle.';
        if (wrong >= 2) $('rf-show').hidden = false;
      };
      $('rf-show').onclick = () => { solved = true; drawPic(); $('rf-steps').hidden = false; $('rf-r').className = 'rf-ok'; $('rf-r').textContent = `The answer is ${q.answer.map(v => +v.toFixed(2)).join(', ')}.`; };
      $('rf-new').onclick = pick;
      pick();
    }
  };
})(globalThis.TT = globalThis.TT || {});
