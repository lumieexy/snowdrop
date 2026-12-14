(TT => {
  // Pure logic: times-table facts and patterns.
  TT.tt = {
    multiples: (n, upto = 12) => Array.from({ length: upto }, (_, i) => n * (i + 1)),
    // Which cells a pattern lights up. a, b are 1–12; n is the chosen table; sel is the chosen answer.
    pattern(name, a, b, n, sel) {
      const p = a * b;
      if (name === 'mult') return p % n === 0;
      if (name === 'square') return a === b;
      if (name === 'even') return p % 2 === 0;
      if (name === 'same') return p === sel;
      return false;
    },
    // Every way to make p inside the 12 × 12 grid, e.g. 24 → 2×12, 3×8, 4×6, 6×4, 8×3, 12×2.
    waysToMake: p => { const w = []; for (let a = 1; a <= 12; a++) if (p % a === 0 && p / a <= 12) w.push([a, p / a]); return w; },
    // lv 1 Easy, 2 Medium (today's question), 3 Hard. q.text is what to show; a and b light up the grid when both are 1–12.
    question(table, lv = 2) {
      const r = TT.rint;
      if (lv === 1) { const a = table || TT.pick([2, 5, 10]), b = r(1, 10); return { a, b, ans: a * b, text: `${a} × ${b} = ?`, key: String(a * b) }; }
      if (lv === 3) { const k = r(0, 3), a = table || r(3, 12); return { ...[TT.tt.miss, TT.tt.div, TT.tt.big, TT.tt.split][k](a, k === 2 ? r(13, 25) : r(2, 12), r(2, 6)), kind: k }; }
      const a = table || TT.rint(2, 12), b = TT.rint(1, 12), q = Math.random() < .5 ? { a, b, ans: a * b } : { a: b, b: a, ans: a * b };
      return { ...q, text: `${q.a} × ${q.b} = ?`, key: String(q.ans) };
    },
    // Hard kinds from explicit numbers.
    miss: (a, b) => ({ a, b, ans: b, text: `${a} × ? = ${a * b}`, key: String(b), why: `${a * b} ÷ ${a} = ${b}` }),
    div: (a, b) => ({ a, b, ans: b, text: `${a * b} ÷ ${a} = ?`, key: String(b), why: `${a} × ${b} = ${a * b}` }),
    big: (a, b) => ({ a, b, ans: a * b, text: `${b} × ${a} = ?`, key: String(a * b), why: `${a} × ${b - b % 10} = ${a * (b - b % 10)} and ${a} × ${b % 10} = ${a * (b % 10)}, total ${a * b}` }),
    split: (a, b, c) => { b = Math.min(b, 12 - c) || 1; return { a, b: b + c, ans: a * (b + c), text: `${a} × ${b} + ${a} × ${c} = ?`, key: String(a * (b + c)), why: `That is ${b + c} groups of ${a}: ${a} × ${b + c} = ${a * (b + c)}` }; },
    check: (q, raw) => String(raw).trim() !== '' && +raw === q.ans
  };
  // Printable worksheet: mixed tables (table 0), the same questions as the race.
  TT.qmakers.timestables = { make(lv) { const q = TT.tt.question(0, lv); return { q: q.text, a: q.key + (q.why ? ` — ${q.why}` : '') }; } };
  const PAT = { mult: 'Multiples of the table', square: 'Square numbers', even: 'Even answers', same: 'Same answer as the chosen cell' };

  TT.tools.timestables = {
    name: 'Times tables', subject: 'Maths', level: 'P2–P4', blurb: 'Explore the 12 × 12 grid, spot patterns, then race the clock.',
    mount(el) {
      let sel = [7, 8], n = 7, pat = 'mult', run = null;
      el.innerHTML = `
      <style>
        .tt-grid{display:grid;grid-template-columns:repeat(13,minmax(30px,1fr));gap:2px;font-weight:800;user-select:none;min-width:420px}
        .tt-grid div{aspect-ratio:1;display:grid;place-items:center;border-radius:6px;background:var(--soft);cursor:pointer;font-size:clamp(11px,1.6vw,16px)}
        .tt-grid .h{background:var(--ink);color:var(--bg)}
        .tt-grid .ln{background:color-mix(in srgb,var(--sun) 45%,var(--soft))}
        .tt-grid .pt{outline:3px solid var(--blue);outline-offset:-3px}
        .tt-grid .on{background:var(--sun);color:#14161f;transform:scale(1.12)}
        .tt-q{font:600 clamp(34px,6vw,56px) Fredoka,sans-serif}
      </style>
      <div class="split">
        <div class="scroll"><div class="tt-grid" id="tt-g" role="grid" aria-label="Times table grid. Tap a cell."></div></div>
        <div class="panel">
          <div class="big" id="tt-d"></div>
          <p class="words" id="tt-w"></p>
          <ul class="facts" id="tt-f"></ul>
          <b>Highlight a pattern</b>
          <div class="seg" id="tt-p">${Object.entries(PAT).map(([k, v]) => `<button data-p="${k}">${v}</button>`).join('')}</div>
          <div class="stepper"><span>Table (n)</span><button id="tt-nm" aria-label="Smaller table">−</button><b id="tt-n"></b><button id="tt-np" aria-label="Bigger table">+</button></div>
          <p class="note" id="tt-pn"></p>
          <div class="card">
            <b>Challenge: 60-second race</b>
            <label for="tt-t">Which table?</label>
            <select id="tt-t"><option value="0">Mixed (2–12)</option>${TT.tt.multiples(1).map(i => `<option value="${i}">${i} times table</option>`).join('')}</select>
            <div class="row"><button class="pri" id="tt-go">Start</button>${TT.levelSel('tt')}<span class="big" id="tt-clk">60</span><span>Score: <b id="tt-sc">0</b></span></div>
            <div class="tt-q" id="tt-qq" aria-live="polite">–</div>
            <div class="row"><label for="tt-a" style="margin:0">Answer</label><input id="tt-a" type="number" inputmode="numeric" disabled><button id="tt-ok" disabled>Enter</button></div>
            <p id="tt-r" aria-live="polite"></p>
          </div>
        </div>
      </div>`;
      const $ = id => el.querySelector('#' + id), g = $('tt-g');
      let h = '<div class="h">×</div>';
      for (let b = 1; b <= 12; b++) h += `<div class="h" data-a="0" data-b="${b}">${b}</div>`;
      for (let a = 1; a <= 12; a++) { h += `<div class="h" data-a="${a}" data-b="0">${a}</div>`; for (let b = 1; b <= 12; b++) h += `<div data-a="${a}" data-b="${b}">${a * b}</div>`; }
      g.innerHTML = h;
      const draw = () => {
        const [a, b] = sel, p = a * b;
        g.querySelectorAll('div[data-a]').forEach(c => {
          const x = +c.dataset.a, y = +c.dataset.b, cell = x && y;
          c.classList.toggle('on', x === a && y === b);
          c.classList.toggle('ln', !(x === a && y === b) && ((x === a && y <= b) || (y === b && x <= a)));
          c.classList.toggle('pt', !!cell && TT.tt.pattern(pat, x, y, n, p));
        });
        $('tt-d').textContent = `${a} × ${b} = ${p}`;
        $('tt-w').textContent = `${a} groups of ${b} make ${p}.`;
        const ways = TT.tt.waysToMake(p).map(w => w.join(' × ')).join(', ');
        $('tt-f').innerHTML = [
          a !== b ? `Turn-around fact: ${b} × ${a} = ${p} as well, so you only need to learn half the grid.` : `${a} × ${a} is a square number: ${a} rows of ${a} make a square.`,
          `Division facts: ${p} ÷ ${a} = ${b}${a !== b ? ` and ${p} ÷ ${b} = ${a}` : ''}.`,
          `Count on in ${b}s: ${TT.tt.multiples(b, a).join(', ')}.`,
          `Ways to make ${p} on the grid: ${ways}.`
        ].map(s => `<li>${s}</li>`).join('');
        $('tt-n').textContent = n;
        el.querySelectorAll('#tt-p button').forEach(x => x.setAttribute('aria-pressed', x.dataset.p === pat));
        $('tt-pn').textContent = {
          mult: `Each outlined cell is a multiple of ${n}: ${n} goes into it exactly. Row ${n} and column ${n} are all outlined, and other cells join them when their answer is also in the ${n} times table.`,
          square: 'Square numbers sit on the diagonal from top-left to bottom-right. The grid is a mirror image across this line.',
          even: 'An answer is odd only when both numbers are odd. Odd × odd = odd; anything × even = even.',
          same: `These cells all give ${p}: ${ways}. Spotting them helps with factors.`
        }[pat];
      };
      g.addEventListener('click', e => {
        const c = e.target.closest('div[data-a]'); if (!c) return;
        const a = +c.dataset.a, b = +c.dataset.b;
        sel = [a || sel[0], b || sel[1]]; if (!a) n = b; if (!b) n = a; draw();
      });
      el.querySelectorAll('#tt-p button').forEach(x => x.onclick = () => { pat = x.dataset.p; draw(); });
      $('tt-nm').onclick = () => { n = Math.max(1, n - 1); draw(); };
      $('tt-np').onclick = () => { n = Math.min(12, n + 1); draw(); };

      // Timed practice: one interval, stopped at 0 or when the tool leaves the page.
      let q = null, score = 0, tries = 0;
      const ask = () => { q = TT.tt.question(+$('tt-t').value, TT.level('tt')); $('tt-qq').textContent = q.text; $('tt-a').value = ''; $('tt-a').focus(); };
      const stop = () => {
        clearInterval(run); run = null; $('tt-a').disabled = $('tt-ok').disabled = true; $('tt-go').disabled = false;
        $('tt-qq').textContent = 'Time!';
        $('tt-r').textContent = `You got ${score} right out of ${tries}. ${score >= 20 ? 'Super fast!' : 'Practise the ones you missed, then try again.'}`; $('tt-r').className = 'ok';
      };
      $('tt-go').onclick = () => {
        score = tries = 0; let left = 60; $('tt-sc').textContent = 0; $('tt-clk').textContent = left; $('tt-r').textContent = '';
        $('tt-a').disabled = $('tt-ok').disabled = false; $('tt-go').disabled = true; ask();
        run = setInterval(() => { if (!el.isConnected) return clearInterval(run); $('tt-clk').textContent = --left; if (left <= 0) stop(); }, 1000);
      };
      const answer = () => {
        if (!q || !run || $('tt-a').value === '') return;
        tries++; const ok = TT.tt.check(q, $('tt-a').value); if (ok) score++;
        $('tt-sc').textContent = score;
        $('tt-r').textContent = ok ? 'Correct!' : q.why ? `${q.text.replace('?', q.ans)} (${q.why})` : `${q.a} × ${q.b} = ${q.ans}`; $('tt-r').className = ok ? 'ok' : 'bad';
        if (q.a <= 12 && q.b <= 12) sel = [q.a, q.b]; draw(); ask();
      };
      $('tt-ok').onclick = answer;
      $('tt-a').onkeydown = e => { if (e.key === 'Enter') answer(); };
      draw();
    }
  };
})(globalThis.TT = globalThis.TT || {});
