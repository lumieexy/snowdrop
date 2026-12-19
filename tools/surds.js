(TT => {
  // ---- Pure logic (tested in checks/surds.js) ----
  // A surd is in simplest form when the number under the root has no square factor.
  // Levels: easy = simplify √n; medium = add like surds or multiply surds; hard = rationalise the denominator.
  const squareFree = n => { for (let d = 2; d * d <= n; d++) if (n % (d * d) === 0) return false; return true; };
  // Largest square factor s² of n, so that n = s² × r with r square-free.
  const split = n => { let s = 1; for (let d = 2; d * d <= n; d++) while (n % (d * d) === 0) { s *= d; n /= d * d; } return { s, r: n }; };
  const text = (a, b) => b === 1 ? String(a) : (a === 1 ? '√' + b : a + '√' + b);
  const value = (a, b) => a * Math.sqrt(b);
  const gcd = (x, y) => y ? gcd(y, x % y) : x;

  const make = (rnd, lvl) => {
    const ri = (lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1));
    const SF = [2, 3, 5, 6, 7, 10, 11, 13, 14, 15];
    if (lvl === 'easy') {
      const k = ri(2, 6), m = SF[ri(0, 6)], n = k * k * m, sp = split(n);
      return { lvl, q: `Simplify √${n}.`, value: value(sp.s, sp.r), simplest: text(sp.s, sp.r), kind: 'simplify', n,
        hints: ['Look for a square number that divides the number under the root.', `Try ${k * k}, which is a square number.`],
        steps: [`√${n} = √(${k * k} × ${m})`, `= √${k * k} × √${m}`, `= ${k}√${m}`] };
    }
    if (lvl === 'medium') {
      if (rnd() < 0.5) {
        const m = SF[ri(0, 5)], p = ri(1, 4), q2 = ri(1, 4);
        const c = p + q2, sum = `√${p * p * m} + √${q2 * q2 * m}`;
        return { lvl, q: `Simplify and add: ${sum}.`, value: value(c, m), simplest: text(c, m), kind: 'add', n: m,
          hints: ['Simplify each root first, then add the like surds.', `Write √${p * p * m} as ${p}√${m}, and √${q2 * q2 * m} as ${q2}√${m}.`],
          steps: [`√${p * p * m} = ${p}√${m}`, `√${q2 * q2 * m} = ${q2}√${m}`, `${p}√${m} + ${q2}√${m} = ${c}√${m}`] };
      }
      const a = SF[ri(0, 6)], b = SF[ri(0, 6)], prod = a * b, sp = split(prod);
      return { lvl, q: `Work out √${a} × √${b}, giving your answer in simplest form.`, value: value(sp.s, sp.r), simplest: text(sp.s, sp.r), kind: 'multiply', n: prod,
        hints: ['Multiply the numbers under the roots: √a × √b = √(ab).', `Then simplify √${prod}.`],
        steps: [`√${a} × √${b} = √${prod}`, `√${prod} = ${text(sp.s, sp.r)}`] };
    }
    // hard: rationalise k/√n
    const n = [2, 3, 5, 6, 7, 10][ri(0, 5)], k = ri(1, 6), g = gcd(k, n), num = k / g, den = n / g;
    const ans = text(num, n) + (den === 1 ? '' : '/' + den);
    return { lvl, q: `Rationalise the denominator: ${k}/√${n}.`, value: k / Math.sqrt(n), simplest: ans, kind: 'rationalise', n, denom: den,
      hints: [`Multiply the top and bottom by √${n}.`, `Then the bottom is ${n}, and the top is ${k}√${n}.`],
      steps: [`${k}/√${n} = (${k} × √${n})/(√${n} × √${n})`, `= ${k}√${n}/${n}`, den === 1 || g === 1 ? `= ${ans}` : `= ${ans} (divide top and bottom by ${g})`] };
  };

  // Normalise a typed answer: sqrt(x), sqrt x, root and √ all mean √; spaces and * are ignored.
  const normalise = s => String(s).toLowerCase().replace(/\s+/g, '').replace(/×|·/g, '*').replace(/\*/g, '').replace(/−/g, '-')
    .replace(/sqrt\((\d+)\)/g, '√$1').replace(/sqrt(\d+)/g, '√$1').replace(/sqrt/g, '√').replace(/root\((\d+)\)/g, '√$1').replace(/root(\d+)/g, '√$1').replace(/root/g, '√')
    .replace(/√\((\d+)\)/g, '√$1');
  // The value of a typed answer, or NaN if it is not a plain surd expression.
  const evalTyped = t => {
    const expr = t.replace(/(\d*\.?\d*)√(\d+)/g, (m, a, b) => `((${a || 1})*S(${b}))`).replace(/√(\d+)/g, '(S($1))');
    if (!/^[\d.+\-*/()S]+$/.test(expr)) return NaN;
    try { return Function('S', '"use strict";return (' + expr + ')')(Math.sqrt); } catch (e) { return NaN; }
  };
  // Returns { ok, why, partial, product }. partial = right value but not finished (not simplest form).
  const check = (q, typed) => {
    const t = normalise(typed);
    const roots = [...t.matchAll(/√(\d+)/g)].map(m => +m[1]);
    if (roots.length >= 2 && !/[+\-]/.test(t.replace(/^-/, ''))) {
      return { ok: false, product: true, why: `√${roots[0]} × √${roots[1]}: multiply them together, then simplify.` };
    }
    const v = evalTyped(t);
    if (Number.isNaN(v)) return { ok: false, why: 'Write the answer as a root, for example 2√3 or 5√2/3.' };
    if (Math.abs(v - q.value) > 1e-9) return { ok: false, why: 'That is not the right value.' };
    if (/\/√|\/\(?√/.test(t)) return { ok: false, why: 'Get the root off the bottom: rationalise the denominator.' };
    if (t === normalise(q.simplest)) return { ok: true, why: '' };
    const partialWhy = /[+\-]/.test(t.replace(/^-/, '')) ? 'Right value, but not finished: collect the like terms into one root.'
      : roots.some(r => !squareFree(r)) ? 'Right value, but not finished: simplify the root further.'
      : 'Right value, but not finished: divide the top and bottom by their common factor.';
    return { ok: false, partial: true, why: partialWhy };
  };
  TT.surds = { make, check, normalise, evalTyped, split, squareFree, text };

  // ---- Interface ----
  TT.tools.surds = {
    name: 'Surds', subject: 'Maths', level: 'Sec 3–4',
    blurb: 'See why √12 = 2√3, then practise simplifying, adding and multiplying surds, and rationalising the denominator.',
    mount(el) {
      let lvl = 'easy', q, wrong = 0;
      el.innerHTML = `<style>.su-ok{color:var(--ok);font-weight:700}.su-no{color:var(--bad);font-weight:700}
        .su-chip{min-height:40px;margin:2px}.su-explore{padding:12px 14px;border-radius:14px;background:var(--card);border:1px solid var(--line);margin-bottom:14px}
        .su-steps li{margin:4px 0}</style>
        <section class="su-explore" aria-label="Explore: why the square factor works">
          <p><strong>Explore:</strong> move the slider. A square of area n is split into small squares of equal area; the biggest square that fits in n sets how many there are along each side.</p>
          <label for="su-n">Number: <span id="su-nv"></span></label>
          <input id="su-n" type="range" min="2" max="100" value="12" style="width:100%;min-height:44px">
          <div style="display:flex;gap:14px;flex-wrap:wrap;align-items:center;margin-top:6px">
            <svg id="su-pic" viewBox="0 0 240 240" role="img" aria-label="Square of area n split into equal small squares" style="width:220px;max-width:100%;height:auto;color:inherit"></svg>
            <p id="su-ex" aria-live="polite" style="flex:1;min-width:200px"></p>
          </div>
        </section>
        <div role="group" aria-label="Level" id="su-lvl"></div>
        <h3 id="su-q" style="margin-top:12px"></h3>
        <label for="su-a" style="display:block;margin-top:8px">Your answer</label>
        <input id="su-a" type="text" autocomplete="off" style="width:100%;max-width:320px;min-height:44px">
        <p class="note">You can type √12, sqrt(12), 2sqrt3 or 2√3.</p>
        <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">
          <button id="su-hint" type="button">Give me a hint</button>
          <button id="su-chk" class="pri" type="button">Check</button>
          <button id="su-show" type="button" hidden>Show steps</button>
          <button id="su-new" type="button">Another one</button>
        </div>
        <ol id="su-hints" style="padding-left:1.4em;margin-top:8px"></ol>
        <p id="su-r" aria-live="polite" style="margin-top:10px"></p>
        <ol id="su-steps" class="su-steps" style="padding-left:1.4em" hidden></ol>`;
      const $ = id => el.querySelector('#' + id);
      const explore = () => {
        const n = +$('su-n').value, sp = TT.surds.split(n), s = sp.s, r = sp.r;
        $('su-nv').textContent = n;
        // Square of area n, side scaled to n; split into s × s smaller squares, each of area r.
        const side = 200 * Math.sqrt(n / 100), cell = side / s, x0 = 12, y0 = 12 + (200 - side);
        let g = '';
        for (let i = 0; i < s; i++) for (let j = 0; j < s; j++)
          g += `<rect x="${x0 + i * cell}" y="${y0 + j * cell}" width="${cell}" height="${cell}" style="fill:var(--ok);fill-opacity:.25;stroke:currentColor"/>`;
        g += `<text x="${x0 + side / 2}" y="${y0 + side + 16}" text-anchor="middle" style="fill:currentColor;font-size:13px">side = √${n}</text>`;
        $('su-pic').innerHTML = g;
        if (q && n === q.n && q.kind !== 'rationalise') { $('su-ex').innerHTML = `This is the number in your question, so work it out yourself. Try another number to see the picture.`; return; }
        $('su-ex').innerHTML = s === 1
          ? `${n} has no square factor, so √${n} is already in simplest form. The picture is one square.`
          : `${n} = ${s * s} × ${r}. The square is ${s} × ${s} small squares, each of area ${r}, so its side is ${s} lots of √${r}: √${n} = ${s}√${r}.`;
      };
      const chips = () => {
        $('su-lvl').innerHTML = ['easy', 'medium', 'hard'].map(l => `<button type="button" class="su-chip" data-k="${l}" aria-pressed="${l === lvl}">${l[0].toUpperCase() + l.slice(1)}</button>`).join('');
        $('su-lvl').querySelectorAll('button').forEach(b => b.onclick = () => { lvl = b.dataset.k; pick(); });
      };
      const pick = () => { q = TT.surds.make(Math.random, lvl); wrong = 0; draw(); chips(); };
      const draw = () => {
        $('su-q').textContent = q.q; $('su-a').value = ''; $('su-r').textContent = ''; $('su-r').className = '';
        $('su-hints').innerHTML = ''; $('su-steps').hidden = true; $('su-show').hidden = true; $('su-hint').disabled = false;
        $('su-steps').innerHTML = q.steps.map(s => `<li>${s}</li>`).join('');
      };
      let hintLevel = 0;
      $('su-hint').onclick = () => {
        if (hintLevel < q.hints.length) $('su-hints').insertAdjacentHTML('beforeend', `<li>${q.hints[hintLevel++]}</li>`);
        if (hintLevel >= q.hints.length) $('su-hint').disabled = true;
      };
      $('su-chk').onclick = () => {
        const typed = $('su-a').value;
        if (!typed.trim()) { $('su-r').className = 'su-no'; $('su-r').textContent = 'Type an answer first.'; return; }
        const res = TT.surds.check(q, typed);
        if (res.ok) { $('su-r').className = 'su-ok'; $('su-r').textContent = `Correct! The answer is ${q.simplest}.`; $('su-steps').hidden = false; return; }
        if (res.partial) { $('su-r').className = 'su-no'; $('su-r').textContent = `${res.why} Keep going.`; return; }
        wrong++;
        $('su-r').className = 'su-no';
        $('su-r').textContent = `${res.why} Try again.`;
        if (wrong >= 2) $('su-show').hidden = false;
      };
      $('su-show').onclick = () => { $('su-steps').hidden = false; $('su-r').className = 'su-ok'; $('su-r').textContent = `The answer is ${q.simplest}.`; };
      $('su-new').onclick = pick;
      $('su-n').oninput = explore;
      explore(); pick();
    }
  };
})(globalThis.TT = globalThis.TT || {});
