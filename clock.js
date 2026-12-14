(TT => {
  const N = ['twelve', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
  const num = n => n <= 20 ? N[n] : 'twenty-' + N[n - 20];
  const hr = h => N[h % 12 || 12];

  // British / Singapore wording: "quarter past three", "twenty-five to six".
  TT.timeWords = (h, m) => {
    if (m === 0) return hr(h) + " o'clock";
    if (m === 15) return 'quarter past ' + hr(h);
    if (m === 30) return 'half past ' + hr(h);
    if (m === 45) return 'quarter to ' + hr(h + 1);
    const k = m < 30 ? m : 60 - m, w = num(k) + (k % 5 ? (k === 1 ? ' minute' : ' minutes') : '');
    return w + (m < 30 ? ' past ' + hr(h) : ' to ' + hr(h + 1));
  };
  const pad = n => String(n).padStart(2, '0');
  TT.time12 = (h, m) => `${h % 12 || 12}:${pad(m)} ${h < 12 ? 'am' : 'pm'}`;
  TT.time24 = (h, m) => `${pad(h)}${pad(m)}`;

  // Clock challenge: { text, target (minutes after midnight), exact (am/pm must match), why? }. Medium is the original question.
  const at12 = t => TT.time12(Math.floor(t / 60) % 24, t % 60), at24 = t => TT.time24(Math.floor(t / 60) % 24, t % 60);
  const dur = x => ((x >= 60 ? Math.floor(x / 60) + ' h ' : '') + (x % 60 ? x % 60 + ' min' : '')).trim();
  const part = t => { const h = Math.floor(t / 60); return h < 12 ? 'in the morning' : h < 18 ? 'in the afternoon' : h < 20 ? 'in the evening' : 'at night'; };
  TT.ckQ = (level, h24) => {
    if (level === 1) {
      const h = TT.rint(1, 12), m = TT.pick([0, 30, 15, 45]);
      return { text: 'Set the clock to ' + TT.pick([TT.timeWords(h, m), `${h}:${pad(m)}`]), target: h % 12 * 60 + m, exact: false };
    }
    if (level !== 3) {
      let target = TT.rint(0, 143) * 10 + TT.pick([0, 5]);
      if (!h24) target %= 720;
      const h = Math.floor(target / 60), m = target % 60;
      return { text: 'Set the clock to ' + (h24 ? TT.time24(h, m) : TT.pick([TT.timeWords(h, m), `${h % 12 || 12}:${pad(m)}`])), target, exact: h24 };
    }
    const k = TT.rint(0, 4), five = (a, b) => TT.rint(a, b) * 5;
    // A start late in the morning or night, and a duration that carries it past noon or midnight.
    const cross = () => { let s, d; do { s = TT.pick([9, 10, 11, 21, 22, 23]) * 60 + five(1, 11); d = five(13, 52); } while (s % 720 + d < 720); return [s, d]; };
    let s, d, e, text, why;
    if (k === 0) {
      [s, d] = cross(); e = (s + d) % 1440;
      text = `${TT.pick(['A coach leaves', 'A ferry sets off', 'A train leaves'])} at ${at12(s)}. The journey takes ${dur(d)}. Set the clock to the time it arrives.`;
      why = `${at12(s)} + ${dur(d)} = ${at12(e)} (${at24(e)}). It goes past ${s < 720 ? 'noon, so am becomes pm' : 'midnight, so pm becomes am'}.`;
    } else if (k === 1) {
      [s, d] = cross(); e = (s + d) % 1440;
      text = `A ${TT.pick(['concert', 'party', 'film marathon'])} ends at ${at12(e)}. It lasted ${dur(d)}. Set the clock to the time it started.`;
      why = `Count back: ${at12(e)} − ${dur(d)} = ${at12(s)} (${at24(s)}).`; e = s;
    } else if (k === 2) {
      s = five(0, 287); d = five(13, 70); e = (s + d) % 1440;
      text = h24 ? `A flight leaves at ${at12(s)} and lands ${dur(d)} later. Set the clock (in 24-hour time) to the landing time.`
        : `A flight leaves at ${at24(s)} (24-hour time) and lands ${dur(d)} later. Set the clock to the landing time, with the right am or pm.`;
      why = `${at24(s)} = ${at12(s)}. Add ${dur(d)}: ${at24(e)}, which is ${at12(e)}.`;
    } else if (k === 3) {
      s = TT.rint(1, 23) * 60 + TT.pick([15, 20, 25, 35, 40, 45, 50]); d = TT.pick([25, 35, 40, 50, 55, 65, 75, 80, 95, 110]); e = (s + d) % 1440;
      text = `It is ${TT.timeWords(Math.floor(s / 60), s % 60)} ${part(s)}. Set the clock to the time ${dur(d)} later.`;
      why = `${TT.timeWords(Math.floor(s / 60), s % 60)} ${part(s)} is ${at12(s)}. Add ${dur(d)}: ${at12(e)}.`;
    } else {
      s = TT.pick([7, 8, 9, 13, 14, 15, 16, 19, 20]) * 60 + five(0, 11);
      const a = five(9, 23), b = TT.pick([10, 15, 20]), c = five(6, 15), who = TT.pick(['Mei', 'Ravi', 'Ahmad', 'Hui Min']);
      d = a + b + c; e = (s + d) % 1440;
      text = `${who} starts revising at ${at12(s)}. ${who} does ${dur(a)} of Maths, takes a ${dur(b)} break, then does ${dur(c)} of Science. Set the clock to when ${who} finishes.`;
      why = `${dur(a)} + ${dur(b)} + ${dur(c)} = ${dur(d)}. ${at12(s)} + ${dur(d)} = ${at12(e)}.`;
    }
    return { text, target: e, exact: true, why };
  };
  TT.ckOk = (q, t) => q.exact ? t === q.target : t % 720 === q.target % 720;
  // Printable worksheet: the same questions, with "Set the clock" turned into a written answer.
  TT.qmakers.clock = {
    make(level) {
      const q = TT.ckQ(level, level > 1 && Math.random() < .5), h = Math.floor(q.target / 60) % 24, m = q.target % 60;
      const at = `${h % 12 || 12}:${pad(m)}`, t = q.text.slice('Set the clock to '.length);
      if (level === 3) return { q: q.text.replace(/Set the clock (\(in 24-hour time\) )?to (.+)\.$/, (_, h24, r) => `What is ${r.startsWith('when') ? 'the time ' + r : r}${h24 ? ' in 24-hour time' : ''}?`), a: `${TT.time12(h, m)} (${TT.time24(h, m)})` };
      if (q.exact) return { q: `Write ${t} as a 12-hour time with am or pm.`, a: TT.time12(h, m) };
      return /\d/.test(t) ? { q: `Write ${t} in words.`, a: TT.timeWords(h, m) } : { q: `Write ${t} as a time in numbers.`, a: at };
    }
  };

  TT.gens.clock = {
    name: 'Telling the time', level: 'P1–P3', make() {
      const h = TT.rint(1, 12), m = TT.pick([0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]);
      const t = TT.timeWords(h, m), d = `${h}:${pad(m)}`;
      if (Math.random() < .5) return TT.mc(`Which time is ${t}?`, d, [`${h % 12 + 1}:${pad(m)}`, `${h}:${pad((m + 30) % 60)}`, `${m / 5 || 12}:${pad(h * 5 % 60)}`, `${h}:${pad((m + 5) % 60)}`]);
      return TT.mc(`How do you say ${d}?`, t, [TT.timeWords(h % 12 + 1, m), TT.timeWords(h, (m + 30) % 60), TT.timeWords(h, (60 - m) % 60), TT.timeWords(h, (m + 5) % 60)]);
    }
  };
  TT.gens.duration = {
    name: 'Time taken', level: 'P3–P4', make() {
      const s = TT.rint(7, 14) * 60 + TT.pick([0, 15, 30, 45, 10, 40]), d = TT.pick([45, 50, 75, 90, 105, 130, 150]), e = s + d;
      const f = t => TT.time12(Math.floor(t / 60) % 24, t % 60), dur = x => (x >= 60 ? Math.floor(x / 60) + ' h ' : '') + (x % 60 ? x % 60 + ' min' : '');
      return TT.mc(`A lesson starts at ${f(s)} and ends at ${f(e)}. How long is it?`, dur(d).trim(), [dur(d + 10), dur(d - 15), dur(d + 60), dur(d + 30)].map(x => x.trim()));
    }
  };

  TT.tools.clock = {
    name: 'Clock trainer', subject: 'Maths', level: 'P1–P3', blurb: 'Drag the hands, read the time in words, 12 or 24 hour.',
    mount(el) {
      let t = 3 * 60 + 15, h24 = false, words = true, snap = 5, target = null;
      el.innerHTML = `
      <div class="split">
        <svg id="ck" viewBox="-160 -160 320 320" class="clock" role="img" aria-label="Clock face. Drag the hands to set the time."></svg>
        <div class="panel">
          <div class="big" id="ck-d"></div>
          <p class="words" id="ck-w"></p>
          <div class="row">
            <button id="ck-hm">− 1 h</button><button id="ck-hp">+ 1 h</button>
            <button id="ck-mm">− ${'5'} min</button><button id="ck-mp">+ 5 min</button>
          </div>
          <div class="row">
            <label><input type="checkbox" id="ck-24"> 24-hour</label>
            <label><input type="checkbox" id="ck-wd" checked> Show words</label>
            <label><input type="checkbox" id="ck-sn" checked> Snap to 5 min</label>
          </div>
          <div class="card">
            <b>Challenge</b>
            <p id="ck-q">Press New challenge. Set the clock, then press Check.</p>
            <div class="row"><button class="pri" id="ck-new">New challenge</button><button id="ck-chk">Check</button>${TT.levelSel('ck')}</div>
            <p id="ck-r" aria-live="polite"></p>
          </div>
        </div>
      </div>`;
      const $ = id => el.querySelector('#' + id), svg = $('ck');
      let face = '<circle r="150" class="rim"/><circle r="140" class="face"/>';
      for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30, r1 = i % 5 ? 132 : 124; face += `<line x1="${Math.sin(a) * r1}" y1="${-Math.cos(a) * r1}" x2="${Math.sin(a) * 138}" y2="${-Math.cos(a) * 138}" class="${i % 5 ? 'tk' : 'tk5'}"/>`; }
      for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; face += `<text x="${Math.sin(a) * 104}" y="${-Math.cos(a) * 104}" class="num">${i}</text><text x="${Math.sin(a) * 72}" y="${-Math.cos(a) * 72}" class="num24" data-i="${i}"></text>`; }
      face += '<line id="hh" class="hh" y2="-70"/><line id="mh" class="mh" y2="-118"/><circle r="8" class="pin"/>';
      svg.innerHTML = face;
      const draw = () => {
        const h = Math.floor(t / 60), m = t % 60;
        $('hh').setAttribute('transform', `rotate(${(h % 12 + m / 60) * 30})`);
        $('mh').setAttribute('transform', `rotate(${m * 6})`);
        $('ck-d').textContent = h24 ? TT.time24(h, m) : TT.time12(h, m);
        $('ck-w').textContent = words ? TT.timeWords(h, m) + (h24 ? '' : h < 12 ? ' in the morning' : h < 17 ? ' in the afternoon' : ' in the evening') : '';
        svg.querySelectorAll('.num24').forEach(n => n.textContent = h24 ? (+n.dataset.i + 12) % 24 || '00' : '');
      };
      let drag = null;
      const ang = e => { const r = svg.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; return (Math.atan2(x, -y) * 180 / Math.PI + 360) % 360; };
      svg.addEventListener('pointerdown', e => {
        // Grab whichever hand is closer in angle; the minute hand wins near the rim.
        const a = ang(e), r = svg.getBoundingClientRect(), dist = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) / r.width * 320;
        const ma = (t % 60) * 6, ha = ((t / 60) % 12) * 30, d = (p, q) => Math.min(Math.abs(p - q), 360 - Math.abs(p - q));
        drag = dist > 95 || d(a, ma) < d(a, ha) ? 'm' : 'h';
        svg.setPointerCapture(e.pointerId); move(e);
      });
      const move = e => {
        if (!drag) return;
        const a = ang(e);
        if (drag === 'm') {
          let nm = Math.round(a / 6 / snap) * snap % 60, diff = nm - t % 60;
          if (diff < -30) diff += 60; if (diff > 30) diff -= 60;
          t = (t + diff + 1440) % 1440;
        } else {
          const n12 = Math.round(a * 2 / snap) * snap % 720, c = [n12, n12 + 720];
          const cd = x => Math.min(Math.abs(x - t), 1440 - Math.abs(x - t));
          t = cd(c[0]) <= cd(c[1]) ? c[0] : c[1];
        }
        draw();
      };
      svg.addEventListener('pointermove', move);
      svg.addEventListener('pointerup', () => drag = null);
      const add = d => { t = (t + d + 1440) % 1440; draw(); };
      $('ck-hm').onclick = () => add(-60); $('ck-hp').onclick = () => add(60);
      $('ck-mm').onclick = () => add(-5); $('ck-mp').onclick = () => add(5);
      $('ck-24').onchange = e => { h24 = e.target.checked; draw(); };
      $('ck-wd').onchange = e => { words = e.target.checked; draw(); };
      $('ck-sn').onchange = e => { snap = e.target.checked ? 5 : 1; };
      let tries = 0;
      $('ck-new').onclick = () => {
        target = TT.ckQ(TT.level('ck'), h24); tries = 0;
        $('ck-q').textContent = target.text;
        $('ck-r').textContent = '';
      };
      $('ck-chk').onclick = () => {
        if (target == null) return;
        const ok = TT.ckOk(target, t), w = target.why; tries++;
        $('ck-r').textContent = ok ? 'Correct, well done!' + (w ? ' ' + w : '')
          : target.exact && t % 720 === target.target % 720 ? 'The hands are right, but check am or pm: go round 12 more hours.'
            : w && tries > 1 ? 'Not quite. ' + w : 'Not yet. Look at the minute hand first, then the hour hand.';
        $('ck-r').className = ok ? 'ok' : 'bad';
      };
      draw();
    }
  };
})(globalThis.TT = globalThis.TT || {});
