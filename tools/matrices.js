(TT => {
  // ---- Pure logic (tested in checks/matrices.js) ----
  // A matrix is a grid of rows × columns. Sum and difference need the same order. A (m × n) times B (n × p) needs
  // n equal to the rows of B, and gives an m × p matrix; entry (i, j) is row i of A times column j of B.
  // Determinants and inverses are not part of this tool.
  const shape = M => [M.length, M[0].length];
  const scal = (k, M) => M.map(r => r.map(v => k * v));
  const add = (A, B, sg = 1) => A.map((r, i) => r.map((v, j) => v + sg * B[i][j]));
  const mul = (A, B) => {
    const [, n] = shape(A), [n2, p] = shape(B);
    if (n !== n2) return null;
    return A.map((r, i) => Array.from({ length: p }, (_, j) => r.reduce((s, v, k) => s + v * B[k][j], 0)));
  };
  const same = (A, B) => A && B && shape(A).join() === shape(B).join() && A.every((r, i) => r.every((v, j) => v === B[i][j]));
  // Typed answers: rows separated by ';' (or new rows), entries by commas or spaces.
  const parse = s => String(s).replace(/−/g, '-').split(/[;\n]/).map(r => (r.match(/-?\d+(\.\d+)?/g) || []).map(Number)).filter(r => r.length);
  const rnd2 = (rnd, lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1));
  const rMat = (rnd, m, n) => Array.from({ length: m }, () => Array.from({ length: n }, () => rnd2(rnd, -4, 9)));
  const NAMES = ['Ali', 'Ben', 'Chloe', 'Devi'], ITEMS = ['pens', 'books', 'erasers'];
  const make = (rnd, lvl) => {
    if (lvl === 'easy') {
      if (rnd() < 0.5) {
        const m = rMat(rnd, 2, 2), k = rnd2(rnd, 2, 4);
        return { lvl, kind: 'scalar', A: m, k, answer: scal(k, m), q: `Work out ${k} × M, where M is shown below. Fill in the grid.`,
          hint: `Multiply every entry of M by ${k}.`, steps: [`Multiply each entry by ${k}.`, `${k} × M = ${TT.matrices.show(scal(k, m))}.`] };
      }
      const r = rnd2(rnd, 0, 1), c = rnd2(rnd, 0, ITEMS.length - 1), tab = Array.from({ length: 2 }, () => Array.from({ length: 3 }, () => rnd2(rnd, 1, 9)));
      return { lvl, kind: 'interpret', tab, row: r, col: c, answer: [tab[r][c]], tol: 0,
        q: `The matrix shows how many ${ITEMS[0]}, ${ITEMS[1]} and ${ITEMS[2]} each child has. Row 1 is ${NAMES[0]}, row 2 is ${NAMES[1]}. How many ${ITEMS[c]} does ${NAMES[r]} have?`,
        hint: `Find the row for ${NAMES[r]}, then the column for ${ITEMS[c]}.`,
        steps: [`${NAMES[r]} is row ${r + 1}. ${ITEMS[c]} is column ${c + 1}.`, `The entry in row ${r + 1}, column ${c + 1} is ${tab[r][c]}.`] };
    }
    if (lvl === 'medium') {
      const m = rnd2(rnd, 2, 3), n = rnd2(rnd, 2, 3), A = rMat(rnd, m, n), B = rMat(rnd, m, n), sg = rnd() < 0.5 ? 1 : -1;
      const ans = add(A, B, sg);
      return { lvl, kind: 'add', A, B, sg, answer: ans, q: `Work out A ${sg > 0 ? '+' : '−'} B, where A and B are shown below.`,
        hint: 'Add (or subtract) the entries in the same position.', steps: [`Entries in the same position are combined: entry (1, 1) is ${A[0][0]} ${sg > 0 ? '+' : '−'} ${B[0][0]} = ${ans[0][0]}.`, `Result: ${TT.matrices.show(ans)}.`] };
    }
    // hard: product of matrices of any order; sometimes not possible
    const dims = [[2, 2], [2, 3], [3, 2]];
    const [m, n] = dims[rnd2(rnd, 0, 2)], [n2, p] = rnd() < 0.7 ? [n, dims[rnd2(rnd, 0, 2)][1]] : dims[rnd2(rnd, 0, 2)];
    const A = rMat(rnd, m, n), B = rMat(rnd, n2, p), ans = mul(A, B);
    if (!ans) return { lvl, kind: 'nomul', A, B, answer: ['no'], tol: 0, q: `A is ${m} × ${n} and B is ${n2} × ${p}. Can AB be found? Type yes or no.`,
      hint: 'AB needs the number of columns of A to equal the number of rows of B.', steps: [`A has ${n} columns and B has ${n2} rows. ${n} ≠ ${n2}, so AB cannot be found.`] };
    return { lvl, kind: 'mult', A, B, answer: ans, q: `Work out AB, where A and B are shown below. Fill in the grid. Click a cell to see its row and column.`,
      hint: 'Entry (i, j) of AB is row i of A times column j of B, added up.',
      steps: [`Entry (1, 1) is row 1 of A times column 1 of B: ${A[0].map((v, k) => `${v} × ${B[k][0]}`).join(' + ')} = ${ans[0][0]}.`, `The full product is ${TT.matrices.show(ans)}.`] };
  };
  const check = (q, typed) => {
    if (q.kind === 'nomul') return String(typed).trim().toLowerCase() === 'no';
    if (!q.answer || !Array.isArray(q.answer[0])) return Number(String(typed).trim()) === q.answer[0];
    const T = parse(typed);
    return same(T, q.answer);
  };
  // A matrix as a grid string for the question text, e.g. "[1 2; 3 4]". The layout is shown by TT.matrices.grid.
  const show = M => M.map(r => r.join(' ')).join(' / ');
  TT.matrices = { make, check, add, scal, mul, parse, same, show, shape };

  // ---- Interface ----
  TT.tools.matrices = {
    name: 'Matrices', subject: 'Maths', level: 'Sec 4',
    blurb: 'Read data from a matrix, multiply by a scalar, add and subtract, and multiply matrices of any order. Click a cell of a product to see its row and column.',
    mount(el) {
      let lvl = 'easy', q, wrong = 0, hi = null;
      el.innerHTML = `<style>.mx-scroll{max-width:100%;overflow-x:auto;padding-bottom:4px}.mx-row{display:flex;align-items:center;flex-wrap:nowrap;gap:6px;overflow-x:auto;padding-bottom:4px}.mx-chip{min-height:40px;margin:2px}.mx-ok{color:var(--ok);font-weight:700}.mx-no{color:var(--bad);font-weight:700}
        .mx{width:max-content !important;display:inline-table !important;border-left:3px solid currentColor;border-right:3px solid currentColor;border-radius:6px;padding:4px 8px;display:inline-table;margin:4px 6px;vertical-align:middle;border-collapse:separate;border-spacing:0}
        .mx td{padding:4px 10px;text-align:center;min-width:36px;font-variant-numeric:tabular-nums;border:0 !important;background:transparent}
        .mx td.rh{background:var(--ok);color:#fff;border-radius:4px}.mx td.ch{background:var(--ok);color:#fff;border-radius:4px}
        .mx-in{width:64px!important;min-height:40px;text-align:center;margin:2px;font:600 16px Nunito,sans-serif}
        .mx-grid{width:max-content;display:inline-grid;gap:4px;border-left:3px solid currentColor;border-right:3px solid currentColor;padding:4px 8px;border-radius:6px}</style>
        <div role="group" aria-label="Level" id="mx-lvl"></div>
        <section style="margin-top:10px;padding:10px;border-radius:14px;border:1px solid var(--line);background:var(--card)">
          <p><strong>Explore:</strong> a matrix is a grid. Each entry has a row and a column. Click a cell of the example product to see the row and column that make it.</p>
          <div id="mx-demo" aria-live="polite"></div>
        </section>
        <h3 id="mx-q" style="margin-top:12px"></h3>
        <div id="mx-mats"></div>
        <div id="mx-ans" style="margin-top:8px"></div>
        <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">
          <button id="mx-hint" type="button">Give me a hint</button>
          <button id="mx-chk" class="pri" type="button">Check</button>
          <button id="mx-show" type="button" hidden>Show steps</button>
          <button id="mx-new" type="button">Another one</button>
        </div>
        <p id="mx-hi" class="note" style="margin-top:8px"></p>
        <p id="mx-r" aria-live="polite" style="margin-top:10px"></p>
        <div id="mx-ag"></div>
        <ol id="mx-steps" style="padding-left:1.4em" hidden></ol>`;
      const $ = id => el.querySelector('#' + id);
      const grid = (M, rowHi = -1, colHi = -1) => `<table class="mx">${M.map((r, i) => `<tr>${r.map((v, j) => `<td class="${i === rowHi ? 'rh' : ''}${j === colHi ? ' ch' : ''}">${v}</td>`).join('')}</tr>`).join('')}</table>`;
      const chips = () => {
        $('mx-lvl').innerHTML = ['easy', 'medium', 'hard'].map(l => `<button type="button" class="mx-chip" data-k="${l}" aria-pressed="${l === lvl}">${l[0].toUpperCase() + l.slice(1)}</button>`).join('');
        $('mx-lvl').querySelectorAll('button').forEach(b => b.onclick = () => { lvl = b.dataset.k; pick(); });
      };
      const pick = () => { q = TT.matrices.make(Math.random, lvl); wrong = 0; hi = null; draw(); chips(); };
      const demo = () => {
        // Explore: a fixed product, shown with the row and column of the clicked cell.
        const A = [[1, 2], [3, 4]], B = [[2, 0], [1, 5]];
        const P = TT.matrices.mul(A, B);
        const cell = hi ? `<p>Cell (${hi[0] + 1}, ${hi[1] + 1}): row ${hi[0] + 1} of A is [${A[hi[0]].join(', ')}] and column ${hi[1] + 1} of B is [${B.map(r => r[hi[1]]).join(', ')}]. Working: ${A[hi[0]].map((v, k) => `${v} × ${B[k][hi[1]]}`).join(' + ')} = ${P[hi[0]][hi[1]]}.</p>` : '<p>Click a cell of the product below.</p>';
        $('mx-demo').innerHTML = `<div class="mx-row">${grid(A, hi ? hi[0] : -1)}<span>×</span>${grid(B, -1, hi ? hi[1] : -1)}<span>=</span>`
          + `<table class="mx" id="mx-pt">${P.map((r, i) => `<tr>${r.map((v, j) => `<td data-i="${i}" data-j="${j}" style="cursor:pointer">${v}</td>`).join('')}</tr>`).join('')}</table></div>${cell}`;
        $('mx-demo').querySelectorAll('#mx-pt td').forEach(td => td.onclick = () => { hi = [+td.dataset.i, +td.dataset.j]; demo(); });
      };
      const draw = () => {
        $('mx-q').textContent = q.q;
        const mats = $('mx-mats'); mats.innerHTML = '';
        if (q.kind === 'interpret') mats.innerHTML = `<div class="mx-scroll"><table class="mx">${q.tab.map((r, i) => `<tr><th style="padding:4px 8px">${NAMES[i]}</th>${r.map(v => `<td>${v}</td>`).join('')}</tr>`).join('')}</table></div>`
          + `<p class="note">Columns: ${ITEMS.join(', ')}.</p>`;
        else if (q.kind === 'add') mats.innerHTML = `<div class="mx-row">${grid(q.A)}<span>${q.sg > 0 ? '+' : '−'}</span>${grid(q.B)}</div>`;
        else if (q.kind === 'scalar') mats.innerHTML = `<div class="mx-scroll">${grid(q.A)}</div>`;
        else if (q.kind === 'mult') mats.innerHTML = `<div class="mx-row">${grid(q.A)}<span>×</span>${grid(q.B)}</div>`;
        else if (q.kind === 'nomul') mats.innerHTML = `<div class="mx-row">${grid(q.A)}<span>×</span>${grid(q.B)}</div>`;
        // answer area: a grid of boxes for a matrix, one box for a number or yes/no
        const ans = $('mx-ans');
        if (Array.isArray(q.answer[0])) {
          const R = q.answer.length, C = q.answer[0].length;
          ans.innerHTML = `<div class="mx-scroll"><div class="mx-grid" style="grid-template-columns:repeat(${C},auto)">${Array.from({ length: R * C }, (_, k) => `<input class="mx-in" data-k="${k}" aria-label="row ${Math.floor(k / C) + 1}, column ${k % C + 1}" inputmode="numeric" autocomplete="off">`).join('')}</div></div>`;
          ans.querySelectorAll('input').forEach(inp => inp.onfocus = () => {
            if (q.kind !== 'mult') return;
            const k = +inp.dataset.k, i = Math.floor(k / C), j = k % C;
            mats.innerHTML = `<div class="mx-row">${grid(q.A, i)}<span>×</span>${grid(q.B, -1, j)}</div>`;
            $('mx-r').className = ''; $('mx-r').textContent = `Entry (${i + 1}, ${j + 1}): row ${i + 1} of A times column ${j + 1} of B: ${q.A[i].map((v, t) => `${v} × ${q.B[t][j]}`).join(' + ')}.`;
          });
        } else {
          ans.innerHTML = `<label for="mx-a" style="display:block">Your answer</label><input id="mx-a" type="text" autocomplete="off" style="width:100%;max-width:360px;min-height:44px">`;
        }
        $('mx-hi').textContent = ''; $('mx-hint').disabled = false; $('mx-show').hidden = true; $('mx-steps').hidden = true; $('mx-ag').innerHTML = ''; $('mx-r').textContent = ''; $('mx-r').className = '';
        $('mx-steps').innerHTML = q.steps.map(s => `<li>${s}</li>`).join('');
        demo();
      };
      const typed = () => {
        const inputs = [...$('mx-ans').querySelectorAll('.mx-in')];
        if (inputs.length) {
          const C = q.answer[0].length, R = q.answer.length;
          const rows = Array.from({ length: R }, (_, i) => inputs.slice(i * C, i * C + C).map(x => x.value.trim() || 'x').join(', '));
          return rows.join('; ');
        }
        return $('mx-a') ? $('mx-a').value : '';
      };
      $('mx-hint').onclick = () => { $('mx-hi').textContent = q.hint; $('mx-hint').disabled = true; };
      $('mx-chk').onclick = () => {
        const t = typed();
        if (!t.trim() || /\bx\b/.test(t)) { $('mx-r').className = 'mx-no'; $('mx-r').textContent = 'Fill in every box first.'; return; }
        if (TT.matrices.check(q, t)) { $('mx-r').className = 'mx-ok'; $('mx-r').textContent = 'Correct! The working is below.'; $('mx-steps').hidden = false; return; }
        wrong++; $('mx-r').className = 'mx-no'; $('mx-r').textContent = 'Not yet. Check each position against its row and column, then try again.';
        if (wrong >= 2) $('mx-show').hidden = false;
      };
      $('mx-show').onclick = () => { $('mx-steps').hidden = false; $('mx-r').className = 'mx-ok'; $('mx-r').textContent = Array.isArray(q.answer[0]) ? 'The answer is shown below.' : `The answer is ${q.answer.join(', ')}.`; $('mx-ag').innerHTML = Array.isArray(q.answer[0]) ? grid(q.answer) : ''; };
      $('mx-new').onclick = pick;
      pick();
    }
  };
})(globalThis.TT = globalThis.TT || {});
