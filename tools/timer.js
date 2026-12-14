(TT => {
  // Pure logic. A clock state is { dur, used, since }: dur = countdown length (ms), used = ms run before the
  // current stretch, since = timestamp the current stretch began (null when paused). Timestamps, never ticks,
  // so a throttled background tab still keeps the right time.
  const pad = n => String(n).padStart(2, '0');
  TT.tmr = {
    elapsed: (st, now) => st.used + (st.since == null ? 0 : now - st.since),
    left: (st, now) => Math.max(0, st.dur - TT.tmr.elapsed(st, now)),
    // Fraction of the countdown still to go, 1 → 0.
    frac: (st, now) => st.dur > 0 ? TT.tmr.left(st, now) / st.dur : 0,
    // Countdown display: whole seconds rounded UP, so 5:00 shows at the start and 0:00 only at the very end.
    fmt(ms) {
      const s = Math.ceil(Math.max(0, ms) / 1000), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60;
      return (h ? h + ':' + pad(m) : m) + ':' + pad(s % 60);
    },
    // Stopwatch display with hundredths, rounded DOWN: 1:05.32
    fmtWatch(ms) {
      const cs = Math.floor(Math.max(0, ms) / 10), s = Math.floor(cs / 100), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60;
      return (h ? h + ':' + pad(m) : m) + ':' + pad(s % 60) + '.' + pad(cs % 100);
    },
    // Minutes and seconds typed by the teacher → ms, clamped to 1 s … 99 min 59 s.
    toMs: (min, sec) => Math.min(5999, Math.max(1, Math.floor(+min || 0) * 60 + Math.floor(+sec || 0))) * 1000
  };
  const T = TT.tmr;

  TT.tools.timer = {
    name: 'Timer & stopwatch', subject: 'All subjects', level: 'All levels',
    blurb: 'A big draining countdown ring with presets and a gentle chime, plus a stopwatch with laps. Goes full screen for the projector.',
    mount(el) {
      const still = !!(globalThis.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
      const R = 120, C = 2 * Math.PI * R;
      let mode = 'down', st = { dur: 5 * 60000, used: 0, since: null }, laps = [], raf = 0, ac = null, chimed = false;
      const ticks = Array.from({ length: 60 }, (_, i) => {
        const a = i / 60 * 2 * Math.PI, r1 = i % 5 ? 140 : 136, f = v => v.toFixed(1);
        return `<line x1="${f(160 + r1 * Math.sin(a))}" y1="${f(160 - r1 * Math.cos(a))}" x2="${f(160 + 146 * Math.sin(a))}" y2="${f(160 - 146 * Math.cos(a))}" stroke="${i % 5 ? '#c9cede' : '#8a91a6'}" stroke-width="${i % 5 ? 1.5 : 2.5}" stroke-linecap="round"/>`;
      }).join('');
      el.innerHTML = `
      <style>
        .tm-x{border-radius:18px}
        .tm-x:fullscreen{background:var(--bg);padding:28px;overflow:auto;display:flex;flex-direction:column;justify-content:center}
        .tm-x:fullscreen .tm-pic{max-width:min(86vh,900px)}
        .tm-pic{width:100%;max-width:480px;margin:0 auto;display:block}
        .tm-arc{transition:stroke .6s}
        .tm-dig{font:700 64px/1 Fredoka,system-ui,sans-serif;fill:var(--ink);font-variant-numeric:tabular-nums}
        .tm-sub{font:600 15px system-ui,sans-serif;fill:var(--muted);letter-spacing:.08em;text-transform:uppercase}
        .tm-done .tm-glow{animation:tm-pulse 1.1s ease-in-out infinite}
        @keyframes tm-pulse{0%,100%{opacity:.15}50%{opacity:.65}}
        .tm-laps{max-height:220px;overflow:auto;margin:8px 0 0;padding:0;list-style:none;font-variant-numeric:tabular-nums}
        .tm-laps li{display:flex;justify-content:space-between;padding:8px 12px;border-bottom:1px solid var(--line)}
        .tm-laps li.tm-best{color:var(--ok);font-weight:700}
        .tm-laps li.tm-worst{color:var(--red)}
        .tm-in{display:flex;gap:10px;align-items:end;flex-wrap:wrap}
        .tm-in label{margin:0;font-size:14px}
        .tm-in input{width:80px!important;text-align:center;font-size:20px!important}
        @media (prefers-reduced-motion: reduce){.tm-arc{transition:none}.tm-done .tm-glow{animation:none;opacity:.45}}
      </style>
      <div class="tm-x" id="tm-x">
        <div class="seg" id="tm-m"><button data-m="down">Countdown</button><button data-m="up">Stopwatch</button></div>
        <div class="split" style="margin-top:12px">
          <div>
            <svg class="tm-pic" id="tm-svg" viewBox="0 0 320 320" role="img" aria-label="Timer ring">
              <defs>
                <linearGradient id="tm-g-blue" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5f7cf0"/><stop offset="1" stop-color="#5f3dc4"/></linearGradient>
                <linearGradient id="tm-g-amber" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffc83d"/><stop offset="1" stop-color="#e08a00"/></linearGradient>
                <linearGradient id="tm-g-rose" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f06292"/><stop offset="1" stop-color="#c2185b"/></linearGradient>
                <linearGradient id="tm-g-green" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2fbf7f"/><stop offset="1" stop-color="#0b7a4b"/></linearGradient>
                <radialGradient id="tm-g-face" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#eef1f8"/></radialGradient>
                <filter id="tm-f-sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="6" stdDeviation="8" flood-color="#16181f" flood-opacity=".16"/></filter>
              </defs>
              <circle class="tm-glow" cx="160" cy="160" r="152" fill="none" stroke="#d6336c" stroke-width="10" opacity="0"/>
              <circle cx="160" cy="160" r="148" fill="url(#tm-g-face)" filter="url(#tm-f-sh)"/>
              ${ticks}
              <circle cx="160" cy="160" r="${R}" fill="none" stroke="#e4e7f0" stroke-width="20"/>
              <circle class="tm-arc" id="tm-arc" cx="160" cy="160" r="${R}" fill="none" stroke="url(#tm-g-blue)" stroke-width="20" stroke-linecap="round"
                stroke-dasharray="${C.toFixed(2)}" transform="rotate(-90 160 160)"/>
              <circle id="tm-head" r="7" fill="#fff" stroke="#3653d4" stroke-width="3"/>
              <text class="tm-dig" id="tm-dig" x="160" y="178" text-anchor="middle">5:00</text>
              <text class="tm-sub" id="tm-sub" x="160" y="214" text-anchor="middle">ready</text>
            </svg>
          </div>
          <div class="panel">
            <div id="tm-down">
              <div class="chips" id="tm-pre">${[1, 3, 5, 10].map(m => `<button class="chip" data-min="${m}">${m} min</button>`).join('')}</div>
              <div class="tm-in" style="margin-top:10px">
                <span><label for="tm-min">Minutes</label><input id="tm-min" type="number" inputmode="numeric" min="0" max="99" value="5"></span>
                <span><label for="tm-sec">Seconds</label><input id="tm-sec" type="number" inputmode="numeric" min="0" max="59" value="0"></span>
                <button id="tm-set">Set</button>
              </div>
            </div>
            <div class="row" style="margin-top:12px">
              <button class="pri" id="tm-go">Start</button>
              <button id="tm-lap" hidden>Lap</button>
              <button id="tm-rs">Reset</button>
              <button id="tm-fs">Full screen</button>
            </div>
            <div class="row"><label><input type="checkbox" id="tm-snd" checked> Chime when time is up</label></div>
            <ul class="facts" id="tm-f" aria-live="polite"></ul>
            <ol class="tm-laps" id="tm-laps" aria-label="Laps"></ol>
          </div>
        </div>
      </div>`;
      const $ = id => el.querySelector('#' + id);
      const arc = $('tm-arc'), head = $('tm-head'), svg = $('tm-svg');

      // A soft three-note chime (C6, E6, G6) with gentle attack and long fade.
      const chime = () => {
        if (!ac || !$('tm-snd').checked) return;
        const t0 = ac.currentTime;
        [1046.5, 1318.5, 1568].forEach((f, i) => {
          const o = ac.createOscillator(), g = ac.createGain(), t = t0 + i * .22;
          o.type = 'sine'; o.frequency.value = f;
          g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.18, t + .03); g.gain.exponentialRampToValueAtTime(.001, t + 1.4);
          o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 1.5);
        });
      };
      const wakeAudio = () => {
        const A = globalThis.AudioContext || globalThis.webkitAudioContext;
        if (!A) return;
        try { ac = ac || new A(); if (ac.state === 'suspended') ac.resume(); } catch (e) { ac = null; }
      };

      const draw = () => {
        const now = performance.now(), run = st.since != null;
        let f, text, sub;
        if (mode === 'down') {
          const left = T.left(st, now);
          f = T.frac(st, now); text = T.fmt(left);
          sub = left <= 0 ? 'time is up' : run ? 'remaining' : T.elapsed(st, now) ? 'paused' : 'ready';
          arc.setAttribute('stroke', `url(#tm-g-${left <= 0 ? 'rose' : f <= .1 ? 'rose' : f <= .25 ? 'amber' : 'blue'})`);
          svg.classList.toggle('tm-done', left <= 0);
          const gone = st.dur - left;
          $('tm-f').innerHTML = `<li>Set for <b>${T.fmt(st.dur)}</b></li><li><b>${T.fmt(gone)}</b> gone, <b>${T.fmt(left)}</b> left</li><li>The ring shows <b>${Math.round(f * 100)}%</b> of the time still to go</li>`;
        } else {
          const e = T.elapsed(st, now);
          f = (e % 60000) / 60000 || (e ? 1 : 0); text = T.fmtWatch(e);
          sub = run ? 'running' : e ? 'stopped' : 'ready';
          arc.setAttribute('stroke', 'url(#tm-g-green)');
          svg.classList.remove('tm-done');
          $('tm-f').innerHTML = `<li>One lap of the ring = <b>1 minute</b></li><li><b>${laps.length}</b> lap${laps.length === 1 ? '' : 's'} recorded</li>`;
        }
        arc.style.strokeDashoffset = (C * (1 - f)).toFixed(2);
        const a = f * 2 * Math.PI;
        head.setAttribute('cx', (160 + R * Math.sin(a)).toFixed(1)); head.setAttribute('cy', (160 - R * Math.cos(a)).toFixed(1));
        head.setAttribute('stroke', mode === 'up' ? '#0b7a4b' : f <= .1 ? '#d6336c' : f <= .25 ? '#e08a00' : '#3653d4');
        head.style.display = f > 0 ? '' : 'none';
        $('tm-dig').textContent = text; $('tm-dig').style.fontSize = text.length > 7 ? '44px' : '';
        $('tm-sub').textContent = sub;
        $('tm-go').textContent = run ? 'Pause' : T.elapsed(st, now) && !(mode === 'down' && T.left(st, now) <= 0) ? 'Resume' : 'Start';
      };
      const loop = () => {
        raf = 0;
        if (!el.isConnected) { stop(); if (ac) ac.close?.(); return; }
        finish();
        draw();
        if (st.since != null) raf = still ? setTimeout(loop, 250) : requestAnimationFrame(loop);
      };
      // Also called by a one-off timeout, because a background tab pauses requestAnimationFrame and the chime must still sound on time.
      const finish = () => {
        if (!el.isConnected || mode !== 'down' || st.since == null || T.left(st, performance.now()) > 0) return;
        st = { dur: st.dur, used: st.dur, since: null };
        if (!chimed) { chimed = true; chime(); }
        draw();
      };
      let endT = 0;
      const kick = () => { if (mode === 'down') endT = setTimeout(finish, T.left(st, performance.now()) + 20); if (!raf) loop(); };
      const stop = () => { clearTimeout(endT); if (raf) { still ? clearTimeout(raf) : cancelAnimationFrame(raf); raf = 0; } };
      const reset = (dur = st.dur) => { stop(); st = { dur, used: 0, since: null }; laps = []; chimed = false; svg.classList.remove('tm-done'); drawLaps(); draw(); };

      const drawLaps = () => {
        const ls = laps.map((v, i) => v - (laps[i - 1] || 0)), lo = Math.min(...ls), hi = Math.max(...ls);
        $('tm-laps').innerHTML = ls.map((d, i) => `<li class="${ls.length > 1 && d === lo ? 'tm-best' : ls.length > 1 && d === hi ? 'tm-worst' : ''}"><span>Lap ${i + 1}</span><span>${T.fmtWatch(d)}</span><span>${T.fmtWatch(laps[i])}</span></li>`).reverse().join('');
      };
      const setMode = m => {
        mode = m;
        el.querySelectorAll('#tm-m button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m));
        $('tm-down').hidden = m !== 'down'; $('tm-lap').hidden = m !== 'up'; $('tm-laps').hidden = m !== 'up';
        svg.setAttribute('aria-label', m === 'down' ? 'Countdown ring' : 'Stopwatch ring');
        reset(m === 'down' ? T.toMs($('tm-min').value, $('tm-sec').value) : 0);
      };

      el.querySelectorAll('#tm-m button').forEach(b => b.onclick = () => setMode(b.dataset.m));
      el.querySelectorAll('#tm-pre button').forEach(b => b.onclick = () => { $('tm-min').value = b.dataset.min; $('tm-sec').value = 0; reset(T.toMs(b.dataset.min, 0)); });
      $('tm-set').onclick = () => reset(T.toMs($('tm-min').value, $('tm-sec').value));
      ['tm-min', 'tm-sec'].forEach(id => $(id).onchange = () => { if (st.since == null && !T.elapsed(st, performance.now())) reset(T.toMs($('tm-min').value, $('tm-sec').value)); });
      $('tm-go').onclick = () => {
        wakeAudio();
        const now = performance.now();
        if (st.since != null) { st = { dur: st.dur, used: T.elapsed(st, now), since: null }; stop(); draw(); return; }
        if (mode === 'down' && (T.left(st, now) <= 0 || !T.elapsed(st, now))) reset(T.left(st, now) <= 0 ? st.dur : T.toMs($('tm-min').value, $('tm-sec').value));
        st = { ...st, since: performance.now() }; kick();
      };
      $('tm-lap').onclick = () => { if (st.since == null) return; laps.push(T.elapsed(st, performance.now())); drawLaps(); draw(); };
      $('tm-rs').onclick = () => reset(mode === 'down' ? st.dur : 0);
      const box = $('tm-x');
      if (!box.requestFullscreen) $('tm-fs').hidden = true;
      $('tm-fs').onclick = () => document.fullscreenElement ? document.exitFullscreen() : box.requestFullscreen().catch(() => {});
      box.addEventListener('fullscreenchange', () => { $('tm-fs').textContent = document.fullscreenElement === box ? 'Exit full screen' : 'Full screen'; });
      setMode('down');
    }
  };
})(globalThis.TT = globalThis.TT || {});
