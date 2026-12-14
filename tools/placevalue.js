(TT => {
  // Places, biggest first. Value is kept in hundredths (integers) so 0.1 + 0.2 stays exact.
  const P = [
    { n: 'Thousands', s: 'thousand', v: 100000, c: '#2f54eb' }, { n: 'Hundreds', s: 'hundred', v: 10000, c: '#0a8754' },
    { n: 'Tens', s: 'ten', v: 1000, c: '#e4002b' }, { n: 'Ones', s: 'one', v: 100, c: '#ffcc29' },
    { n: 'Tenths', s: 'tenth', v: 10, c: '#9b59b6' }, { n: 'Hundredths', s: 'hundredth', v: 1, c: '#e67e22' }];
  const ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
  const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  const w99 = n => n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : '');
  const w999 = n => n < 100 ? w99(n) : ONES[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' and ' + w99(n % 100) : '');
  // Whole numbers below a million, British/Singapore style: 3405 → "three thousand, four hundred and five".
  const words = n => {
    if (n < 1000) return w999(n);
    const t = Math.floor(n / 1000), r = n % 1000;
    return w999(t) + ' thousand' + (r ? (r < 100 ? ' and ' : ', ') + w999(r) : '');
  };
  const fmtH = h => { const i = Math.floor(h / 100), d = h % 100; return i.toLocaleString('en-SG') + (d ? '.' + String(d).padStart(2, '0').replace(/0$/, '') : ''); };
  TT.pv = {
    places: P,
    value: c => c.reduce((a, k, i) => a + k * P[i].v, 0),
    // 10 of a place → 1 of the place to its left.
    regroup(c, i) { c = c.slice(); if (i > 0 && c[i] >= 10) { c[i] -= 10; c[i - 1]++; } return c; },
    // 1 of a place → 10 of the place to its right.
    breakApart(c, i) { c = c.slice(); if (i < P.length - 1 && c[i] > 0) { c[i]--; c[i + 1] += 10; } return c; },
    // Digits of a value given in hundredths.
    digits: h => P.map((p, i) => Math.floor(h / p.v) % (i ? 10 : Infinity)),
    words(h) {
      const i = Math.floor(h / 100), d = h % 100;
      return words(i) + (d ? ' point ' + (d % 10 ? [Math.floor(d / 10), d % 10] : [d / 10]).map(x => ONES[x]).join(' ') : '');
    },
    expanded(h) {
      const parts = TT.pv.digits(h).map((d, i) => d && fmtH(d * P[i].v).replace(/,/g, '')).filter(Boolean);
      return parts.length ? parts.join(' + ') : '0';
    },
    fmt: fmtH,
    // A number to build at lv 1 Easy, 2 Medium (today's), 3 Hard. dec = decimals switched on. Values in hundredths.
    makeQ(dec, lv = 2) {
      const r = TT.rint, V = TT.pv;
      if (lv === 3) { const i = r(0, V.hard.length - 1); return { ...V.hard[i](dec), kind: i }; }
      const target = lv === 1 ? (dec ? r(1, 99) * 10 : r(10, 999) * 100) : dec ? TT.rint(101, 99999) : TT.rint(10, 9999) * 100;
      const s = V.fmt(target);
      return { target, t: lv === 1 ? TT.pick([`Build ${s}.`, `Build ${V.expanded(target)}.`]) : TT.pick([`Build ${s}.`, `Build the number ${V.words(target)}.`, `Build ${V.expanded(target)}.`]) };
    },
    // Hard kinds from explicit numbers (hundredths).
    hardQ: {
      shift: (x, d, dir) => ({ target: x + dir * d, t: `Build the number that is ${fmtH(d)} ${dir > 0 ? 'more' : 'less'} than ${fmtH(x)}.`, why: `${fmtH(x)} ${dir > 0 ? '+' : '−'} ${fmtH(d)} = ${fmtH(x + dir * d)}.` }),
      odd: parts => { const h = TT.pv.value(parts); return { target: h, t: 'Build ' + parts.map((k, i) => k && `${k} ${k === 1 ? P[i].s : P[i].n.toLowerCase()}`).filter(Boolean).join(' + ') + '.', why: `Regroup: that makes ${fmtH(h)}.` }; },
      round: (x, unit, name) => { const h = Math.round(x / unit) * unit; return { target: h, t: `Build ${fmtH(x)} rounded to the nearest ${name}.`, why: `${fmtH(x)} ≈ ${fmtH(h)} (look at the digit to the right of the ${name === 'whole number' ? 'ones' : name + 's'} place).` }; },
      scale: (x, k, mul) => { const h = mul ? x * k : x / k; return { target: h, t: `Build ${fmtH(x)} ${mul ? '×' : '÷'} ${k}.`, why: `${mul ? 'Multiplying' : 'Dividing'} by ${k} moves every digit ${String(k).length - 1} place${k > 10 ? 's' : ''} to the ${mul ? 'left' : 'right'}: ${fmtH(h)}.` }; }
    },
    // {ok, done, msg} for the blocks c built for q.
    checkQ(q, c) {
      const h = TT.pv.value(c), ok = h === q.target, tidy = c.every(k => k < 10);
      return { ok: ok && tidy, done: ok && tidy, msg: ok ? (tidy ? `Correct! ${fmtH(q.target)} = ${TT.pv.expanded(q.target)}.` + (q.why ? ' ' + q.why : '') : 'Right value! Now regroup so every column has 9 or fewer.')
        : `Not yet: you have ${fmtH(h)}. You need ${h < q.target ? 'more' : 'less'}. Start from the biggest place.` };
    }
  };
  {
    const R = TT.rint, PK = TT.pick, H = TT.pv.hardQ;
    TT.pv.hard = [
      // Crossing a boundary, e.g. 10 more than 3 995, or 0.01 less than 4.3. U = one thousand (whole) or one (decimals).
      dec => {
        const U = dec ? 100 : 100000, g = dec ? 1 : 100, d = dec ? PK([1, 10, 100]) : PK([1000, 10000, 100000]), up = Math.random() < .5;
        const a = up ? R(1, dec ? 98 : 8) : R(d === U ? 2 : 1, dec ? 99 : 9);
        return H.shift(a * U + (up ? U - d : 0) + R(0, d / g - 1) * g, d, up ? 1 : -1);
      },
      dec => H.odd([R(1, 5), R(0, 9), R(10, 19), R(0, 15), dec ? R(10, 15) : 0, dec ? R(0, 9) : 0]),
      dec => {
        if (dec) { const [u, n] = PK([[10, 'tenth'], [100, 'whole number']]); let x = R(1001, 99990); if (x % u === 0) x += 1; return H.round(x, u, n); }
        const [u, n] = PK([[1000, 'ten'], [10000, 'hundred'], [100000, 'thousand']]); let x = R(1100, 9400) * 100; if (x % u === 0) x += 100; return H.round(x, u, n);
      },
      dec => {
        const k = PK([10, 100]), mul = Math.random() < .5;
        if (dec) return mul ? H.scale(R(1, 999), k, true) : H.scale(R(1, 999) * (k === 10 ? 10 : 100), k, false);
        return mul ? H.scale(R(1, 99) * 100, k, true) : H.scale(R(1, 99) * k * 100, k, false);
      }
    ];
  }

  // Printable worksheet: the same numbers, with "Build ..." turned into a written question.
  TT.qmakers.placevalue = {
    make(level) {
      const V = TT.pv, q = V.makeQ(Math.random() < .5, level), s = V.fmt(q.target);
      if (q.t === `Build ${s}.`) return { q: `Write ${s} in words.`, a: V.words(q.target) };
      const t = q.t.replace(/^Build the number that (.+)\.$/, 'What is the number that $1?').replace(/^Build (.+) rounded to (.+)\.$/, 'Round $1 to $2.')
        .replace(/^Build (.+ [×÷] \d+)\.$/, 'Work out $1.').replace(/^Build the number (.+)\.$/, 'Write $1 in numerals.').replace(/^Build (.+)\.$/, 'Write $1 as a number.');
      return { q: t, a: s + (/=/.test(q.why || '') ?' — ' + q.why.replace(/\.$/, '') : '') };
    }
  };

  // Simple block pictures, fixed colours with a dark outline so they read in both themes.
  const block = i => {
    const c = P[i].c, k = '#14161f';
    if (i === 0) return `<svg width="64" height="64" viewBox="0 0 64 64"><path d="M4 16 16 4h44L48 16z" fill="${c}" stroke="${k}" stroke-width="2" opacity=".75"/><path d="M48 16 60 4v44L48 60z" fill="${c}" stroke="${k}" stroke-width="2" opacity=".55"/><rect x="4" y="16" width="44" height="44" fill="${c}" stroke="${k}" stroke-width="2"/>${[1, 2, 3].map(j => `<path d="M${4 + j * 11} 16v44M4 ${16 + j * 11}h44" stroke="${k}" stroke-width=".8"/>`).join('')}</svg>`;
    if (i === 1) return `<svg width="54" height="54" viewBox="0 0 54 54"><rect x="2" y="2" width="50" height="50" fill="${c}" stroke="${k}" stroke-width="2"/>${[...Array(9)].map((_, j) => `<path d="M${2 + (j + 1) * 5} 2v50M2 ${2 + (j + 1) * 5}h50" stroke="${k}" stroke-width=".6"/>`).join('')}</svg>`;
    if (i === 2) return `<svg width="12" height="54" viewBox="0 0 12 54"><rect x="1" y="2" width="10" height="50" fill="${c}" stroke="${k}" stroke-width="2"/>${[...Array(9)].map((_, j) => `<path d="M1 ${2 + (j + 1) * 5}h10" stroke="${k}" stroke-width=".6"/>`).join('')}</svg>`;
    if (i === 3) return `<svg width="14" height="14" viewBox="0 0 14 14"><rect x="1" y="1" width="12" height="12" fill="${c}" stroke="${k}" stroke-width="2"/></svg>`;
    if (i === 4) return `<svg width="6" height="14" viewBox="0 0 6 14"><rect x="1" y="1" width="4" height="12" fill="${c}" stroke="${k}" stroke-width="1.5"/></svg>`;
    return `<svg width="8" height="8" viewBox="0 0 8 8"><circle cx="4" cy="4" r="3" fill="${c}" stroke="${k}" stroke-width="1.2"/></svg>`;
  };

  TT.tools.placevalue = {
    name: 'Place value blocks', subject: 'Maths', level: 'P1–P5', blurb: 'Build numbers with base-ten blocks, regroup, and read them in numerals, words and expanded form.',
    mount(el) {
      let c = [1, 3, 4, 12, 0, 0], dec = false, target = null, drag = null, q = null;
      el.innerHTML = `
      <style>
        .pv-cols{display:grid;gap:6px;grid-template-columns:repeat(var(--n),minmax(0,1fr))}
        .pv-col{border:2px solid var(--line);border-radius:12px;background:var(--soft);display:flex;flex-direction:column;min-height:260px;touch-action:none}
        .pv-col.hot{border-color:var(--blue);border-style:dashed}
        .pv-col h4{margin:0;padding:6px 4px;text-align:center;font:600 15px Fredoka,sans-serif;border-bottom:2px solid var(--line)}
        .pv-col .bl{flex:1;display:flex;flex-wrap:wrap;align-content:flex-start;gap:3px;padding:6px;justify-content:center}
        .pv-col .bl svg,.pv-tray svg{cursor:grab;touch-action:none}
        .pv-col .ct{text-align:center;font:600 26px Fredoka,sans-serif}
        .pv-col .ct.ten{color:var(--bad)}
        .pv-col .bt{display:grid;grid-template-columns:1fr 1fr;gap:3px;padding:4px}
        .pv-col .bt button{padding:4px;min-width:0;font-size:14px}
        .pv-tray{display:flex;flex-wrap:wrap;gap:12px;align-items:flex-end;padding:8px;border:2px dashed var(--line);border-radius:12px}
        .pv-tray span{display:flex;flex-direction:column;align-items:center;font-size:12px;font-weight:800;gap:2px}
        .pv-ghost{position:fixed;pointer-events:none;z-index:50;opacity:.85;transform:translate(-50%,-50%)}
      </style>
      <div class="panel wide">
        <p class="note">Drag a block from the tray into its column. Drag a block out of a column to take it away, or onto the column to its right to break it into 10.</p>
        <div class="pv-tray" id="pv-tray" aria-label="Block tray"></div>
        <div class="row"><label><input type="checkbox" id="pv-dec"> Decimals (tenths and hundredths)</label><button id="pv-all">Regroup everything</button><button id="pv-clr">Clear</button></div>
        <div class="scroll"><div class="pv-cols" id="pv-cols"></div></div>
        <div class="split">
          <div>
            <div class="big" id="pv-num" aria-live="polite"></div>
            <p class="words" id="pv-w"></p>
            <ul class="facts" id="pv-f"></ul>
          </div>
          <div class="card">
            <b>Challenge</b>
            <p id="pv-q">Press New challenge, build the number, then Check.</p>
            <div class="row"><button class="pri" id="pv-new">New challenge</button>${TT.levelSel('pv')}<button id="pv-chk">Check</button></div>
            <p id="pv-r" aria-live="polite"></p>
          </div>
        </div>
      </div>`;
      const $ = id => el.querySelector('#' + id);
      const shown = () => dec ? [0, 1, 2, 3, 4, 5] : [0, 1, 2, 3];
      const draw = () => {
        const idx = shown(), h = TT.pv.value(c);
        $('pv-tray').innerHTML = idx.map(i => `<span data-src="t${i}">${block(i)}${P[i].s}</span>`).join('');
        $('pv-cols').style.setProperty('--n', idx.length);
        $('pv-cols').innerHTML = idx.map(i => `<div class="pv-col" data-col="${i}">
          <h4>${P[i].n}</h4>
          <div class="bl">${Array.from({ length: Math.min(c[i], 40) }, () => `<span data-src="c${i}">${block(i)}</span>`).join('')}</div>
          <div class="ct ${c[i] >= 10 ? 'ten' : ''}">${c[i]}</div>
          <div class="bt"><button data-a="add" data-i="${i}" aria-label="Add one ${P[i].s}">+</button><button data-a="sub" data-i="${i}" aria-label="Take away one ${P[i].s}">−</button>
          ${i > 0 ? `<button data-a="reg" data-i="${i}" ${c[i] < 10 ? 'disabled' : ''} title="Swap 10 ${P[i].n.toLowerCase()} for 1 ${P[i - 1].s}">10 → 1</button>` : '<span></span>'}
          ${i < idx.length - 1 ? `<button data-a="brk" data-i="${i}" ${c[i] < 1 ? 'disabled' : ''} title="Break 1 ${P[i].s} into 10 ${P[i + 1].n.toLowerCase()}">1 → 10</button>` : ''}</div>
        </div>`).join('');
        $('pv-num').textContent = target ? 'Your number: ' + TT.pv.fmt(h) : TT.pv.fmt(h);
        $('pv-w').textContent = TT.pv.words(h);
        const d = TT.pv.digits(h), over = idx.filter(i => c[i] >= 10);
        $('pv-f').innerHTML = [
          `Expanded form: ${TT.pv.expanded(h)}`,
          `Blocks: ${idx.map(i => `${c[i]} ${P[i].n.toLowerCase()}`).join(', ')}`,
          over.length ? `You have ${c[over[0]]} ${P[over[0]].n.toLowerCase()}. ${over[0] ? `Ten ${P[over[0]].n.toLowerCase()} make 1 ${P[over[0] - 1].s}, so press 10 → 1 to regroup.` : ''} A place can only hold the digits 0 to 9.`
            : `Every place holds 0–9, so the digits read straight off the columns: ${idx.map(i => `${d[i]} ${P[i].n.toLowerCase()}`).join(', ')}.`,
          dec ? 'One whole = 10 tenths = 100 hundredths.' : `The ${d[1]} in the hundreds place is worth ${d[1] * 100}.`
        ].map(s => `<li>${s}</li>`).join('');
      };
      const act = (a, i) => {
        if (a === 'add' && c[i] < 40) c[i]++;
        if (a === 'sub' && c[i] > 0) c[i]--;
        if (a === 'reg') c = TT.pv.regroup(c, i);
        if (a === 'brk' && c[i + 1] <= 30) c = TT.pv.breakApart(c, i);
        draw();
      };
      el.addEventListener('click', e => { const b = e.target.closest('button[data-a]'); if (b && el.contains(b)) act(b.dataset.a, +b.dataset.i); });
      // Drag and drop with pointer events; works with touch because the sources have touch-action:none.
      el.addEventListener('pointerdown', e => {
        const s = e.target.closest('[data-src]'); if (!s) return;
        e.preventDefault();
        const g = document.createElement('div'); g.className = 'pv-ghost'; g.innerHTML = s.querySelector('svg').outerHTML; el.appendChild(g);
        drag = { from: s.dataset.src[0], i: +s.dataset.src.slice(1), g };
        moveG(e);
      });
      const colAt = e => { const t = document.elementFromPoint(e.clientX, e.clientY); return t && t.closest('.pv-col') && el.contains(t) ? t.closest('.pv-col') : null; };
      const moveG = e => {
        if (!drag) return;
        drag.g.style.left = e.clientX + 'px'; drag.g.style.top = e.clientY + 'px';
        el.querySelectorAll('.pv-col').forEach(x => x.classList.toggle('hot', x === colAt(e)));
      };
      const drop = e => {
        if (!drag) return;
        const col = colAt(e), to = col ? +col.dataset.col : null, { from, i } = drag;
        drag.g.remove(); drag = null;
        if (from === 't') { if (to === i) act('add', i); else if (to != null) { $('pv-r').textContent = `A ${P[i].s} block goes in the ${P[i].n} column.`; $('pv-r').className = 'bad'; draw(); } else draw(); }
        else if (to === i + 1) act('brk', i);
        else if (to !== i) act('sub', i);
        else draw();
      };
      window.addEventListener('pointermove', moveG);
      window.addEventListener('pointerup', function up(e) { if (!el.isConnected) { window.removeEventListener('pointerup', up); window.removeEventListener('pointermove', moveG); return; } drop(e); });
      $('pv-dec').onchange = e => { dec = e.target.checked; if (!dec) c[4] = c[5] = 0; draw(); };
      $('pv-all').onclick = () => { c = TT.pv.digits(TT.pv.value(c)); draw(); };
      $('pv-clr').onclick = () => { c = [0, 0, 0, 0, 0, 0]; draw(); };
      $('pv-new').onclick = () => {
        q = TT.pv.makeQ(dec, TT.level('pv')); target = q.target;
        $('pv-q').textContent = q.t;
        $('pv-r').textContent = ''; c = [0, 0, 0, 0, 0, 0]; draw();
      };
      $('pv-chk').onclick = () => {
        if (target == null) return;
        const res = TT.pv.checkQ(q, c);
        $('pv-r').textContent = res.msg; $('pv-r').className = TT.pv.value(c) === target ? 'ok' : 'bad';
        if (res.done) target = null;
      };
      draw();
    }
  };
})(globalThis.TT = globalThis.TT || {});
