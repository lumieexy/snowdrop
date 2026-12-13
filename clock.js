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
            <div class="row"><button class="pri" id="ck-new">New challenge</button><button id="ck-chk">Check</button></div>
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
      $('ck-new').onclick = () => {
        target = TT.rint(0, 143) * 10 + TT.pick([0, 5]);
        if (!h24) target %= 720;
        const h = Math.floor(target / 60), m = target % 60;
        $('ck-q').textContent = 'Set the clock to ' + (h24 ? TT.time24(h, m) : TT.pick([TT.timeWords(h, m), `${h % 12 || 12}:${pad(m)}`]));
        $('ck-r').textContent = '';
      };
      $('ck-chk').onclick = () => {
        if (target == null) return;
        const ok = h24 ? t === target : t % 720 === target % 720;
        $('ck-r').textContent = ok ? 'Correct, well done!' : 'Not yet. Look at the minute hand first, then the hour hand.';
        $('ck-r').className = ok ? 'ok' : 'bad';
      };
      draw();
    }
  };
})(globalThis.TT = globalThis.TT || {});
