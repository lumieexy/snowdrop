// Emails and reports (English, P5 to Sec 4): build an email in order, change its tone, and find what is missing.
// Content (tasks, tones, gaps) is in tools/english-kit.js. Nothing is typed, saved or sent.
(TT => {
  TT.tools.emailreport = {
    name: 'Emails and reports', subject: 'English', level: 'P5–Sec 4', blurb: 'Put an email or report in order, change its tone and find what is missing.',
    mount(el) {
      const { TASKS, TONES, GAPS } = TT.englishKit;
      let mode = 'build', ti = 0, order = [], done = 0, pl = null, tone = { i: 0, side: 0, changed: false }, tok = 0, gi = 0, gAdded = false, gHit = null, gMsg = '', gMarks = {};
      el.innerHTML = `<div class="split"><div>
        <div class="seg" role="group" aria-label="Topic"><button data-m="build" aria-pressed="true">Build it</button><button data-m="tone" aria-pressed="false">Change the tone</button><button data-m="gaps" aria-pressed="false">What is missing?</button></div>
        <div id="eb-wrap">
          <div class="seg" role="group" aria-label="Task" id="eb-tasks">${TASKS.map((t, i) => `<button data-t="${i}" aria-pressed="${i === 0}">${TT.esc(t.name)}</button>`).join('')}</div>
          <p id="eb-task"></p><p class="note" id="eb-reader"></p>
          <div class="card" id="eb-email" style="min-height:4em;display:grid;gap:8px"></div>
          <div class="row" id="eb-shuf"></div>
          <p id="eb-msg" aria-live="polite"></p>
          <div class="row"><button id="eb-show">Show me</button><button id="eb-again">Start again</button></div>
          <div id="eb-ctl" hidden>${TT.geoControls('ep')}</div>
          <p id="eb-cap" aria-live="polite"></p>
        </div>
        <div id="et-wrap" hidden>
          <p class="note" id="et-count"></p>
          <p id="et-label"></p>
          <div class="card" id="et-sent" aria-live="polite" style="min-height:3em"></div>
          <div class="row" id="et-sides"><button data-side="0" aria-pressed="true">To a friend</button><button data-side="1" aria-pressed="false">To a teacher</button><button id="et-next">Next sentence</button></div>
          <p id="et-why" aria-live="polite"></p>
        </div>
        <div id="eg-wrap" hidden>
          <div class="seg" role="group" aria-label="Task" id="eg-tasks">${GAPS.map((g, i) => `<button data-g="${i}" aria-pressed="${i === 0}">${TT.esc(g.name)}</button>`).join('')}</div>
          <p id="eg-task"></p>
          <ul id="eg-points" style="list-style:none;padding-left:0"></ul>
          <div class="card" id="eg-email" style="display:grid;gap:6px"></div>
          <p><b>Which point is missing?</b></p>
          <div class="row" id="eg-btns"></div>
          <p id="eg-msg" aria-live="polite"></p>
        </div>
        <p class="note"><a href="#t/compo">Plan your own email</a></p>
      </div>
      <div class="panel"><div class="card"><b>Challenge</b><p id="eq-q">Press New question.</p><div class="row" id="eq-o"></div><div class="row"><button class="pri" id="eq-new">New question</button>${TT.levelSel('eq')}</div><p id="eq-r" aria-live="polite"></p></div></div></div>`;
      const $ = id => el.querySelector('#' + id);
      const still = () => TT.geoStill();
      const stopPl = () => { if (pl) pl.stop(); pl = null; };
      const shuffled = n => {
        let o;
        // Never in the right order at the start.
        do { o = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } } while (o.every((v, i) => v === i));
        return o;
      };
      const mark = (box, attr, val) => el.querySelectorAll(`#${box} [${attr}]`).forEach(b => b.setAttribute('aria-pressed', String(b.getAttribute(attr) === String(val))));
      // A placed part slides in, unless motion is reduced.
      const slideIn = n => {
        if (!n || still()) return;
        n.style.transition = 'transform .3s, opacity .3s'; n.style.transform = 'translateX(-24px)'; n.style.opacity = '0';
        requestAnimationFrame(() => requestAnimationFrame(() => { n.style.transform = ''; n.style.opacity = ''; }));
      };
      // ---------- Build it ----------
      const renderEmail = (count, animate) => {
        const box = $('eb-email'), P = TASKS[ti].parts;
        box.innerHTML = P.slice(0, count).map(([name, text, why]) => `<div class="eb-part"><b>${TT.esc(name)}</b><div style="white-space:pre-line">${TT.esc(text)}</div><small>${TT.esc(why)}</small></div>`).join('');
        if (animate && count > 0) slideIn(box.lastElementChild);
      };
      const renderBuild = animate => {
        const T = TASKS[ti], N = T.parts.length;
        $('eb-task').textContent = `Task: ${T.task}`;
        $('eb-reader').textContent = `Reader: ${T.reader}. Tone: ${T.tone}.`;
        renderEmail(done, animate);
        $('eb-shuf').innerHTML = order.filter(k => k >= done).map(k => `<button data-k="${k}">${TT.esc(T.parts[k][1])}</button>`).join('');
        $('eb-msg').textContent = done >= N ? 'Finished. Every part has a job.' : '';
      };
      const setTask = i => {
        stopPl(); ti = i; order = shuffled(TASKS[ti].parts.length); done = 0;
        $('eb-ctl').hidden = true; $('eb-cap').textContent = ''; $('eb-shuf').hidden = false;
        mark('eb-tasks', 'data-t', i); renderBuild(false);
      };
      $('eb-tasks').onclick = e => { const b = e.target.closest('[data-t]'); if (b) setTask(+b.dataset.t); };
      $('eb-shuf').onclick = e => {
        const b = e.target.closest('[data-k]'); if (!b) return;
        const k = +b.dataset.k, P = TASKS[ti].parts;
        if (k === done) {
          done++; renderBuild(true);
          // Keep the keyboard on the next part, or on Start again when every part is placed.
          ($('eb-shuf').querySelector('button') || $('eb-again')).focus();
        }
        else $('eb-msg').textContent = `Not yet. Next you need: ${P[done][0]}.`;
      };
      $('eb-again').onclick = () => setTask(ti);
      // Show me: the parts go in one by one, in the right order, with a geoPlayer.
      $('eb-show').onclick = () => {
        stopPl();
        const T = TASKS[ti], N = T.parts.length;
        $('eb-shuf').hidden = true; $('eb-msg').textContent = ''; $('eb-ctl').hidden = false;
        pl = TT.geoPlayer(el, 'ep', N, t => {
          const k = t === 0 ? -1 : Math.min(N - 1, Math.ceil(t * N - 1e-9) - 1);
          renderEmail(k + 1, false);
          $('eb-cap').textContent = k < 0 ? 'Press Play or Step to start.' : `${T.parts[k][0]}. ${T.parts[k][2]}`;
        }, 6000);
        // Motion on: play at once. Reduced motion already shows the finished email.
        if (!TT.geoStill()) $('ep-play').click();
      };
      // ---------- Change the tone ----------
      const renderTone = () => {
        const [f, t2, why] = TONES[tone.i];
        $('et-count').textContent = `Sentence ${tone.i + 1} of ${TONES.length}`;
        $('et-label').textContent = tone.side === 0 ? 'Said to a friend:' : 'Said to a teacher or a stranger:';
        $('et-sent').textContent = tone.side === 0 ? f : t2;
        $('et-why').textContent = tone.changed ? why : '';
        mark('et-sides', 'data-side', tone.side);
      };
      // The old words fade out, the new words fade in, and then the reason for the change shows.
      const swap = side => {
        if (side === tone.side) return;
        const token = ++tok, [f, t2, why] = TONES[tone.i], next = side === 0 ? f : t2, s = $('et-sent');
        tone.side = side;
        mark('et-sides', 'data-side', side);
        $('et-label').textContent = side === 0 ? 'Said to a friend:' : 'Said to a teacher or a stranger:';
        if (still()) { s.textContent = next; tone.changed = true; $('et-why').textContent = why; return; }
        s.style.transition = 'opacity .3s'; s.style.opacity = '0';
        setTimeout(() => {
          if (token !== tok || !el.isConnected) return;
          s.textContent = next; s.style.opacity = '1';
          setTimeout(() => { if (token !== tok || !el.isConnected) return; tone.changed = true; $('et-why').textContent = why; }, 300);
        }, 300);
      };
      $('et-sides').onclick = e => {
        const b = e.target.closest('[data-side]');
        if (b) swap(+b.dataset.side);
        else if (e.target.id === 'et-next') { tok++; tone = { i: (tone.i + 1) % TONES.length, side: 0, changed: false }; renderTone(); }
      };
      // ---------- What is missing? ----------
      const renderGaps = (justAdded, focusJ) => {
        const G = GAPS[gi];
        $('eg-task').textContent = `Task: ${G.task}`;
        // ☐ not yet, ☑ found in the email, ✗ the missing point; kept until the task changes.
        $('eg-points').innerHTML = G.points.map(([p], j) => {
          const m = gMarks[j];
          return `<li>${m === 'covered' ? '☑' : m === 'missing' ? '✗' : '☐'} ${TT.esc(p)}${m === 'missing' ? ' (missing)' : ''}</li>`;
        }).join('');
        $('eg-btns').innerHTML = G.points.map(([p], j) => `<button data-j="${j}">${TT.esc(p)}</button>`).join('');
        const items = G.text.map((s, i) => ({ s, i, added: false }));
        if (gAdded) items.splice(G.fix[1], 0, { s: G.fix[0], added: true });
        $('eg-email').innerHTML = items.map(x => {
          const hit = !x.added && x.i === gHit;
          return `<p${x.added ? ' data-added="1"' : ''} style="white-space:pre-line;margin:0;padding:2px 4px;border-radius:4px;${hit ? 'outline:3px dashed currentColor;outline-offset:3px;' : ''}">${TT.esc(x.s)}${x.added ? ' <small><b>(added)</b></small>' : ''}</p>`;
        }).join('');
        if (justAdded) slideIn($('eg-email').querySelector('[data-added]'));
        $('eg-msg').textContent = gMsg;
        // The buttons are drawn again, so put the keyboard back on the point just tapped.
        if (focusJ !== undefined) $('eg-btns').querySelector(`[data-j="${focusJ}"]`).focus();
      };
      $('eg-tasks').onclick = e => {
        const b = e.target.closest('[data-g]'); if (!b) return;
        gi = +b.dataset.g; gAdded = false; gHit = null; gMsg = ''; gMarks = {};
        mark('eg-tasks', 'data-g', gi); renderGaps(false);
      };
      $('eg-btns').onclick = e => {
        const b = e.target.closest('[data-j]'); if (!b) return;
        const j = +b.dataset.j, [, s] = GAPS[gi].points[j];
        if (s >= 0) { gMarks[j] = 'covered'; gHit = s; gMsg = 'This is covered here.'; renderGaps(false, j); }
        else { const first = !gAdded; gAdded = true; gMarks[j] = 'missing'; gHit = null; gMsg = 'Yes, this is missing.'; renderGaps(first, j); }
      };
      // ---------- Modes ----------
      const setMode = m => {
        stopPl(); tok++; mode = m;
        el.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === m)));
        $('eb-wrap').hidden = m !== 'build'; $('et-wrap').hidden = m !== 'tone'; $('eg-wrap').hidden = m !== 'gaps';
        if (m === 'build') setTask(0);
        if (m === 'tone') { tone = { i: 0, side: 0, changed: false }; renderTone(); }
        if (m === 'gaps') { gi = 0; gAdded = false; gHit = null; gMsg = ''; gMarks = {}; mark('eg-tasks', 'data-g', 0); renderGaps(false); }
      };
      el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => setMode(b.dataset.m));
      setMode('build');
      TT.geoQuiz(el, 'eq', 'emailreport', TT.englishKit);
    },
  };
})(globalThis.TT = globalThis.TT || {});
