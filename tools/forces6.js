// Friction, gravity and springs (Science, P6 to Sec 1): push a toy car on three surfaces, weigh a bag on Earth and the Moon, and stretch a spring.
// Pictures and words are in tools/primary-kit.js. Nothing is typed, saved or sent.
(TT => {
  const tx = (x, y, s, z = 15, a = 'middle', c = '#14161f') => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="${z}" font-weight="700" fill="${c}">${s}</text>`;
  const ease = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  // ---------- Machines: a ramp and a wheelbarrow. g = 10 N/kg. Figures are rounded to 1 d.p. ----------
  const r1 = x => Math.round(x * 10) / 10;
  TT.rampNums = (W, l, h, f) => {
    const push = r1(W * h / l + f), work = r1(push * l), useful = r1(W * h);
    return { push, work, useful, eff: Math.round(useful / work * 100) };
  };
  TT.wheelNums = (W, d1, d2) => ({ lift: r1(W * d1 / d2), loadM: r1(W * d1 / 100), handleM: r1(W * d1 / 100) });
  const drawRamp = (W, l, h, n) => {
    const x0 = 40, yb = 210, k = 40, xt = x0 + k * l, yt = yb - k * h, mx = x0 + k * l * 0.5, my = yb - k * h * 0.5;
    const ang = Math.atan2(yt - yb, xt - x0), sc = 110 / Math.max(W, n.push);
    return `<polygon points="${x0},${yb} ${xt},${yb} ${xt},${yt}" fill="#e9edf7" stroke="#14161f" stroke-width="3"/>` +
      `<g transform="translate(${mx.toFixed(1)},${my.toFixed(1)}) rotate(${(ang * 180 / Math.PI).toFixed(2)})"><rect x="-22" y="-26" width="44" height="26" fill="#c9a86a" stroke="#14161f"/></g>` +
      TT.arrow(mx, my, mx + Math.cos(ang) * n.push * sc, my + Math.sin(ang) * n.push * sc, '#0b7a4b') +
      TT.arrow(mx + 30, my - 100, mx + 30, my - 100 + W * sc, '#d6336c') +
      `<text x="${x0}" y="${yb + 44}" font-size="14" font-weight="700" fill="#0b7a4b">push ${n.push} N</text>` +
      `<text x="${mx + 24}" y="${my - 100 + W * sc / 2}" text-anchor="end" font-size="14" font-weight="700" fill="#d6336c">W ${W} N</text>` +
      `<text x="${xt + 4}" y="${(yt + yb) / 2}" font-size="14" font-weight="700">h ${h.toFixed(2)} m</text><text x="${xt - 6}" y="${yb + 20}" text-anchor="end" font-size="14" font-weight="700">l ${l.toFixed(1)} m</text>`;
  };
  const drawWheel = (W, d1, d2, n) => {
    const ax = 210, ay = 186, sc = 80 / Math.max(W, n.lift), xl = ax - 1.2 * d1, xh = ax + 1.2 * d2;
    return `<line x1="${ax}" y1="${ay}" x2="${xh}" y2="116" stroke="#14161f" stroke-width="5"/>` +
      `<circle cx="${ax}" cy="${ay}" r="28" fill="#fff" stroke="#14161f" stroke-width="4"/>` +
      `<rect x="90" y="118" width="180" height="36" fill="#c9a86a" stroke="#14161f" stroke-width="3"/>` +
      TT.arrow(xl, 118 - W * sc, xl, 116, '#d6336c') + TT.arrow(xh, 116, xh, 116 - n.lift * sc, '#0b7a4b') +
      `<text x="${xl + 6}" y="${118 - W * sc / 2}" font-size="14" font-weight="700" fill="#d6336c">W ${W} N</text>` +
      `<text x="${xh + 6}" y="${116 - n.lift * sc / 2}" font-size="14" font-weight="700" fill="#0b7a4b">lift ${n.lift} N</text>` +
      `<text x="${ax}" y="216" text-anchor="middle" font-size="14" font-weight="700">wheel</text>`;
  };
  const MACH_HTML = `
    <div class="seg" role="group" aria-label="Machine" id="fm-mach"><button data-mach="ramp" aria-pressed="true">Ramp</button><button data-mach="wheel" aria-pressed="false">Wheelbarrow</button></div>
    ${TT.slide('fm-w', 'Load weight, W (N)', 100, 1000, 50, 500)}
    <div id="fm-ramp" class="split"><div>
      ${TT.slide('fm-l', 'Ramp length, l (m)', 2, 8, 0.5, 5)}
      ${TT.slide('fm-h', 'Height, h (m), always less than the length', 0.5, 2, 0.25, 1)}
      ${TT.slide('fm-f', 'Friction (N)', 0, 200, 10, 0)}
    </div><div>
      <svg id="fm-rsvg" viewBox="0 60 470 200" role="img" aria-label="Ramp picture" style="width:100%;max-width:420px"></svg>
      <ul class="facts" id="fm-rfacts"></ul>
    </div></div>
    <div id="fm-wheel" hidden class="split"><div>
      ${TT.slide('fm-d1', 'Load to the wheel, d1 (cm)', 20, 80, 5, 40)}
      ${TT.slide('fm-d2', 'Handles to the wheel, d2 (cm)', 100, 160, 5, 130)}
    </div><div>
      <svg id="fm-wsvg" viewBox="0 0 420 240" role="img" aria-label="Wheelbarrow picture" style="width:100%;max-width:420px"></svg>
      <ul class="facts" id="fm-wfacts"></ul>
    </div></div>`;
  const machMount = sec => {
    const $ = id => sec.querySelector('#' + id), v = id => +$(id).value, out = (id, s) => TT.setOut(sec, id, s);
    let mode = 'ramp';
    const draw = () => {
      const W = v('fm-w'), l = v('fm-l'), hEl = $('fm-h');
      hEl.max = String(Math.min(2, l - 0.5)); if (+hEl.value > +hEl.max) hEl.value = hEl.max;
      const h = v('fm-h'), f = v('fm-f'), d1 = v('fm-d1'), d2 = v('fm-d2');
      out('fm-w', W + ' N'); out('fm-l', l.toFixed(1) + ' m'); out('fm-h', h.toFixed(2) + ' m'); out('fm-f', f + ' N'); out('fm-d1', d1 + ' cm'); out('fm-d2', d2 + ' cm');
      const R = TT.rampNums(W, l, h, f), Q = TT.wheelNums(W, d1, d2);
      $('fm-rsvg').innerHTML = drawRamp(W, l, h, R);
      $('fm-wsvg').innerHTML = drawWheel(W, d1, d2, Q);
      $('fm-rfacts').innerHTML = [
        `Push along the ramp = W × h ÷ l + friction = <span data-num>${W} × ${h.toFixed(2)} ÷ ${l.toFixed(1)} + ${f} = <b>${R.push} N</b></span>`,
        `Straight lift without a ramp = W = <span data-num>${W} N</span>`,
        `Work put in = push × length = <span data-num>${R.push} N × ${l.toFixed(1)} m = ${R.work} J</span>`,
        `Useful work = W × h = <span data-num>${W} N × ${h.toFixed(2)} m = ${R.useful} J</span>`,
        `Efficiency = useful ÷ work put in × 100 = <span data-num>${R.eff} %</span>`,
        'Friction adds to the push, so the efficiency falls. Simple model.'
      ].map(x => `<li>${x}</li>`).join('');
      $('fm-wfacts').innerHTML = [
        `Lift at the handles = W × d1 ÷ d2 = <span data-num>${W} × ${d1} ÷ ${d2} = <b>${Q.lift} N</b></span>`,
        `Load moment about the wheel = W × d1 = <span data-num>${W} N × ${(d1 / 100).toFixed(2)} m = ${Q.loadM} N m</span>`,
        `Handle moment about the wheel = lift × d2 = <span data-num>${Q.lift} N × ${(d2 / 100).toFixed(2)} m ≈ ${Q.handleM} N m</span>`,
        'The two moments are equal, so the lift at the handles balances the load. Simple model.'
      ].map(x => `<li>${x}</li>`).join('');
    };
    sec.querySelectorAll('[data-mach]').forEach(b => b.onclick = () => {
      mode = b.dataset.mach;
      sec.querySelectorAll('[data-mach]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.mach === mode)));
      $('fm-ramp').hidden = mode !== 'ramp'; $('fm-wheel').hidden = mode !== 'wheel';
    });
    sec.addEventListener('input', draw);
    draw();
  };

  TT.tools.forces6 = {
    name: 'Friction, gravity and springs', subject: 'Science', level: 'P6–Sec 1',
    blurb: 'Push a toy car on three surfaces, weigh a bag on the Moon and stretch a spring.',
    mount(el) {
      const { SURFACES, friction, PLACES, gravity, springLen, spring, FORCE_SAY } = TT.primaryKit;
      let mode = 'friction', sk = 'glass', cm = 0, results = {}, pk = 'earth', gn = 60, sg = 0, tried = [], stopA = null;
      el.innerHTML = `<div class="split"><div>
        <div class="seg" role="group" aria-label="Topic"><button data-m="friction" aria-pressed="true">Friction</button><button data-m="gravity" aria-pressed="false">Gravity</button><button data-m="spring" aria-pressed="false">Spring</button></div>
        <div id="frc-friction">
          <div class="seg" role="group" aria-label="Surface" id="frc-surf">${Object.entries(SURFACES).map(([k, s], i) => `<button data-s="${k}" aria-pressed="${i === 0}">${TT.esc(s.name)}</button>`).join('')}</div>
          <div id="frc-box" role="img" style="margin-top:8px"></div>
          <p class="note" id="frc-desc"></p>
          <div class="row"><button id="frc-push" class="pri">Push the car</button>${TT.speedRow()}</div>
          <p id="frc-say" aria-live="polite"></p>
          <table id="frc-table" style="width:100%;border-collapse:collapse"><thead><tr><th style="text-align:left">Surface</th><th style="text-align:left">Pull to slide the block (N)</th><th style="text-align:left">Distance the car went (cm)</th></tr></thead><tbody id="frc-rows"></tbody></table>
          <p class="note">${FORCE_SAY.fair} (simple model)</p>
        </div>
        <div id="frc-gravity" hidden>
          <div class="seg" role="group" aria-label="Place" id="frc-place"><button data-p="earth" aria-pressed="true">Earth</button><button data-p="moon" aria-pressed="false">Moon</button></div>
          <div id="frc-gbox" role="img" style="margin-top:8px"></div>
          <p class="note" id="frc-gdesc"></p>
        </div>
        <div id="frc-spring" hidden>
          <div class="seg" role="group" aria-label="Load" id="frc-loads">${[0, 100, 200, 300, 400, 500].map(g => `<button data-g="${g}" aria-pressed="${g === 0}">${g} g</button>`).join('')}</div>
          <div id="frc-sbox" role="img" style="margin-top:8px"></div>
          <p class="note" id="frc-sdesc"></p>
          <div id="frc-graph" style="margin-top:8px"></div>
          <p id="frc-ssay" aria-live="polite"></p>
        </div>
      </div>
      <div class="panel"><div class="card"><b>Challenge</b><p id="pfr-q">Press New question.</p><div class="row" id="pfr-o"></div><div class="row"><button class="pri" id="pfr-new">New question</button>${TT.levelSel('pfr')}</div><p id="pfr-r" aria-live="polite"></p></div></div></div>`;
      const $ = id => el.querySelector('#' + id);
      const mark = (box, attr, val) => el.querySelectorAll(`#${box} [${attr}]`).forEach(b => b.setAttribute('aria-pressed', String(b.getAttribute(attr) === String(val))));
      // One short movement. Reduced motion jumps to the end. Returns a cancel function.
      const anim = (ms, fn, done) => {
        if (TT.geoStill()) { fn(1); done(); return () => {}; }
        let raf = 0, acc = 0, prev = performance.now();
        const f = now => {
          if (!el.isConnected) return; // stops when the tool closes
          // Add up each frame's time times the current speed, so changing speed mid-way does not jump.
          acc += Math.max(0, now - prev) * (TT.speed || 1); prev = now;
          const t = Math.min(1, acc / ms); fn(t);
          if (t < 1) raf = requestAnimationFrame(f); else { raf = 0; done(); }
        };
        raf = requestAnimationFrame(f);
        return () => cancelAnimationFrame(raf);
      };
      const stopAll = () => { if (stopA) stopA(); stopA = null; };
      // ---------- Friction ----------
      // During a run only the picture is drawn; the description and its label are set at the end.
      const drawPic = () => { $('frc-box').innerHTML = friction(sk, cm); };
      const drawCar = () => {
        const S = SURFACES[sk];
        drawPic();
        const label = `Toy car on ${S.name}. The distance and the pull are in the table.`;
        $('frc-box').setAttribute('aria-label', label);
        $('frc-desc').textContent = label;
      };
      const renderRows = () => {
        $('frc-rows').innerHTML = Object.entries(results).map(([k, r]) => `<tr><td>${TT.esc(SURFACES[k].name)}</td><td><span data-num>${r.n}</span></td><td><span data-num>${Math.round(r.cm)}</span></td></tr>`).join('');
      };
      const push = () => {
        stopAll();
        const S = SURFACES[sk], target = S.cm;
        cm = 0;
        stopA = anim(1800, t => { cm = target * (1 - (1 - t) * (1 - t)); drawPic(); }, () => {
          cm = target; drawCar(); stopA = null;
          results[sk] = { n: S.n, cm: target }; renderRows();
          $('frc-say').textContent = FORCE_SAY.friction;
        });
      };
      $('frc-surf').onclick = e => {
        const b = e.target.closest('[data-s]'); if (!b) return;
        stopAll(); sk = b.dataset.s; cm = 0; mark('frc-surf', 'data-s', sk); drawCar(); $('frc-say').textContent = '';
      };
      $('frc-push').onclick = push;
      // ---------- Gravity ----------
      const drawGPic = () => { $('frc-gbox').innerHTML = gravity(pk, gn); };
      // The words use the weight the place finally gives, so they never lag behind the picture.
      const describeG = w => {
        const P = PLACES[pk];
        const label = `${P.name}. Mass 6 kg. The weight is in the readout.`;
        $('frc-gbox').setAttribute('aria-label', label);
        $('frc-gdesc').textContent = label + ' ' + P.say;
      };
      const drawG = () => { drawGPic(); describeG(gn); };
      $('frc-place').onclick = e => {
        const b = e.target.closest('[data-p]'); if (!b) return;
        stopAll(); pk = b.dataset.p; mark('frc-place', 'data-p', pk);
        drawGPic(); // the background changes at once; the words use the final weight
        describeG(PLACES[pk].n);
        const from = gn, to = PLACES[pk].n;
        stopA = anim(900, t => { gn = from + (to - from) * ease(t); drawGPic(); }, () => { gn = to; drawG(); stopA = null; });
      };
      // ---------- Spring ----------
      const drawSPic = () => { $('frc-sbox').innerHTML = spring(sg); };
      const drawS = () => {
        drawSPic();
        const L = springLen(sg), label = `Spring. Load ${Math.round(sg)} g. The length and extension are in the readout.`;
        $('frc-sbox').setAttribute('aria-label', label);
        $('frc-sdesc').textContent = label;
      };
      // Dots: extension against load, axes 0 to 500 g and 0 to 10 cm. A straight line once there are three or more.
      const drawGraph = () => {
        const gx = g => 60 + (g / 500) * 420, gy = e => 250 - (e / 10) * 210;
        let line = '';
        if (tried.length >= 3) {
          const n = tried.length, mx = tried.reduce((a, g) => a + g, 0) / n, my = tried.reduce((a, g) => a + g / 50, 0) / n;
          const k = tried.reduce((a, g) => a + (g - mx) * (g / 50 - my), 0) / tried.reduce((a, g) => a + (g - mx) ** 2, 0), b = my - k * mx;
          line = `<path d="M${gx(0)} ${gy(b)}L${gx(500)} ${gy(k * 500 + b)}" stroke="#c92a2a" stroke-width="3" fill="none"/>`;
        }
        const dots = tried.map(g => `<circle cx="${gx(g)}" cy="${gy(g / 50)}" r="6" fill="#1e5fbf" stroke="#14161f" stroke-width="2"/>`).join('');
        const ticks = [0, 100, 200, 300, 400, 500].map(g => tx(gx(g), 270, g, 13)).join('') + [0, 2, 4, 6, 8, 10].map(e => tx(52, gy(e) + 5, e, 13, 'end')).join('');
        // The axis title sits above the top tick (10 cm), with the axis start at y 262 so the two do not touch.
        $('frc-graph').innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 300" role="img" aria-label="Graph of extension against load. Loads tried: ${tried.length ? tried.join(', ') + ' g' : 'none yet'}." style="width:100%;height:auto;display:block;border:2px solid var(--line);border-radius:16px;background:#fbfaf6">`
          + `<path d="M60 40V262H480" fill="none" stroke="#14161f" stroke-width="2"/>` + ticks
          + tx(270, 292, 'Load (g)', 14) + tx(18, 20, 'Extension (cm)', 13, 'start')
          + line + dots + `</svg>`;
      };
      const loadTo = g => {
        stopAll();
        const from = sg;
        stopA = anim(900, t => { sg = from + (g - from) * ease(t); drawSPic(); }, () => {
          sg = g; drawS(); stopA = null;
          if (!tried.includes(g)) tried.push(g);
          drawGraph();
          // The overstretch sentence waits until three different loads have been tried.
          $('frc-ssay').textContent = FORCE_SAY.spring + (tried.length >= 3 ? ' ' + FORCE_SAY.springWarn : '');
        });
      };
      $('frc-loads').onclick = e => { const b = e.target.closest('[data-g]'); if (!b) return; mark('frc-loads', 'data-g', b.dataset.g); loadTo(+b.dataset.g); };
      // ---------- Modes ----------
      const setMode = m => {
        stopAll(); mode = m;
        el.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === m)));
        $('frc-friction').hidden = m !== 'friction'; $('frc-gravity').hidden = m !== 'gravity'; $('frc-spring').hidden = m !== 'spring';
        if (m === 'friction') { sk = 'glass'; cm = 0; results = {}; mark('frc-surf', 'data-s', sk); renderRows(); drawCar(); $('frc-say').textContent = ''; }
        if (m === 'gravity') { pk = 'earth'; gn = 60; mark('frc-place', 'data-p', pk); drawG(); }
        if (m === 'spring') { sg = 0; tried = []; mark('frc-loads', 'data-g', 0); drawS(); drawGraph(); $('frc-ssay').textContent = ''; }
      };
      el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => setMode(b.dataset.m));
      setMode('friction');
      TT.geoQuiz(el, 'pfr', 'forces6', TT.primaryKit);
      TT.parts(el, [{ key: 'old', label: 'Friction, gravity and springs' }, { key: 'mach', label: 'Machines', html: MACH_HTML, mount: machMount }]);
    },
  };
})(globalThis.TT = globalThis.TT || {});
