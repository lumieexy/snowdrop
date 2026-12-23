(TT => {
  // ---- Pure logic ----
  TT.waveSpeed = (f, lambda) => f * lambda;
  TT.period = f => 1 / f;
  // Sound goes there and back, so halve the total path.
  TT.echoDistance = (v, t) => v * t / 2;
  // Electromagnetic spectrum, long to short wavelength. min/max wavelength in metres.
  TT.EM = [
    { name: 'Radio waves', min: 1e-1, max: 1e5, use: 'Radio and TV broadcasting, communication with ships and aircraft', danger: 'Very large doses can heat body tissue' },
    { name: 'Microwaves', min: 1e-3, max: 1e-1, use: 'Microwave ovens, mobile phones, satellite TV, Wi-Fi', danger: 'Internal heating of body tissue' },
    { name: 'Infrared', min: 7e-7, max: 1e-3, use: 'TV remote controls, thermal imaging, toasters and grills', danger: 'Skin burns' },
    { name: 'Visible light', min: 4e-7, max: 7e-7, use: 'Seeing, photography, optical fibres', danger: 'Very bright light (like lasers) can damage the retina' },
    { name: 'Ultraviolet', min: 1e-8, max: 4e-7, use: 'Sterilising water, detecting fake banknotes, sunbeds', danger: 'Sunburn, skin cancer, eye damage' },
    { name: 'X-rays', min: 1e-11, max: 1e-8, use: 'Medical X-ray images of bones, airport baggage scanners', danger: 'Ionising: damages cells and can cause cancer' },
    { name: 'Gamma rays', min: 1e-16, max: 1e-11, use: 'Killing cancer cells (radiotherapy), sterilising medical equipment', danger: 'Ionising: cell damage, cancer, mutations' }
  ];
  TT.emBand = lambda => TT.EM.find(b => lambda >= b.min && lambda < b.max) || null;
  // ---- Challenge for the wave tab ('wave', numeric) and the EM tab ('em', choices): lv 1 Easy, 2 Medium (unchanged), 3 Hard.
  // Returns {q, ans, good, hint, k, p}; 'em' adds choices (ans = index) and hint(i) for a wrong pick.
  const sup = n => String(n).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]), nice = x => +(+x).toPrecision(6);
  TT.wvMakeQ = (topic, lv) => {
    const P = TT.pick, R = TT.rint;
    if (topic === 'wave') {
      const num = (k, p, q, ans, how) => ({ k, p, q, ans, good: `Correct: ${nice(ans)}. ${how} = ${nice(ans)}.`, hint: `Not yet. ${how}.` });
      if (lv === 1) {
        if (R(0, 1)) { const f = R(2, 5), l = R(1, 3); return num('v', { f, l }, `A wave has frequency ${f} Hz and wavelength ${l} m. Find its speed in m/s.`, f * l, `v = fλ = ${f} × ${l}`); }
        const f = P([2, 4, 5, 10]); return num('T', { f }, `A wave has frequency ${f} Hz. Find its period in s.`, 1 / f, `T = 1/f = 1 ÷ ${f}`);
      }
      if (lv === 2) {
        const f = P([2, 5, 10, 50, 200]), l = P([0.5, 1.5, 2, 3, 4]), k = R(0, 2), ans = [f * l, f, l][k];
        return { k: 'm' + k, ans, q: k === 0 ? `A wave has frequency ${f} Hz and wavelength ${l} m. Find its speed in m/s.` : k === 1 ? `A wave travels at ${f * l} m/s with wavelength ${l} m. Find its frequency in Hz.` : `A wave travels at ${f * l} m/s with frequency ${f} Hz. Find its wavelength in m.`, good: `Correct: ${ans}.`, hint: 'Not yet. Use v = fλ and rearrange: f = v/λ, λ = v/f.' };
      }
      const k = P(['count', 'periodV', 'water', 'sonar', 'crests']);
      if (k === 'count') { const n = P([20, 30, 60]), t = P([4, 5, 10]), l = P([0.5, 2, 3]); return num(k, { n, t, l }, `${n} waves pass a point in ${t} s. The wavelength is ${l} m. Find the speed of the waves in m/s.`, n / t * l, `f = ${n} ÷ ${t} = ${nice(n / t)} Hz, then v = fλ = ${nice(n / t)} × ${l}`); }
      if (k === 'periodV') { const T = P([0.02, 0.05, 0.1, 0.25]), l = P([0.5, 1.5, 2, 3]); return num(k, { T, l }, `A wave has a period of ${T} s and a wavelength of ${l} m. Find its speed in m/s.`, l / T, `f = 1/T = ${nice(1 / T)} Hz, then v = fλ = ${nice(1 / T)} × ${l}`); }
      if (k === 'water') { const f = P([250, 500, 750, 1000]); return num(k, { f }, `A sound has wavelength ${nice(330 / f)} m in air, where sound travels at 330 m/s. It passes into water, where sound travels at 1500 m/s. Find its wavelength in water, in m.`, 1500 / f, `The frequency stays the same: f = 330 ÷ ${nice(330 / f)} = ${f} Hz, then λ = 1500 ÷ ${f}`); }
      if (k === 'sonar') { const t = P([0.4, 0.6, 0.8, 1.2, 2]); return num(k, { t }, `A ship's sonar pulse returns from the sea bed ${t} s after it is sent. Sound travels at 1500 m/s in sea water. How deep is the sea, in m?`, 1500 * t / 2, `The pulse goes down and back, so depth = v × t ÷ 2 = 1500 × ${t} ÷ 2`); }
      const c = P([3, 4, 5, 6]), d = (c - 1) * P([1.5, 2, 3]), f = P([2, 3, 5]); return num(k, { c, d, f }, `The distance from the 1st crest to the ${c}${c === 3 ? 'rd' : 'th'} crest of a water wave is ${d} m. The frequency is ${f} Hz. Find the speed of the wave in m/s.`, d / (c - 1) * f, `From crest 1 to crest ${c} is ${c - 1} wavelengths, so λ = ${d} ÷ ${c - 1} = ${nice(d / (c - 1))} m, then v = fλ = ${f} × ${nice(d / (c - 1))}`);
    }
    // EM spectrum: choices are band names
    const names = TT.EM.map(b => b.name), opts = (i, n) => TT.shuffle([i, ...TT.shuffle(names.map((_, j) => j).filter(j => j !== i)).slice(0, n - 1)]);
    const mc = (k, q, order, i, good) => ({ k, q, choices: order.map(j => names[j]), ans: order.indexOf(i), good, hint: j => `No, that is not ${names[order[j]].toLowerCase()}. Try again.` });
    if (lv === 1) { const i = R(0, 6), o = opts(i, 3); return { ...mc('use', `Which EM wave is used for: ${TT.EM[i].use.split(',')[0].toLowerCase()}?`, o, i, 'Correct!'), hint: j => `No, that is ${names[o[j]]}.` }; }
    if (lv === 2) { const i = R(0, 6), useQ = R(0, 1), q = TT.EM[i], o = opts(i, 4); return { ...mc('m', useQ ? `Which EM wave is used for: ${q.use.split(',')[0].toLowerCase()}?` : `Which EM wave can cause: ${q.danger.split(',')[0].toLowerCase()}?`, o, i, 'Correct!'), hint: () => `No, that is ${q.name}.` }; }
    const k = P(['lam', 'freq', 'order', 'same']);
    if (k === 'lam' || k === 'freq') {
      const i = R(0, 6), b = TT.EM[i]; let lam, e, m;
      do { e = R(Math.floor(Math.log10(b.min)), Math.ceil(Math.log10(b.max))); m = R(1, 9); lam = m * 10 ** e; } while (TT.emBand(lam) !== b || TT.emBand(lam * 1.25) !== b || TT.emBand(lam / 1.25) !== b);
      const sci = x => { const [m, e] = x.toExponential(0).split('e'); return (m === '1' ? '' : m + ' × ') + '10' + sup(+e); };   // 4e-7 → 4 × 10⁻⁷
      if (k === 'lam') return mc(k, `An EM wave has a wavelength of ${m} × 10${sup(e)} m. Which part of the spectrum is it?`, opts(i, 4), i, `Correct: ${b.name}, wavelengths from about ${sci(b.min)} m to ${sci(b.max)} m.`);
      const [fm, fe] = (3e8 / lam).toExponential(1).split('e'), f = +(fm + 'e' + fe);
      return { ...mc(k, `An EM wave has a frequency of ${fm} × 10${sup(+fe)} Hz. Which part of the spectrum is it? (c = 3 × 10⁸ m/s)`, opts(i, 4), i, `Correct: λ = c ÷ f = ${(3e8 / f).toExponential(2).replace(/e(.+)/, (_, x) => ' × 10' + sup(+x))} m, which is ${b.name.toLowerCase()}.`), p: { f } };
    }
    if (k === 'order') {
      const right = 'Radio, infrared, ultraviolet, gamma', wrong = ['Gamma, ultraviolet, infrared, radio', 'Infrared, radio, gamma, ultraviolet', 'Radio, ultraviolet, infrared, gamma'], o = TT.shuffle([right, ...wrong]);
      return { k, q: 'Which list is in order of increasing frequency?', choices: o, ans: o.indexOf(right), good: 'Correct: frequency rises from radio to gamma (and wavelength falls).', hint: () => 'Not yet. Frequency rises along radio, microwaves, infrared, visible, ultraviolet, X-rays, gamma.' };
    }
    const right = 'Their speed in a vacuum', o = TT.shuffle([right, 'Their frequency', 'Their wavelength', 'Whether they are ionising']);
    return { k, q: 'What do all electromagnetic waves have in common?', choices: o, ans: o.indexOf(right), good: 'Correct: all EM waves are transverse and travel at 3 × 10⁸ m/s in a vacuum.', hint: () => 'Not yet. Frequency and wavelength change across the spectrum, and only UV, X-rays and gamma are ionising.' };
  };
  TT.wvCheck = (Q, v) => Q.choices ? +v === Q.ans : Math.abs(parseFloat(v) - Q.ans) < 1e-6 * Math.max(1, Q.ans) + 1e-9;

  TT.tools.waves = {
    name: 'Waves & sound', subject: 'Physics', level: 'Sec 3–4',
    blurb: 'Animate transverse and longitudinal waves, change amplitude, wavelength and frequency, hear pitch and loudness, work out echoes and explore the EM spectrum.',
    mount(el) {
      const still = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      el.innerHTML = `<style>
        .wv-svg{width:100%;display:block;border:2px solid var(--line);border-radius:16px;background:var(--soft);color:var(--ink)}
        .wv-svg .ax{stroke:currentColor;stroke-width:1.5;fill:none;opacity:.5}.wv-svg .w{stroke:var(--blue);stroke-width:3;fill:none}.wv-svg .t{font:700 12px Nunito,sans-serif;fill:currentColor}
        .wv-em{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}.wv-em button{min-height:64px;padding:4px;font-size:13px;border-radius:10px;color:#14161f;border-color:#14161f}
      </style>
      <div class="seg" role="group" aria-label="Topic">${[['wave', 'Wave model'], ['sound', 'Pitch & loudness'], ['echo', 'Echoes'], ['em', 'EM spectrum']].map(([k, t]) => `<button data-k="${k}">${t}</button>`).join('')}</div><div id="wv-body"></div>`;
      const $ = id => el.querySelector('#' + id), body = $('wv-body'), f2 = x => +(+x).toFixed(2);
      let run = 0;
      const sl = (s, k, l, mn, mx, st, u) => `<label for="wv-${k}">${l} = <b id="wv-${k}v">${s[k]}</b> ${u}</label><input type="range" id="wv-${k}" min="${mn}" max="${mx}" step="${st}" value="${s[k]}">`;
      const bind = (s, keys, after) => keys.forEach(k => $('wv-' + k).oninput = e => { s[k] = +e.target.value; $('wv-' + k + 'v').textContent = s[k]; after(); });
      const loop = (tok, step) => { let last = performance.now(); const go = now => { if (!el.isConnected || tok !== run) return; step(Math.min(0.05, (now - last) / 1000)); last = now; requestAnimationFrame(go); }; requestAnimationFrame(go); };
      const playRow = `<div class="row"><button id="wv-p" class="pri"></button>${TT.speedRow()}</div>`;
      // Wave tab only: dragging the scrub pauses and sets the moment within one cycle (0 to 1 of the period).
      const waveRow = `<div class="row"><button id="wv-p" class="pri"></button>${TT.speedRow()}</div><label for="wv-scrub">Drag to any point in one cycle</label><input type="range" id="wv-scrub" min="0" max="1" step="0.01" value="0">`;

      const wave = tok => {
        const s = { A: 2, lam: 4, f: 0.5, kind: 'trans' }; let t = 0, play = !still;
        body.innerHTML = `<div class="split"><svg id="wv-s" class="wv-svg" viewBox="0 0 520 260" role="img" aria-label="Animated wave"></svg>
          <div class="panel"><div class="seg" role="group" aria-label="Wave type"><button data-w="trans">Transverse</button><button data-w="long">Longitudinal</button></div>
          ${sl(s, 'A', 'Amplitude', 0.5, 3, 0.5, 'cm')}${sl(s, 'lam', 'Wavelength λ', 2, 8, 0.5, 'm')}${sl(s, 'f', 'Frequency f', 0.1, 2, 0.1, 'Hz')}${waveRow}
          <div class="big" id="wv-big"></div><ul class="facts" id="wv-w" aria-live="polite"></ul>
          <div class="card"><b>Challenge</b><p id="wv-q">Press New challenge.</p><label for="wv-a">Answer</label><input id="wv-a" inputmode="decimal" autocomplete="off"><div class="row"><button class="pri" id="wv-new">New challenge</button>${TT.levelSel('wv')}<button id="wv-chk">Check</button></div><p id="wv-r" aria-live="polite"></p></div></div></div>`;
        const px = 20, W = 480, span = 24, X = x => px + x / span * W; // 24 m shown
        const draw = () => {
          const k = 2 * Math.PI / s.lam, w = 2 * Math.PI * s.f, ph = x => k * x - w * t, a = s.A * 14;
          let g = `<line x1="${px}" y1="130" x2="${px + W}" y2="130" class="ax"/>`;
          if (s.kind === 'trans') {
            let d = ''; for (let x = 0; x <= span; x += 0.1) d += (x ? 'L' : 'M') + X(x).toFixed(1) + ' ' + (130 - a * Math.sin(ph(x))).toFixed(1);
            g += `<path d="${d}" class="w"/>`;
            // One marked particle only moves up and down.
            g += `<circle cx="${X(6)}" cy="${130 - a * Math.sin(ph(6))}" r="7" style="fill:var(--red)"/>`;
            // Wavelength marker between two crests.
            const c0 = ((w * t + Math.PI / 2) / k % s.lam + s.lam) % s.lam;
            g += `<path d="M${X(c0)} 40 L${X(c0 + s.lam)} 40" style="stroke:var(--ok);stroke-width:3"/><text x="${(X(c0) + X(c0 + s.lam)) / 2}" y="34" class="t" style="text-anchor:middle">λ = ${s.lam} m</text>`;
            g += `<path d="M${px + W - 10} 130 V${130 - a}" style="stroke:var(--red);stroke-width:2"/><text x="${px + W - 14}" y="${130 - a / 2}" class="t" style="text-anchor:end">A</text>`;
          } else {
            for (let i = 0; i < 160; i++) { const x0 = i * span / 160, dx = s.A * 0.15 * Math.sin(ph(x0)); g += `<line x1="${X(x0 + dx)}" y1="70" x2="${X(x0 + dx)}" y2="190" style="stroke:${i === 40 ? 'var(--red)' : 'var(--blue)'};stroke-width:${i === 40 ? 4 : 2}"/>`; }
            const c0 = ((w * t) / k % s.lam + s.lam) % s.lam;
            g += `<text x="${X(c0)}" y="212" class="t" style="text-anchor:middle">C</text><text x="${X(c0 + s.lam / 2)}" y="212" class="t" style="text-anchor:middle">R</text><text x="${px}" y="240" class="t">C = compression (close together), R = rarefaction (spread out)</text>`;
          }
          $('wv-s').innerHTML = g;
          el.querySelectorAll('[data-w]').forEach(b => b.setAttribute('aria-pressed', b.dataset.w === s.kind));
          $('wv-p').textContent = play ? '❚❚ Pause' : '▶ Play';
          $('wv-scrub').value = (((t * s.f) % 1) + 1) % 1;
          $('wv-big').innerHTML = `v = fλ = ${s.f} × ${s.lam} = <span data-num>${f2(TT.waveSpeed(s.f, s.lam))}</span> m/s`;
          $('wv-w').innerHTML = [`Period T = 1/f = 1 ÷ ${s.f} = <span data-num>${f2(TT.period(s.f))}</span> s (time for one complete wave)`,
            s.kind === 'trans' ? 'Transverse: the particles vibrate at 90° to the direction the wave travels (like light and water waves). Watch the red particle: it only moves up and down.' : 'Longitudinal: the particles vibrate along the direction the wave travels (like sound). Watch the red line: it moves back and forth, never along with the wave.',
            'The wave carries energy from left to right, but the particles do not travel with it.', 'Amplitude does not change the speed. Doubling f halves λ if the speed stays the same.'].map(x => `<li>${x}</li>`).join('');
        };
        bind(s, ['A', 'lam', 'f'], draw);
        el.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { s.kind = b.dataset.w; draw(); });
        $('wv-p').onclick = () => { play = !play; draw(); };
        $('wv-scrub').oninput = e => { play = false; t = +e.target.value / s.f; draw(); };
        let ans = null;
        let Q = null;
        $('wv-new').onclick = () => { Q = TT.wvMakeQ('wave', TT.level('wv')); $('wv-q').textContent = Q.q; $('wv-r').textContent = ''; $('wv-a').value = ''; };
        $('wv-chk').onclick = () => { if (!Q) return; const ok = TT.wvCheck(Q, $('wv-a').value); $('wv-r').className = ok ? 'ok' : 'bad'; $('wv-r').textContent = ok ? Q.good : Q.hint; };
        loop(tok, dt => { if (play) { t += dt * (TT.speed || 1); draw(); } });
        draw();
      };

      const sound = () => {
        const s = { f: 440, A: 3 }; let ctx = null;
        body.innerHTML = `<div class="split"><svg id="wv-s" class="wv-svg" viewBox="0 0 520 260" role="img" aria-label="Sound trace on an oscilloscope"></svg>
          <div class="panel">${sl(s, 'f', 'Frequency (pitch)', 100, 2000, 10, 'Hz')}${sl(s, 'A', 'Amplitude (loudness)', 1, 5, 1, '')}<div class="row"><button id="wv-play" class="pri">🔊 Play 1 second</button></div><ul class="facts" id="wv-w"></ul></div></div>`;
        const draw = () => {
          // Screen shows 10 ms, like an oscilloscope.
          let d = ''; for (let i = 0; i <= 480; i++) { const t = i / 480 * 0.01; d += (i ? 'L' : 'M') + (20 + i) + ' ' + (130 - s.A * 20 * Math.sin(2 * Math.PI * s.f * t)).toFixed(1); }
          let gr = ''; for (let i = 0; i <= 10; i++) gr += `<line x1="${20 + i * 48}" y1="20" x2="${20 + i * 48}" y2="240" class="ax" style="opacity:.15"/>`;
          $('wv-s').innerHTML = gr + `<line x1="20" y1="130" x2="500" y2="130" class="ax"/><path d="${d}" class="w"/><text x="24" y="254" class="t">10 ms across (1 ms per square)</text>`;
          $('wv-w').innerHTML = [`${s.f} Hz = ${s.f} waves each second; <span data-num>${f2(s.f / 100)}</span> waves fit on this 10 ms screen.`, 'Higher frequency = higher <b>pitch</b> (waves closer together).', 'Bigger amplitude = <b>louder</b> sound (taller waves).',
            `Humans hear about 20 Hz to 20 000 Hz. Above 20 000 Hz is ultrasound. In air sound travels at about 330 m/s, so λ = 330 ÷ ${s.f} = <span data-num>${f2(330 / s.f)}</span> m.`].map(x => `<li>${x}</li>`).join('');
        };
        bind(s, ['f', 'A'], draw);
        $('wv-play').onclick = () => {
          const AC = globalThis.AudioContext || globalThis.webkitAudioContext; if (!AC) return;
          ctx = ctx || new AC(); const o = ctx.createOscillator(), g = ctx.createGain(), n = ctx.currentTime;
          o.frequency.value = s.f; g.gain.setValueAtTime(0.04 * s.A, n); g.gain.exponentialRampToValueAtTime(0.0001, n + 1);
          o.connect(g).connect(ctx.destination); o.start(n); o.stop(n + 1);
        };
        draw();
      };

      const echo = tok => {
        const s = { t: 2, v: 330 }; let p = 0, play = !still;
        body.innerHTML = `<div class="split"><svg id="wv-s" class="wv-svg" viewBox="0 0 520 200" role="img" aria-label="A clap echoing off a cliff"></svg>
          <div class="panel">${sl(s, 't', 'Time until the echo is heard', 0.2, 4, 0.1, 's')}${sl(s, 'v', 'Speed of sound', 300, 1500, 10, 'm/s')}<p class="note">Air ≈ 330 m/s, water ≈ 1500 m/s.</p>${playRow}<ol class="steps" id="wv-w"></ol></div></div>`;
        const draw = () => {
          const d = TT.echoDistance(s.v, s.t), cx = 470, x = p < .5 ? 60 + (cx - 60) * p * 2 : cx - (cx - 60) * (p - .5) * 2;
          $('wv-s').innerHTML = `<rect x="${cx}" y="20" width="50" height="170" style="fill:currentColor;opacity:.35"/><circle cx="50" cy="120" r="10" style="fill:currentColor"/><rect x="44" y="130" width="12" height="40" style="fill:currentColor"/>
            <path d="M${x} 90 a24 24 0 0 ${p < .5 ? 1 : 0} 0 50" style="stroke:var(--blue);stroke-width:4;fill:none"/><line x1="50" y1="185" x2="${cx}" y2="185" class="ax" style="opacity:1"/><text x="260" y="180" class="t" style="text-anchor:middle">${f2(d)} m</text>`;
          $('wv-p').textContent = play ? '❚❚ Pause' : '▶ Play';
          $('wv-w').innerHTML = [`The sound goes to the cliff <b>and back</b>, so it travels 2d.`, `<code>2d = v × t = ${s.v} × ${s.t} = <span data-num>${f2(s.v * s.t)}</span> m</code>`, `<code>d = <span data-num>${f2(s.v * s.t)}</span> ÷ 2 = <span data-num>${f2(TT.echoDistance(s.v, s.t))}</span> m</code>`, 'Ships use this with ultrasound (sonar) to find the depth of the sea.'].map(x => `<li>${x}</li>`).join('');
        };
        bind(s, ['t', 'v'], () => { p = 0; draw(); });
        $('wv-p').onclick = () => { play = !play; draw(); };
        loop(tok, dt => { if (play) { p = (p + dt * (TT.speed || 1) / Math.max(1.5, s.t)) % 1; draw(); } });
        draw();
      };

      const em = () => {
        const cols = ['#e8590c', '#f08c00', '#e03131', 'linear-gradient(90deg,#f03e3e,#fab005,#40c057,#228be6,#7048e8)', '#9775fa', '#74c0fc', '#63e6be'];
        body.innerHTML = `<div class="panel wide"><p class="note">Long wavelength, low frequency ← → short wavelength, high frequency. All EM waves are transverse and travel at 3 × 10⁸ m/s in a vacuum.</p>
          <div class="wv-em">${TT.EM.map((b, i) => `<button data-b="${i}" style="background:${cols[i]}">${b.name}</button>`).join('')}</div><div class="card" id="wv-c"></div>
          <div class="card"><b>Challenge</b><p id="wv-q">Press New challenge.</p><div class="row" id="wv-opts"></div><div class="row"><button class="pri" id="wv-new">New challenge</button>${TT.levelSel('wv')}</div><p id="wv-r" aria-live="polite"></p></div></div>`;
        const pick = i => {
          const b = TT.EM[i], sci = x => { const e = Math.floor(Math.log10(x)); return `10<sup>${e}</sup>`; };
          el.querySelectorAll('[data-b]').forEach(x => x.setAttribute('aria-pressed', x.dataset.b == i));
          $('wv-c').innerHTML = `<b>${b.name}</b><ul class="facts"><li>Wavelength: about ${sci(b.min)} m to ${sci(b.max)} m</li><li>Frequency: about ${sci(3e8 / b.max)} Hz to ${sci(3e8 / b.min)} Hz (f = c ÷ λ)</li><li><b>Uses:</b> ${b.use}</li><li><b class="bad">Dangers:</b> ${b.danger}</li></ul>`;
        };
        el.querySelectorAll('[data-b]').forEach(b => b.onclick = () => pick(+b.dataset.b));
        $('wv-new').onclick = () => {
          const Q = TT.wvMakeQ('em', TT.level('wv'));
          $('wv-q').textContent = Q.q; $('wv-r').textContent = '';
          $('wv-opts').innerHTML = Q.choices.map((c, j) => `<button data-o="${j}">${TT.esc(c)}</button>`).join('');
          $('wv-opts').querySelectorAll('button').forEach(b => b.onclick = () => { const ok = TT.wvCheck(Q, b.dataset.o); $('wv-r').className = ok ? 'ok' : 'bad'; $('wv-r').textContent = ok ? Q.good : Q.hint(+b.dataset.o); });
        };
        pick(3);
      };

      const M = { wave, sound, echo, em }, tabs = el.querySelectorAll('.seg[aria-label=Topic] button');
      const show = k => { run++; tabs.forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); M[k](run); };
      tabs.forEach(b => b.onclick = () => show(b.dataset.k));
      show('wave');
    }
  };

  // Printable worksheet question (worksheet.js): choice questions keep their options; number answers get the unit asked for, then the working.
  const wsNum = (q, x) => { const m = q.match(/to (\d) (d\.p|s\.f)\./), v = m ? (m[2] === 'd.p' ? (+x).toFixed(m[1]) : String(+(+x).toPrecision(m[1]))) : String(+(+x).toPrecision(4)); return v.replace(/^-/, '−'); }; // keep the rounding the question asks for
  TT.qmakers.waves = { make: lv => { const c = TT.wvMakeQ(TT.pick(['wave', 'em']), lv); if (c.choices) return { q: c.q, a: c.choices[c.ans], choices: c.choices };
    const u = (c.q.match(/ in (m\/s|m|s|Hz)[.?]$/) || [])[1], w = c.good.replace(/^Correct[.:!]?\s*/, '').replace(/^[\d.]+\.\s*/, '');
    return { q: c.q, a: `${wsNum(c.q, c.ans)}${u ? ' ' + u : ''}` + (w ? ' — ' + w : '') }; } };
})(globalThis.TT = globalThis.TT || {});
