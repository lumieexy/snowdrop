(TT => {
  // Positions are whole numbers of units, where one unit is 1/den. Integers avoid 0.1 + 0.2 = 0.30000000000000004.
  const isDec = den => den === 1 || den === 10 || den === 100;
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  TT.nl = {
    isDec,
    // Label for k units: "−2", "0.35", "1 3/4", "−1/2".
    fmt(k, den) {
      const sg = k < 0 ? '−' : '', a = Math.abs(k);
      if (isDec(den)) { const d = Math.round(Math.log10(den)), t = (a / den).toFixed(d); return (a ? sg : '') + (d ? t.replace(/0+$/, '').replace(/\.$/, '') : t); }
      const w = Math.floor(a / den), r = a % den, g = gcd(r, den);
      if (!r) return sg + w;
      return sg + (w ? w + ' ' : '') + r / g + '/' + den / g;
    },
    // Friendly jumps for a + d (all in units): to the next group of G, then groups, then the rest. 27 + 15 → +3, +10, +2.
    splitJumps(a, d, G) {
      const out = [], sg = Math.sign(d); let rem = Math.abs(d);
      if (!rem) return out;
      const m = ((a % G) + G) % G, toNext = m ? (sg > 0 ? G - m : m) : 0;
      if (toNext && toNext < rem) { out.push(sg * toNext); rem -= toNext; }
      const big = Math.floor(rem / G) * G;
      if (big) { out.push(sg * big); rem -= big; }
      if (rem) out.push(sg * rem);
      return out;
    },
    // "27 + 15", "4.5 − 1.75", "-3 + 8" → { a, d, den } in units, or null.
    parseSum(s) {
      const m = String(s).replace(/[−–]/g, '-').match(/^\s*(-?\d+(?:\.\d+)?)\s*([+-])\s*(\d+(?:\.\d+)?)\s*$/);
      if (!m) return null;
      const dp = Math.max(...[m[1], m[3]].map(x => (x.split('.')[1] || '').length));
      if (dp > 2) return null;
      const den = [1, 10, 100][dp], u = x => Math.round(parseFloat(x) * den);
      return { a: u(m[1]), d: (m[2] === '-' ? -1 : 1) * u(m[3]), den };
    }
  };
  const MODES = [[1, 'Whole numbers'], [10, 'Tenths'], [100, 'Hundredths'], [2, 'Halves'], [4, 'Quarters'], [3, 'Thirds'], [5, 'Fifths'], [8, 'Eighths']];
  const spanOf = den => den === 1 ? 30 : isDec(den) ? 20 : 3 * den;

  TT.tools.numberline = {
    name: 'Number line', subject: 'Maths', level: 'P1–P6', blurb: 'Drag jumps to add and subtract with whole numbers, negatives, decimals and fractions.',
    mount(el) {
      let den = 1, lo = -5, s = 6, e = 15, jumps = null, target = null, wide = 0;
      const span = () => wide || spanOf(den);
      el.innerHTML = `
      <style>
        .nl-svg{width:100%;display:block;touch-action:none;user-select:none;color:var(--ink);background:var(--soft);border:2px solid var(--line);border-radius:16px;cursor:grab}
        .nl-svg text{font:700 13px Nunito,sans-serif;text-anchor:middle;fill:currentColor}
        .nl-svg .w{font-size:15px;font-weight:800}
        .nl-svg .jl{font-size:17px;font-weight:800}
      </style>
      <div class="panel wide">
        <svg id="nl-s" class="nl-svg" viewBox="0 0 800 210" role="img" aria-label="Number line. Drag the yellow start dot or the blue landing dot."></svg>
        <div class="row"><button id="nl-l" aria-label="Move the view left">◀</button><button id="nl-r" aria-label="Move the view right">▶</button>
          <div class="seg" id="nl-m">${MODES.map(([d, t]) => `<button data-d="${d}">${t}</button>`).join('')}</div></div>
        <div class="big" id="nl-d" aria-live="polite"></div>
        <p class="words" id="nl-w"></p>
        <p id="nl-x"></p>
        <div class="split">
          <div class="card">
            <b>Show the jump</b>
            <label for="nl-in">Type a sum, e.g. 27 + 15, 42 − 15, 3 − 8 or 2.4 + 0.75</label>
            <div class="row"><input id="nl-in" value="27 + 15"><button class="pri" id="nl-go">Show the jump</button></div>
            <p id="nl-e" class="bad" aria-live="polite"></p>
          </div>
          <div class="card">
            <b>Challenge</b>
            <p id="nl-q">Press New challenge, drag the blue dot to where you land, then Check.</p>
            <div class="row"><button class="pri" id="nl-new">New challenge</button><button id="nl-chk">Check</button></div>
            <p id="nl-r" aria-live="polite"></p>
          </div>
        </div>
      </div>`;
      const $ = id => el.querySelector('#' + id), svg = $('nl-s');
      const X = k => 40 + (k - lo) / span() * 720, f = k => TT.nl.fmt(k, den);
      const draw = () => {
        const sp = span(), gap = 720 / sp, G = isDec(den) ? 10 : den;
        let h = `<line x1="20" y1="140" x2="780" y2="140" stroke="currentColor" stroke-width="3"/>
          <path d="M780 140l-12-7v14zM20 140l12-7v14z" fill="currentColor"/>`;
        for (let k = lo; k <= lo + sp; k++) {
          const major = k % G === 0, x = X(k), lab = gap >= 34 || major || (gap >= 18 && k % 2 === 0);
          h += `<line x1="${x}" y1="${major ? 126 : 132}" x2="${x}" y2="${major ? 154 : 148}" stroke="currentColor" stroke-width="${major ? 3 : 1.5}"/>`;
          if (lab) h += `<text x="${x}" y="${(gap < 34 && !major && (k / 2) % 2 ? 188 : 174)}" class="${major ? 'w' : ''}">${f(k)}</text>`;
        }
        // Arcs: one per jump, blue for adding (right), red for taking away (left).
        let at = s;
        (jumps || [e - s]).forEach((j, i) => {
          if (!j) return;
          const x1 = X(at), x2 = X(at + j), hgt = Math.min(90, 20 + Math.abs(x2 - x1) * .35), c = j > 0 ? 'var(--blue)' : 'var(--red)';
          h += `<path d="M${x1} 132 Q${(x1 + x2) / 2} ${132 - hgt * 2} ${x2} 132" fill="none" stroke="${c}" stroke-width="4"/>
            <path d="M${x2} 132l${j > 0 ? -12 : 12} -6v12z" fill="${c}" transform="rotate(${j > 0 ? -30 : 30} ${x2} 132)"/>
            <text x="${(x1 + x2) / 2}" y="${132 - hgt - 6}" class="jl" style="fill:${c}">${j > 0 ? '+' : '−'}${f(Math.abs(j))}</text>`;
          at += j;
        });
        h += `<circle cx="${X(s)}" cy="140" r="13" fill="var(--sun)" stroke="#14161f" stroke-width="3"/>
          <circle cx="${X(e)}" cy="140" r="13" fill="var(--blue)" stroke="#14161f" stroke-width="3"/>`;
        svg.innerHTML = h;
        el.querySelectorAll('#nl-m button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.d === den));
        const d = e - s;
        $('nl-d').textContent = target ? `${f(s)} ${target.d < 0 ? '−' : '+'} ${f(Math.abs(target.d))} = ?` : `${f(s)} ${d < 0 ? '−' : '+'} ${f(Math.abs(d))} = ${f(e)}`;
        $('nl-w').textContent = target ? 'Drag the blue dot to where you land.' : d === 0 ? `Start at ${f(s)}. Drag the blue dot to make a jump.` :
          `Start at ${f(s)}, jump ${f(Math.abs(d))} to the ${d > 0 ? 'right' : 'left'}, land on ${f(e)}.`;
        $('nl-x').textContent = jumps && jumps.length > 1 ? `Break the jump into friendly pieces: ${jumps.map(j => (j > 0 ? '+' : '−') + f(Math.abs(j))).join(', then ')}. ${isDec(den) && den > 1 ? 'Jump to the next ' + (den === 10 ? 'whole number' : 'tenth') + ' first.' : den === 1 ? 'Jump to the next ten first, then the tens, then the ones.' : 'Jump to the next whole first.'}`
          : e < 0 || s < 0 ? 'Numbers to the left of 0 are negative. Adding moves right; subtracting moves left, even past 0.'
          : den > 1 && !isDec(den) ? `Each whole is cut into ${den} equal parts, so each small step is 1/${den}.`
          : den > 1 ? `Each whole is cut into ${den} equal parts, so each small step is ${f(1)}.` : 'Adding moves right. Subtracting moves left.';
      };
      // Refit the view so both dots show.
      const fit = () => {
        const sp = span(); if (Math.abs(e - s) > sp - 4) e = s + Math.round(sp / 4);
        if (Math.min(s, e) < lo || Math.max(s, e) > lo + sp) lo = Math.min(s, e) - 2;
      };
      let drag = null;
      const unitAt = ev => { const r = svg.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * 800; return Math.max(lo, Math.min(lo + span(), Math.round(lo + (x - 40) / 720 * span()))); };
      svg.addEventListener('pointerdown', ev => {
        const k = unitAt(ev);
        drag = Math.abs(k - e) <= Math.abs(k - s) || target ? 'e' : 's';
        svg.setPointerCapture(ev.pointerId); move(ev);
      });
      const move = ev => {
        if (!drag) return; const k = unitAt(ev);
        if (drag === 'e') e = k; else { e += k - s; s = k; }
        jumps = null; draw();
      };
      svg.addEventListener('pointermove', move);
      svg.addEventListener('pointerup', () => drag = null);
      $('nl-l').onclick = () => { lo -= Math.round(span() / 2); draw(); };
      $('nl-r').onclick = () => { lo += Math.round(span() / 2); draw(); };
      const setDen = (nd, keep) => {
        if (keep) { s = Math.round(s / den * nd); e = Math.round(e / den * nd); }
        den = nd; lo = s - Math.floor(span() / 3); if (!isDec(den)) lo = Math.floor(lo / den) * den;
      };
      el.querySelectorAll('#nl-m button').forEach(b => b.onclick = () => { wide = 0; setDen(+b.dataset.d, true); target = null; jumps = null; fit(); draw(); });
      $('nl-go').onclick = () => {
        const p = TT.nl.parseSum($('nl-in').value);
        if (!p) { $('nl-e').textContent = 'Type one + or − sum, e.g. 27 + 15 (up to 2 decimal places).'; return; }
        $('nl-e').textContent = '';
        den = p.den; s = p.a; e = p.a + p.d; target = null;
        jumps = TT.nl.splitJumps(s, p.d, 10);
        if (Math.abs(p.d) > 200) { $('nl-e').textContent = 'That jump is too long to show clearly. Try a smaller one.'; jumps = null; e = s; }
        wide = Math.abs(e - s) > spanOf(den) - 6 ? Math.ceil((Math.abs(e - s) + 6) / 10) * 10 : 0;
        const sp = span();
        lo = Math.min(s, e) - Math.max(2, Math.floor((sp - Math.abs(p.d)) / 2));
        draw();
      };
      $('nl-new').onclick = () => {
        wide = 0;
        const G = isDec(den) ? 10 : den, sp = span();
        const d = TT.pick([-1, 1]) * TT.rint(Math.max(2, Math.round(G / 3)), Math.min(sp - 6, den === 1 ? 15 : 2 * G));
        // Whole numbers sometimes cross zero so negatives get practice.
        s = den === 1 ? TT.rint(-5, 15) : TT.rint(0, 3 * G);
        if (den !== 1 && s + d < 0) s -= d;
        target = { d, end: s + d }; e = s; jumps = null;
        lo = Math.min(s, s + d) - TT.rint(1, Math.max(1, sp - Math.abs(d) - 2));
        $('nl-q').textContent = `Start at ${f(s)}. ${d > 0 ? 'Add' : 'Take away'} ${f(Math.abs(d))}. Where do you land?`;
        $('nl-r').textContent = ''; draw();
      };
      $('nl-chk').onclick = () => {
        if (!target) return;
        const ok = e === target.end;
        $('nl-r').textContent = ok ? `Correct! ${f(s)} ${target.d > 0 ? '+' : '−'} ${f(Math.abs(target.d))} = ${f(e)}.` : `Not yet. You are on ${f(e)}. Count the small steps: each one is ${den === 1 ? '1' : isDec(den) ? f(1) : '1/' + den}.`;
        $('nl-r').className = ok ? 'ok' : 'bad';
        if (ok) { target = null; draw(); }
      };
      draw();
    }
  };
})(globalThis.TT = globalThis.TT || {});
