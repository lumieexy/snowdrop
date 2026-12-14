(TT => {
  // Pure logic. counts = { red, amber, green }. Percentages are whole numbers that add up to exactly 100
  // (largest remainder), and are all 0 when nobody has voted yet.
  const KEYS = ['red', 'amber', 'green'];
  TT.xt = {
    summary(counts) {
      const v = KEYS.map(k => Math.max(0, Math.floor(counts[k] || 0))), total = v.reduce((a, b) => a + b, 0), pct = {};
      if (!total) { KEYS.forEach(k => pct[k] = 0); return { total, pct }; }
      const raw = v.map(x => x * 100 / total), f = raw.map(Math.floor);
      let left = 100 - f.reduce((a, b) => a + b, 0);
      raw.map((x, i) => [x - f[i], i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).forEach(([, i]) => { if (left-- > 0) f[i]++; });
      KEYS.forEach((k, i) => pct[k] = f[i]);
      return { total, pct };
    },
    // A short reading of the result for the teacher.
    advice(counts) {
      const { total, pct } = TT.xt.summary(counts);
      if (!total) return 'Tap a light for each pupil to count the class.';
      if (pct.red >= 30) return `${pct.red}% are stuck: reteach the key idea before moving on.`;
      const unsure = total - (counts.green || 0);
      if (pct.green >= 70) return `${pct.green}% have got it: ready to move on.` + (unsure ? ` Check in with the ${unsure} who ${unsure === 1 ? 'is' : 'are'} not sure yet.` : '');
      return 'A mixed picture: pair green pupils with amber ones, and take the red group for a quick recap.';
    }
  };
  const X = TT.xt;
  const PROMPTS = ['What is one thing you learnt today?', 'Which step was the hardest, and why?', 'Explain today\'s idea to a friend in one sentence.',
    'Write one question you still have.', 'Solve one more like today\'s and show your working.', 'Where could you use this outside school?'];
  const LIGHTS = [['red', "I'm stuck", '#ff6b6b', '#c92a2a'], ['amber', 'Getting there', '#ffd43b', '#e08a00'], ['green', "I've got it", '#51cf66', '#0b7a4b']];

  TT.tools.exitticket = {
    name: 'Exit ticket', subject: 'All subjects', level: 'All levels',
    blurb: 'End the lesson with a question, a red-amber-green self-check you count by tapping, and a 3-2-1 reflection; big display mode for the projector.',
    mount(el) {
      const still = !!(globalThis.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
      const counts = { red: 3, amber: 7, green: 14 };
      el.innerHTML = `
      <style>
        .xt-x{border-radius:18px}
        .xt-x:fullscreen{background:var(--bg);padding:32px;overflow:auto}
        .xt-q{font:600 24px/1.3 Fredoka,system-ui,sans-serif;color:var(--ink);margin:4px 0 12px;white-space:pre-wrap}
        .xt-lights{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
        .xt-l{display:flex;flex-direction:column;align-items:center;gap:4px;padding:10px 6px 12px;border-radius:18px;border:1px solid var(--line);background:#fff;cursor:pointer;touch-action:manipulation}
        .xt-l svg{width:min(120px,100%);display:block;transition:transform .15s}
        .xt-l:active svg{transform:scale(.94)}
        .xt-l .xt-n{font:700 34px/1 Fredoka,system-ui,sans-serif;color:var(--ink);font-variant-numeric:tabular-nums}
        .xt-l .xt-p{font-size:14px;color:var(--muted)}
        .xt-l b{font-size:15px}
        .xt-flash .xt-halo{animation:xt-flash .5s ease-out}
        @keyframes xt-flash{0%{opacity:.9;transform:scale(.8)}100%{opacity:0;transform:scale(1.35)}}
        .xt-halo{opacity:0;transform-box:fill-box;transform-origin:center}
        .xt-undo{min-height:44px;font-size:13px}
        .xt-bar{display:flex;height:30px;border-radius:999px;overflow:hidden;background:#eef1f6;margin:12px 0 6px;box-shadow:inset 0 1px 3px rgba(22,24,31,.12)}
        .xt-bar div{transition:width .5s cubic-bezier(.3,1.1,.5,1);color:#fff;font:700 13px/30px system-ui,sans-serif;text-align:center;white-space:nowrap;overflow:hidden}
        .xt-321{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
        .xt-321 section{background:var(--soft);border:1px solid var(--line);border-radius:16px;padding:10px}
        .xt-321 h4{display:flex;align-items:center;gap:8px;margin:0 0 6px;font-size:15px}
        .xt-321 h4 span{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;color:#fff;font:700 17px Fredoka,system-ui,sans-serif;flex:none}
        .xt-321 textarea{width:100%;min-height:80px;font-size:14px!important}
        .xt-big .xt-edit{display:none}
        .xt-big .xt-q{font-size:clamp(28px,4.2vw,54px);text-align:center;margin:10px 0 24px}
        .xt-big .xt-l svg{width:min(200px,100%)}
        .xt-big .xt-l .xt-n{font-size:56px}
        .xt-big .xt-l b{font-size:22px}
        .xt-big .xt-321 h4{font-size:22px}
        @media (max-width:640px){.xt-321{grid-template-columns:1fr}}
        @media (prefers-reduced-motion: reduce){.xt-bar div,.xt-l svg{transition:none}.xt-flash .xt-halo{animation:none}}
      </style>
      <div class="xt-x" id="xt-x">
        <div class="row"><button class="pri" id="xt-big">Big display</button><button id="xt-rs">Clear votes</button></div>
        <div class="xt-edit card tt-teacher">
          <label for="xt-qin">Exit question</label>
          <textarea id="xt-qin" style="width:100%;min-height:64px">Explain why 3/4 is bigger than 2/3. Use a picture or common denominators.</textarea>
          <div class="chips" id="xt-pr" aria-label="Starter prompts">${PROMPTS.map((p, i) => `<button class="chip" data-i="${i}">${TT.esc(p)}</button>`).join('')}</div>
        </div>
        <p class="xt-q" id="xt-q" aria-live="polite"></p>
        <h3 style="margin:8px 0">How confident do you feel? <small>Tap a light once for each pupil.</small></h3>
        <div class="xt-lights">${LIGHTS.map(([k, lab, c1, c2]) => `
          <div>
            <button class="xt-l" id="xt-b-${k}" aria-label="Add one to ${lab}">
              <svg viewBox="0 0 120 120" aria-hidden="true">
                <defs>
                  <radialGradient id="xt-g-${k}" cx=".38" cy=".34" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".22" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient>
                  <linearGradient id="xt-g-case-${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3f52"/><stop offset="1" stop-color="#16181f"/></linearGradient>
                  <filter id="xt-f-${k}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="6"/></filter>
                </defs>
                <circle class="xt-halo" cx="60" cy="60" r="50" fill="${c1}" filter="url(#xt-f-${k})"/>
                <circle cx="60" cy="60" r="52" fill="url(#xt-g-case-${k})"/>
                <circle cx="60" cy="60" r="42" fill="url(#xt-g-${k})"/>
                <ellipse cx="48" cy="40" rx="16" ry="9" fill="#fff" opacity=".35" transform="rotate(-25 48 40)"/>
              </svg>
              <b>${lab}</b><span class="xt-n" id="xt-n-${k}">0</span><span class="xt-p" id="xt-p-${k}">0%</span>
            </button>
            <button class="xt-undo xt-edit" id="xt-u-${k}" style="width:100%;margin-top:6px" aria-label="Take one off ${lab}">−1</button>
          </div>`).join('')}
        </div>
        <div class="xt-bar" id="xt-bar" role="img" aria-label="Class split">${LIGHTS.map(([k, , , c]) => `<div id="xt-s-${k}" style="background:${c};width:0"></div>`).join('')}</div>
        <p id="xt-say" aria-live="polite"></p>
        <h3 style="margin:16px 0 8px">3-2-1 reflection</h3>
        <div class="xt-321">
          ${[[3, 'things I learnt today', '#3653d4'], [2, 'things I found interesting', '#5f3dc4'], [1, 'question I still have', '#d6336c']].map(([n, t, c]) =>
            `<section><h4><span style="background:${c}">${n}</span>${t}</h4><label class="xt-edit" for="xt-r${n}" style="font-size:13px;margin:0">Notes from the class</label><textarea class="xt-edit" id="xt-r${n}" placeholder="Jot what pupils say…"></textarea></section>`).join('')}
        </div>
        <p class="note xt-edit">Nothing is saved: votes and notes clear when you close this tool.</p>
      </div>`;
      const $ = id => el.querySelector('#' + id);
      const box = $('xt-x');
      const draw = () => {
        const { total, pct } = X.summary(counts);
        LIGHTS.forEach(([k]) => {
          $('xt-n-' + k).textContent = counts[k];
          $('xt-p-' + k).textContent = pct[k] + '%';
          const s = $('xt-s-' + k); s.style.width = pct[k] + '%'; s.textContent = pct[k] >= 8 ? pct[k] + '%' : '';
        });
        $('xt-bar').setAttribute('aria-label', `Class split: ${pct.red}% stuck, ${pct.amber}% getting there, ${pct.green}% got it, out of ${total}`);
        $('xt-say').textContent = (total ? `${total} pupil${total === 1 ? '' : 's'} answered. ` : '') + X.advice(counts);
      };
      const showQ = () => { $('xt-q').textContent = $('xt-qin').value.trim() || 'Type your exit question above.'; };
      LIGHTS.forEach(([k]) => {
        $('xt-b-' + k).onclick = () => {
          counts[k]++; draw();
          if (still) return;
          const b = $('xt-b-' + k); b.classList.remove('xt-flash'); b.getBoundingClientRect(); b.classList.add('xt-flash');
        };
        $('xt-u-' + k).onclick = () => { counts[k] = Math.max(0, counts[k] - 1); draw(); };
      });
      el.querySelectorAll('#xt-pr button').forEach(b => b.onclick = () => { $('xt-qin').value = PROMPTS[+b.dataset.i]; showQ(); });
      $('xt-qin').oninput = showQ;
      $('xt-rs').onclick = () => { LIGHTS.forEach(([k]) => counts[k] = 0); draw(); };
      const setBig = on => {
        box.classList.toggle('xt-big', on);
        $('xt-big').textContent = on ? 'Exit big display' : 'Big display';
        $('xt-big').setAttribute('aria-pressed', on);
      };
      $('xt-big').onclick = () => {
        const on = !box.classList.contains('xt-big');
        setBig(on);
        if (on && box.requestFullscreen && !document.fullscreenElement) box.requestFullscreen().catch(() => {});
        if (!on && document.fullscreenElement === box) document.exitFullscreen();
      };
      // Leaving full screen with Esc also leaves big display.
      box.addEventListener('fullscreenchange', () => { if (document.fullscreenElement !== box) setBig(false); });
      showQ(); draw();
    }
  };
})(globalThis.TT = globalThis.TT || {});
