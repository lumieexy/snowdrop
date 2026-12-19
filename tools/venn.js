(TT => {
  // ---- Pure logic (tested in checks/venn.js) ----
  // A Venn diagram has four regions: Ab = A only, AB = both, aB = B only, ab = neither (outside A and B).
  // Counts a, c, b, d give n(A) = a + c, n(B) = b + c, n(A ∩ B) = c and n(ξ) = a + b + c + d.
  const REG = ['Ab', 'AB', 'aB', 'ab'];
  const SETS = { A: ['Ab', 'AB'], B: ['AB', 'aB'], U: REG };
  // A set expression as a list of regions. Complement is taken inside the universal set.
  const comp = r => REG.filter(x => !r.includes(x));
  const EXPR = {
    easy: [['A', SETS.A], ['B', SETS.B], ['A ∪ B', ['Ab', 'AB', 'aB']], ['A ∩ B', ['AB']]],
    medium: [['A′', comp(SETS.A)], ['B′', comp(SETS.B)], ['A ∩ B′', ['Ab']], ['A′ ∩ B', ['aB']]],
    hard: [['(A ∪ B)′', ['ab']], ['A′ ∪ B′', ['Ab', 'aB', 'ab']], ['A′ ∩ B′', ['ab']]]
  };
  const make = (rnd, lvl) => {
    const ri = (lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1));
    const kinds = lvl === 'easy' ? ['count'] : lvl === 'medium' ? ['count', 'shade'] : ['list', 'subset', 'shade'];
    const kind = kinds[ri(0, kinds.length - 1)];
    let a = ri(1, 6), b = ri(1, 6), c = ri(1, 5), d = ri(1, 4);
    if (kind === 'subset' && rnd() < 0.5) a = 0; // A ⊂ B when no element is in A only
    const counts = { Ab: a, AB: c, aB: b, ab: d };
    // Counts already given in the question (n(A), n(B), n(A ∩ B)) are not asked again.
    const pool = kind === 'count' ? EXPR[lvl].filter(([n]) => !['A', 'B', 'A ∩ B'].includes(n)) : EXPR[lvl];
    const [name, regs] = pool[ri(0, pool.length - 1)];
    const T = a + b + c + d;
    // Element numbers 1..T, in order: A only, both, B only, neither. The drag pool and the list question use these.
    const elems = {}; let next = 1;
    REG.forEach(r => { elems[r] = Array.from({ length: counts[r] }, () => next++); });
    const base = { lvl, kind, counts, T, n: T, expr: name, regs, elems,
      givens: `n(ξ) = ${T}, n(A) = ${a + c}, n(A ∩ B) = ${c}.` };
    if (kind === 'count') {
      const ans = regs.reduce((s, r) => s + counts[r], 0);
      return { ...base, q: `Find n(${name}).`, answer: [ans], tol: 0.001,
        hint: `Add the regions that make up ${name}.`,
        steps: [`${name} is made of the regions ${regs.map(r => ({ Ab: 'A only', AB: 'both', aB: 'B only', ab: 'neither' })[r]).join(', ')}.`,
          `n(${name}) = ${regs.map(r => counts[r]).join(' + ')} = ${ans}.`] };
    }
    if (kind === 'shade') {
      return { ...base, q: `Shade ${name} on the diagram.`, answer: regs, tol: 0,
        hint: 'Click a region to shade it. Shade every region that is in the set.',
        steps: [`${name} is the regions: ${regs.map(r => ({ Ab: 'A only', AB: 'both', aB: 'B only', ab: 'neither' })[r]).join(', ')}.`] };
    }
    if (kind === 'list') {
      const got = [].concat(...regs.map(r => elems[r])).sort((x, y) => x - y);
      return { ...base, elems, q: `The universal set is ξ = {1, …, ${T}}. List the elements of ${name}.`, answer: got, tol: 0,
        hint: 'Find the regions first, then list the numbers in them.',
        steps: [`${name} is made of the regions: ${regs.map(r => ({ Ab: 'A only', AB: 'both', aB: 'B only', ab: 'neither' })[r]).join(', ')}.`,
          `So ${name} = {${got.join(', ')}}.`] };
    }
    // subset: is A a subset of B? yes only when there is nothing in A only
    const yes = counts.Ab === 0;
    return { ...base, q: 'Is A a subset of B? Type yes or no.', answer: [yes ? 'yes' : 'no'], tol: 0, subsetText: true,
      hint: 'A ⊂ B means every element of A is also in B. Look for regions in A but not in B.',
      steps: [yes ? 'A has nothing outside B, so every element of A is in B: A ⊂ B.' : `A has ${counts.Ab} element(s) outside B, so A is not a subset of B.`] };
  };
  // The region set a student typed, compared as sets (order does not matter).
  const sameRegions = (picked, regs) => picked.length === regs.length && regs.every(r => picked.includes(r));
  const check = (q, t) => {
    if (q.kind === 'shade') return false;
    if (q.subsetText) return String(t).trim().toLowerCase() === q.answer[0];
    if (q.kind === 'list') {
      const v = (String(t).match(/\d+/g) || []).map(Number).sort((x, y) => x - y);
      return v.length === q.answer.length && v.every((x, i) => x === q.answer[i]);
    }
    const v = (String(t).replace(/−/g, '-').match(/-?\d+/g) || []).map(Number);
    return v.length >= 1 && v[0] === q.answer[0];
  };
  TT.venn = { make, check, sameRegions, REG, SETS, EXPR, comp };

  // ---- Interface ----
  TT.tools.venn = {
    name: 'Venn diagrams and sets', subject: 'Maths', level: 'Sec 4',
    blurb: 'Build a Venn diagram by dragging numbers into the regions, shade sets such as A ∩ B′, and find counts and listed elements.',
    mount(el) {
      const W = 300, H = 230, CA = [110, 115], CB = [190, 115], R = 70, CELL = 10;
      // A region's sample point, where a dragged number is shown in the diagram.
      const SPOT = { Ab: [60, 115], AB: [150, 115], aB: [240, 115], ab: [32, 32] };
      let lvl = 'easy', q, wrong = 0, mode = 'drag', shaded = [], placed = {}, pool = [];
      const name = { Ab: 'A only', AB: 'both', aB: 'B only', ab: 'neither' };
      el.innerHTML = `<style>.vn-chip{min-height:40px;margin:2px}.vn-ok{color:var(--ok);font-weight:700}.vn-no{color:var(--bad);font-weight:700}
        .vn-pool{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0;min-height:44px}.vn-n{min-width:40px;min-height:40px;border-radius:12px;border:2px solid var(--line);background:var(--card);color:inherit;font:700 16px Nunito,sans-serif;touch-action:none;cursor:grab}
        .vn-svg{width:100%;max-width:440px;height:auto;display:block;color:inherit;touch-action:none;user-select:none}</style>
        <div role="group" aria-label="Level" id="vn-lvl"></div>
        <div role="group" aria-label="Mode" id="vn-mode" style="margin-top:6px"></div>
        <p class="note" id="vn-given" style="margin-top:8px"></p>
        <svg id="vn-svg" class="vn-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Venn diagram with two overlapping circles A and B inside the universal set"></svg>
        <p class="note" id="vn-help" style="margin-top:4px"></p>
        <div id="vn-pool" class="vn-pool" aria-label="Numbers to place"></div>
        <div id="vn-tools" style="display:flex;gap:8px;flex-wrap:wrap"></div>
        <h3 id="vn-q" style="margin-top:12px"></h3>
        <div id="vn-ans-wrap"><label for="vn-a" style="display:block;margin-top:8px">Your answer</label>
          <input id="vn-a" type="text" autocomplete="off" style="width:100%;max-width:360px;min-height:44px"></div>
        <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">
          <button id="vn-hint" type="button">Give me a hint</button>
          <button id="vn-chk" class="pri" type="button">Check</button>
          <button id="vn-show" type="button" hidden>Show steps</button>
          <button id="vn-new" type="button">Another one</button>
        </div>
        <p id="vn-hi" class="note" style="margin-top:8px"></p>
        <p id="vn-r" aria-live="polite" style="margin-top:10px"></p>
        <ol id="vn-steps" style="padding-left:1.4em" hidden></ol>`;
      const $ = id => el.querySelector('#' + id);
      const cellsIn = (x, y) => {
        const inA = Math.hypot(x - CA[0], y - CA[1]) < R, inB = Math.hypot(x - CB[0], y - CB[1]) < R;
        return inA && inB ? 'AB' : inA ? 'Ab' : inB ? 'aB' : 'ab';
      };
      const chips = () => {
        $('vn-lvl').innerHTML = ['easy', 'medium', 'hard'].map(l => `<button type="button" class="vn-chip" data-k="${l}" aria-pressed="${l === lvl}">${l[0].toUpperCase() + l.slice(1)}</button>`).join('');
        $('vn-lvl').querySelectorAll('button').forEach(b => b.onclick = () => { lvl = b.dataset.k; pick(); });
        $('vn-mode').innerHTML = [['drag', 'Drag numbers into the diagram'], ['shade', 'Shade regions']].map(([k, l]) => `<button type="button" class="vn-chip" data-k="${k}" aria-pressed="${k === mode}">${l}</button>`).join('');
        $('vn-mode').querySelectorAll('button').forEach(b => b.onclick = () => { mode = b.dataset.k; draw(); chips(); });
      };
      const pick = () => {
        q = TT.venn.make(Math.random, lvl); wrong = 0; shaded = [];
        // Numbers for the drag activity: each number belongs to one region.
        placed = {}; pool = [];
        TT.venn.REG.forEach(r => q.elems[r].forEach(n => pool.push({ n, r })));
        draw(); chips();
      };
      const diagram = () => {
        // Each region is its exact shape (masks and clips), so shading never spills past the circles.
        const full = `x="0" y="0" width="${W}" height="${H}"`;
        const defs = `<defs><mask id="vn-mA"><rect ${full} fill="#fff"/><circle cx="${CB[0]}" cy="${CB[1]}" r="${R}" fill="#000"/></mask>`
          + `<mask id="vn-mB"><rect ${full} fill="#fff"/><circle cx="${CA[0]}" cy="${CA[1]}" r="${R}" fill="#000"/></mask>`
          + `<mask id="vn-mU"><rect ${full} fill="#fff"/><circle cx="${CA[0]}" cy="${CA[1]}" r="${R}" fill="#000"/><circle cx="${CB[0]}" cy="${CB[1]}" r="${R}" fill="#000"/></mask>`
          + `<clipPath id="vn-cB"><circle cx="${CB[0]}" cy="${CB[1]}" r="${R}"/></clipPath></defs>`;
        const st = r => shaded.includes(r) ? 'fill:var(--ok);fill-opacity:.35' : (mode === 'shade' ? 'fill:transparent;cursor:pointer' : 'fill:transparent');
        let g = defs + `<rect x="6" y="6" width="${W - 12}" height="${H - 12}" rx="6" style="fill:none;stroke:currentColor;stroke-width:2"/>`
          + `<text x="16" y="24" style="fill:currentColor;font-size:14px;font-weight:700">ξ</text>`
          + `<g data-r="Ab"><circle cx="${CA[0]}" cy="${CA[1]}" r="${R}" style="${st('Ab')}" mask="url(#vn-mA)"/></g>`
          + `<g data-r="aB"><circle cx="${CB[0]}" cy="${CB[1]}" r="${R}" style="${st('aB')}" mask="url(#vn-mB)"/></g>`
          + `<g data-r="AB"><g clip-path="url(#vn-cB)"><circle cx="${CA[0]}" cy="${CA[1]}" r="${R}" style="${st('AB')}"/></g></g>`
          + `<g data-r="ab"><rect x="6" y="6" width="${W - 12}" height="${H - 12}" style="${st('ab')}" mask="url(#vn-mU)"/></g>`
          + `<circle cx="${CA[0]}" cy="${CA[1]}" r="${R}" style="fill:none;stroke:var(--ok);stroke-width:2.5"/>`
          + `<circle cx="${CB[0]}" cy="${CB[1]}" r="${R}" style="fill:none;stroke:var(--bad);stroke-width:2.5"/>`
          + `<text x="${CA[0] - R - 2}" y="${CA[1] - R - 4}" style="fill:currentColor;font-size:16px;font-weight:700">A</text>`
          + `<text x="${CB[0] + R - 4}" y="${CB[1] - R - 4}" style="fill:currentColor;font-size:16px;font-weight:700">B</text>`;
        // Dragged numbers already placed.
        Object.entries(placed).forEach(([n, r]) => {
          const k = Object.keys(placed).filter(m => placed[m] === r).indexOf(n);
          const [sx, sy] = SPOT[r];
          g += `<text x="${sx + (k % 3) * 22 - 22}" y="${sy + Math.floor(k / 3) * 22}" style="fill:currentColor;font-size:14px;font-weight:700;text-anchor:middle">${n}</text>`;
        });
        return g + '';
      };
      const draw = () => {
        $('vn-q').textContent = q.q;
        $('vn-given').textContent = `Given: ${q.givens}`;
        $('vn-svg').innerHTML = diagram();
        $('vn-help').textContent = mode === 'drag'
          ? 'Drag each number into the region it belongs to: inside A and B (both), A only, B only, or outside both (neither).'
          : (q.kind === 'shade' ? `Shade ${q.expr}: click a region to shade it. Click again to unshade.` : 'Click a region to shade it. Shading is for the question below.');
        $('vn-pool').innerHTML = mode === 'shade' ? '' : pool.filter(p => !(p.n in placed)).map(p => `<button type="button" class="vn-n" data-n="${p.n}" aria-label="number ${p.n}">${p.n}</button>`).join('');
        const tools = $('vn-tools');
        tools.innerHTML = mode === 'drag'
          ? `<button id="vn-resetp" type="button">Clear placed numbers</button><button id="vn-checkp" type="button">Check placement</button>`
          : `<button type="button" class="vn-rg" data-r="Ab">A only</button><button type="button" class="vn-rg" data-r="AB">A and B</button><button type="button" class="vn-rg" data-r="aB">B only</button><button type="button" class="vn-rg" data-r="ab">Neither</button><button id="vn-clears" type="button">Clear shading</button>`;
        const ansOn = q.kind !== 'shade';
        $('vn-ans-wrap').hidden = !ansOn;
        $('vn-a').value = ''; $('vn-r').textContent = ''; $('vn-r').className = ''; $('vn-hi').textContent = ''; $('vn-hint').disabled = false;
        $('vn-show').hidden = true; $('vn-steps').hidden = true;
        $('vn-steps').innerHTML = q.steps.map(s => `<li>${s}</li>`).join('');
        if (q.kind === 'subset') $('vn-q').textContent = q.q;
        wire();
      };
      const wire = () => {
        // Drag: pointer drag of a number from the pool onto the diagram.
        $('vn-pool').querySelectorAll('.vn-n').forEach(btn => {
          btn.onpointerdown = e => {
            if (mode !== 'drag') return;
            e.preventDefault();
            const n = +btn.dataset.n, ghost = btn.cloneNode(true);
            ghost.style.cssText = 'position:fixed;pointer-events:none;z-index:9;opacity:.9';
            document.body.appendChild(ghost);
            const move = ev => { ghost.style.left = (ev.clientX - 20) + 'px'; ghost.style.top = (ev.clientY - 20) + 'px'; };
            const up = ev => {
              document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', up); ghost.remove();
              const svg = $('vn-svg'), box = svg.getBoundingClientRect();
              const x = (ev.clientX - box.left) * W / box.width, y = (ev.clientY - box.top) * H / box.height;
              if (x >= 6 && x <= W - 6 && y >= 6 && y <= H - 6) { placed[n] = cellsIn(x, y); draw(); }
            };
            document.addEventListener('pointermove', move); document.addEventListener('pointerup', up);
            move({ clientX: e.clientX, clientY: e.clientY });
          };
        });
        const rp = $('vn-resetp'); if (rp) rp.onclick = () => { placed = {}; draw(); };
        const cp = $('vn-checkp');
        if (cp) cp.onclick = () => {
          const total = pool.length, right = pool.filter(p => placed[p.n] === p.r).length;
          const left = total - Object.keys(placed).length;
          const bad = Object.keys(placed).filter(n => placed[n] !== pool.find(p => p.n === +n).r);
          $('vn-r').className = bad.length ? 'vn-no' : 'vn-ok';
          $('vn-r').textContent = left ? `${right} of ${total} in the right region so far. ${left} still to place.` : bad.length ? `${bad.length} number(s) are in the wrong region: ${bad.join(', ')}. Move them and check again.` : 'Every number is in the right region.';
        };
        const toggle = r => { shaded = shaded.includes(r) ? shaded.filter(s => s !== r) : [...shaded, r]; draw(); };
        const cs = $('vn-clears'); if (cs) cs.onclick = () => { shaded = []; draw(); };
        $('vn-tools').querySelectorAll('.vn-rg').forEach(b => b.onclick = () => { toggle(b.dataset.r); $('vn-tools').querySelector(`.vn-rg[data-r="${b.dataset.r}"]`)?.focus(); }); // redraw would drop focus, so put it back
        $('vn-svg').onclick = e => {
          if (mode !== 'shade') return;
          // The region is worked out from the click position: inside A and B, A only, B only, or neither.
          const box = $('vn-svg').getBoundingClientRect();
          const x = (e.clientX - box.left) * W / box.width, y = (e.clientY - box.top) * H / box.height;
          if (x < 6 || x > W - 6 || y < 6 || y > H - 6) return;
          const inA = Math.hypot(x - CA[0], y - CA[1]) <= R, inB = Math.hypot(x - CB[0], y - CB[1]) <= R;
          toggle(inA && inB ? 'AB' : inA ? 'Ab' : inB ? 'aB' : 'ab');
        };
      };
      $('vn-hint').onclick = () => { $('vn-hi').textContent = q.hint; $('vn-hint').disabled = true; };
      $('vn-chk').onclick = () => {
        if (q.kind === 'shade') {
          if (mode !== 'shade') { $('vn-r').className = 'vn-no'; $('vn-r').textContent = 'Switch to Shade regions to shade this question.'; return; }
          if (TT.venn.sameRegions(shaded, q.regs)) { $('vn-r').className = 'vn-ok'; $('vn-r').textContent = 'Correct! The shaded region is right.'; $('vn-steps').hidden = false; return; }
          wrong++; $('vn-r').className = 'vn-no'; $('vn-r').textContent = 'Not yet. Check each region against the set, then try again.';
          if (wrong >= 2) $('vn-show').hidden = false;
          return;
        }
        if (!$('vn-a').value.trim()) { $('vn-r').className = 'vn-no'; $('vn-r').textContent = 'Type an answer first.'; return; }
        if (TT.venn.check(q, $('vn-a').value)) { $('vn-r').className = 'vn-ok'; $('vn-r').textContent = 'Correct! The working is below.'; $('vn-steps').hidden = false; return; }
        wrong++; $('vn-r').className = 'vn-no'; $('vn-r').textContent = 'Not yet. Check which regions the set includes, then try again.';
        if (wrong >= 2) $('vn-show').hidden = false;
      };
      $('vn-show').onclick = () => {
        $('vn-steps').hidden = false; $('vn-r').className = 'vn-ok';
        $('vn-r').textContent = q.kind === 'shade' ? `Shade: ${q.regs.map(r => name[r]).join(', ')}.` : `The answer is ${q.answer.join(', ')}.`;
      };
      $('vn-new').onclick = pick;
      pick();
    }
  };
})(globalThis.TT = globalThis.TT || {});
