(TT => {
  const COL = ['#e4002b', '#2f54eb', '#e8a400', '#0a8754'], L = 'ABCD';
  const sample = () => ({ title: 'Mixed revision', qs: ['clock', 'equation', 'balance', 'atom', 'circuit'].map(k => TT.gens[k].make()) });

  // Points for a correct answer: 1000 at once, falling to 500 at the buzzer.
  TT.points = (left, total) => Math.round(500 + 500 * Math.max(0, Math.min(1, left / total)));

  // A quiz packed into a short text code (lz-string), so it can travel in a link, a QR code or a paste: no server needed.
  TT.quizCode = quiz => globalThis.LZString.compressToEncodedURIComponent(JSON.stringify({ t: quiz.title, q: quiz.qs.map(x => [x.q, x.answers, x.correct, x.time]) }));
  TT.quizFromCode = code => {
    try {
      const o = JSON.parse(globalThis.LZString.decompressFromEncodedURIComponent(String(code).trim()) || 'null');
      if (!o || !Array.isArray(o.q) || !o.q.length) return null;
      return { title: String(o.t || 'Quiz'), qs: o.q.map(([q, a, c, t]) => ({ q: String(q), answers: (Array.isArray(a) ? a : []).slice(0, 4).map(String), correct: Math.min(3, Math.max(0, +c || 0)), time: Math.max(5, Math.min(120, +t || 20)) })).filter(x => x.answers.length >= 2) };
    } catch { return null; }
  };

  // Lesson questions live in Convex; these read them over Convex's HTTP API.
  TT.convexUrl = 'https://diligent-mouse-856.ap-southeast-2.convex.cloud';
  const convex = async (path, args) => {
    const r = await fetch(TT.convexUrl + '/api/query', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ path, args, format: 'json' }) });
    const j = await r.json();
    if (j.status !== 'success') throw new Error(j.errorMessage || 'Query failed');
    return j.value;
  };
  TT.lessonCourses = () => convex('quiz:courses', {});
  TT.lessonQuiz = (courseKey, count) => convex('quiz:lessonQuiz', { courseKey: courseKey || undefined, count, seed: Math.random() });

  TT.tools.quiz = {
    name: 'Quiz battle', subject: 'All subjects', level: 'All levels', blurb: 'Play lesson questions on your own, or join a tutor\'s quiz with a code. Tutors make their own quizzes.',
    mount(el) {
      let quiz = TT.store.get('quiz', null) || sample(), teams = TT.store.get('teams', ['Red team', 'Blue team', 'Gold team']);
      const keep = () => student || TT.store.set('quiz', quiz);
      const $ = id => el.querySelector('#' + id);
      let student = null; // {name} while a student plays a quiz they joined

      const edit = () => {
        el.innerHTML = `
        <div class="panel wide">
          <div class="row"><label for="qz-t" class="grow">Quiz title<input id="qz-t" value="${TT.esc(quiz.title)}"></label></div>
          <div class="card">
            <b>Generate questions</b>
            <div class="row">${Object.entries(TT.gens).map(([k, g]) => `<label class="chk"><input type="checkbox" value="${k}" ${['clock', 'equation', 'balance', 'atom', 'circuit'].includes(k) ? 'checked' : ''}> ${TT.esc(g.name)} <small>${TT.esc(g.level)}</small></label>`).join('')}</div>
            <div class="row"><label>How many <input type="number" id="qz-n" min="1" max="40" value="10"></label><button class="pri" id="qz-gen">Add questions</button></div>
          </div>
          <div class="card">
            <b>Lesson questions</b>
            <div class="row"><label>Subject <select id="qz-lc"><option value="">Mixed</option></select></label><label>How many <input type="number" id="qz-ln" min="1" max="20" value="10"></label><button class="pri" id="qz-lgo">Add lesson questions</button></div>
            <p id="qz-lr" class="note" aria-live="polite"></p>
          </div>
          <div class="row"><button class="pri lg" id="qz-host">Play with teams</button><button class="pri lg" id="qz-phones">Students' phones</button><button class="lg" id="qz-solo">Play solo</button><button class="lg" id="qz-join">Join a quiz</button><button id="qz-add">Add my own question</button><button id="qz-clear">Remove all</button></div>
          <ol class="qlist tt-teacher" id="qz-list"></ol>
          <details><summary>Save, share or load a quiz</summary>
            <p class="note">Quizzes are kept in this browser. To keep one safe or move it to another computer, download the file or copy the quiz code.</p>
            <div class="row"><button id="qz-dl">Download quiz file</button><label class="btn">Load quiz file<input type="file" id="qz-ul" accept=".json,application/json" hidden></label><button id="qz-cp">Copy quiz code</button><button id="qz-pc">Paste quiz code</button></div>
            <textarea id="qz-code" rows="3" class="mono" aria-label="Quiz code" placeholder="Paste a quiz code here, then press Paste quiz code"></textarea>
          </details>
        </div>`;
        const list = () => {
          $('qz-list').innerHTML = quiz.qs.map((q, i) => `
            <li class="q"><input class="qt" data-i="${i}" data-f="q" value="${TT.esc(q.q)}" aria-label="Question ${i + 1}">
              <div class="ans">${q.answers.map((a, j) => `<label style="--c:${COL[j]}"><input type="radio" name="c${i}" data-i="${i}" data-j="${j}" ${q.correct === j ? 'checked' : ''} aria-label="Answer ${L[j]} is correct"><input data-i="${i}" data-a="${j}" value="${TT.esc(a)}" aria-label="Answer ${L[j]}"></label>`).join('')}</div>
              <div class="row"><label>Seconds <input type="number" min="5" max="120" value="${q.time}" data-i="${i}" data-f="time"></label><button data-up="${i}" aria-label="Move up">↑</button><button data-del="${i}">Delete</button></div></li>`).join('') || '<p>No questions yet. Generate some or add your own.</p>';
        };
        list();
        $('qz-t').oninput = e => { quiz.title = e.target.value; keep(); };
        $('qz-list').oninput = e => {
          const d = e.target.dataset, q = quiz.qs[d.i]; if (!q) return;
          if (d.f === 'q') q.q = e.target.value; else if (d.f === 'time') q.time = Math.max(5, +e.target.value || 20);
          else if (d.a != null) q.answers[d.a] = e.target.value; else if (d.j != null) q.correct = +d.j;
          keep();
        };
        $('qz-list').onclick = e => {
          const d = e.target.dataset;
          if (d.del != null) { quiz.qs.splice(d.del, 1); keep(); list(); }
          if (d.up != null && +d.up > 0) { const i = +d.up;[quiz.qs[i - 1], quiz.qs[i]] = [quiz.qs[i], quiz.qs[i - 1]]; keep(); list(); }
        };
        $('qz-gen').onclick = () => {
          const ks = [...el.querySelectorAll('.card input:checked')].map(i => i.value); if (!ks.length) return;
          for (let i = 0; i < Math.min(40, +$('qz-n').value || 10); i++) quiz.qs.push(TT.gens[ks[i % ks.length]].make());
          keep(); list();
        };
        $('qz-add').onclick = () => { quiz.qs.push({ q: 'Type your question', answers: ['Answer A', 'Answer B', 'Answer C', 'Answer D'], correct: 0, time: 20 }); keep(); list(); el.querySelector('.q:last-child .qt').select(); };
        $('qz-clear').onclick = () => { if (confirm('Remove every question?')) { quiz.qs = []; keep(); list(); } };
        TT.lessonCourses().then(list => { const s = $('qz-lc'); if (s) s.insertAdjacentHTML('beforeend', list.map(c => `<option value="${TT.esc(c.key)}">${TT.esc(c.subject + ' · ' + c.level)}</option>`).join('')); }).catch(() => { });
        $('qz-lgo').onclick = async () => {
          const note = $('qz-lr'); note.textContent = 'Loading questions…';
          try { const got = await TT.lessonQuiz($('qz-lc').value, +$('qz-ln').value || 10); if (!note.isConnected) return; quiz.qs.push(...got.qs); keep(); list(); note.textContent = `Added ${got.qs.length} question${got.qs.length === 1 ? '' : 's'}.`; }
          catch { note.textContent = 'Could not load questions. Check your connection.'; }
        };
        $('qz-host').onclick = () => quiz.qs.length && setup();
        $('qz-solo').onclick = () => quiz.qs.length && play(null);
        $('qz-phones').onclick = () => quiz.qs.length && share();
        $('qz-join').onclick = () => join('');
        $('qz-dl').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(quiz, null, 1)], { type: 'application/json' })); a.download = (quiz.title || 'quiz').replace(/[^\w ]+/g, '') + '.json'; a.click(); };
        const load = txt => { try { const q = JSON.parse(txt); if (!Array.isArray(q.qs) || q.qs.some(x => !x.q || !Array.isArray(x.answers))) throw 0; quiz = { title: String(q.title || 'Quiz'), qs: q.qs.map(x => ({ q: String(x.q), answers: x.answers.slice(0, 4).map(String), correct: Math.min(3, Math.max(0, +x.correct || 0)), time: Math.max(5, +x.time || 20) })) }; keep(); edit(); } catch { alert('That is not a quiz file or code.'); } };
        $('qz-ul').onchange = e => { const f = e.target.files[0]; f && f.text().then(load); };
        $('qz-cp').onclick = () => { const c = btoa(unescape(encodeURIComponent(JSON.stringify(quiz)))); $('qz-code').value = c; $('qz-code').select(); navigator.clipboard?.writeText(c).catch(() => { }); };
        $('qz-pc').onclick = () => { const v = $('qz-code').value.trim(); if (!v) return; try { load(decodeURIComponent(escape(atob(v)))); } catch { load(v); } };
      };

      const setup = () => {
        el.innerHTML = `<div class="panel wide"><h2>Teams</h2><p>One device on the projector. Teams answer on their mini whiteboards or by holding up A, B, C or D. After the reveal, tap the teams that got it right.</p>
          <ol id="qz-tm">${teams.map((t, i) => `<li><input value="${TT.esc(t)}" data-i="${i}" aria-label="Team ${i + 1} name"></li>`).join('')}</ol>
          <div class="row"><button id="qz-more">Add team</button><button id="qz-less">Remove team</button></div>
          <div class="row"><button class="pri lg" id="qz-go">Start</button><button id="qz-back">Back</button></div></div>`;
        $('qz-tm').oninput = e => { teams[e.target.dataset.i] = e.target.value; TT.store.set('teams', teams); };
        $('qz-more').onclick = () => { if (teams.length < 8) { teams.push('Team ' + (teams.length + 1)); setup(); } };
        $('qz-less').onclick = () => { if (teams.length > 1) { teams.pop(); setup(); } };
        $('qz-back').onclick = edit;
        $('qz-go').onclick = () => { TT.store.set('teams', teams); play(teams.map(n => ({ n, s: 0, streak: 0 }))); };
      };

      // tm = null for solo play: the player taps an answer and scores by speed.
      // Teacher shows a QR code, link and code; each student plays the same quiz on their own device.
      const share = () => {
        const code = TT.quizCode(quiz), framed = window.top !== window.self;
        const link = location.href.split('#')[0] + '#t/quiz/join/' + code;
        el.innerHTML = `<div class="panel wide stage"><h2>Play on students' phones</h2>
          <div id="qz-qr" class="qr"></div>
          <p id="qz-qrnote" class="note"></p>
          <div class="card"><b>Or type this code</b><p class="note">Students open the quiz page, tap <b>Join a quiz</b> and paste it.</p><textarea id="qz-code" rows="3" class="mono" readonly aria-label="Quiz code">${code}</textarea><div class="row"><button id="qz-cc">Copy code</button>${framed ? '' : '<button id="qz-cl">Copy link</button>'}</div></div>
          <p>Each student plays at their own pace with a timer, and their score shows at the end. Ask them to hold up their phones, or call out the scores.</p>
          <div class="row"><button class="lg" id="qz-back">Back to quiz</button></div></div>`;
        const box = $('qz-qr');
        if (framed) $('qz-qrnote').textContent = 'The QR code works once the site is on its own web address. In a preview, use the code below.';
        else if (typeof QRCode === 'undefined') $('qz-qrnote').textContent = 'The QR code library did not load. Use the link or code.';
        else try { new QRCode(box, { text: link, width: 320, height: 320, correctLevel: QRCode.CorrectLevel.L }); $('qz-qrnote').textContent = 'Scan with the phone camera.'; } catch { box.innerHTML = ''; $('qz-qrnote').textContent = 'This quiz is too long for a QR code. Use fewer questions, or the code below.'; }
        const copy = t => navigator.clipboard?.writeText(t).catch(() => { });
        $('qz-cc').onclick = () => { $('qz-code').select(); copy(code); };
        if (!framed) $('qz-cl').onclick = () => copy(link);
        $('qz-back').onclick = edit;
      };
      // Student side: enter a name (and a code if none came in the link), then play solo.
      const join = code => {
        const q0 = code && TT.quizFromCode(code);
        el.innerHTML = `<div class="panel stage joinbox"><h2>${q0 ? TT.esc(q0.title) : 'Join a quiz'}</h2>
          ${q0 ? `<p>${q0.qs.length} questions</p>` : '<label for="qz-jc">Quiz code from your teacher</label><textarea id="qz-jc" rows="3" class="mono"></textarea>'}
          <label for="qz-jn">Your name</label><input id="qz-jn" maxlength="24" autocomplete="off">
          <p id="qz-jr" class="bad" aria-live="polite"></p>
          <div class="row"><button class="pri lg" id="qz-jgo">Start</button>${q0 ? '' : '<button class="lg" id="qz-jb">Back</button>'}</div></div>`;
        if (!q0) $('qz-jb').onclick = home;
        $('qz-jgo').onclick = () => {
          const q = q0 || TT.quizFromCode($('qz-jc').value), name = $('qz-jn').value.trim();
          if (!q) return $('qz-jr').textContent = 'That code does not work. Check you copied all of it.';
          if (!name) return $('qz-jr').textContent = 'Type your name first.';
          quiz = q; student = { name }; play(null);
        };
      };

      const play = tm => {
        let i = 0, timer, solo = { s: 0, right: 0 };
        const board = (title, final) => {
          const rows = tm ? tm.slice().sort((a, b) => b.s - a.s) : [{ n: student ? student.name : 'Your score', s: solo.s }], max = Math.max(1, ...rows.map(r => r.s));
          el.innerHTML = `<div class="stage"><h2>${title}</h2>${tm ? '' : `<p class="big">${solo.right} of ${quiz.qs.length} correct</p>`}
            <div class="lb">${rows.map((r, k) => `<div class="lbr"><span>${final && tm && k < 3 ? ['1st', '2nd', '3rd'][k] + ' · ' : ''}${TT.esc(r.n)}</span><div class="bar"><i style="width:${r.s / max * 100}%"></i></div><b>${r.s}</b></div>`).join('')}</div>
            ${final && student ? `<p class="big">Show your teacher: ${TT.esc(student.name)}, ${solo.s} points</p>` : ''}
            <div class="row">${final ? `<button class="pri lg" id="qz-again">Play again</button>${student ? '' : '<button class="lg" id="qz-done">Back to quiz</button>'}` : '<button class="pri lg" id="qz-next">Next question</button>'}</div></div>`;
          if (final) { $('qz-again').onclick = () => play(tm && tm.map(t => ({ ...t, s: 0, streak: 0 }))); if (!student) $('qz-done').onclick = home; }
          else $('qz-next').onclick = () => { i++; ask(); };
        };
        const ask = () => {
          if (i >= quiz.qs.length) return board(tm ? 'Final scores' : 'Finished!', true);
          const q = quiz.qs[i]; let left = q.time, done = false;
          el.innerHTML = `<div class="stage">
            <div class="row between"><span>Question ${i + 1} of ${quiz.qs.length}</span><b class="count" id="qz-left">${left}</b></div>
            <div class="tbar"><i id="qz-bar"></i></div>
            <h2 class="qq">${TT.esc(q.q)}</h2>
            <div class="tiles">${q.answers.map((a, j) => `<button class="tile4" data-j="${j}" style="--c:${COL[j]}"><b>${L[j]}</b>${TT.esc(a)}</button>`).join('')}</div>
            <div class="row" id="qz-ctl">${tm ? '<button class="pri lg" id="qz-rev">Reveal answer</button>' : ''}</div></div>`;
          const reveal = pickJ => {
            if (done) return; done = true; clearInterval(timer);
            el.querySelectorAll('.tile4').forEach(b => { b.disabled = true; b.classList.add(+b.dataset.j === q.correct ? 'right' : 'dim'); if (+b.dataset.j === pickJ && pickJ !== q.correct) b.classList.add('wrong'); });
            if (!tm) {
              const ok = pickJ === q.correct, pts = ok ? TT.points(left, q.time) : 0; solo.s += pts; solo.right += ok;
              $('qz-ctl').innerHTML = `<p class="big ${ok ? 'ok' : 'bad'}">${ok ? `Correct! +${pts}` : pickJ == null ? "Time's up!" : 'Not quite.'}</p><button class="pri lg" id="qz-n2">${i + 1 < quiz.qs.length ? 'Next' : 'See score'}</button>`;
              $('qz-n2').onclick = () => { i++; ask(); }; return;
            }
            const got = new Set();
            $('qz-ctl').innerHTML = `<p>Tap every team that got it right:</p><div class="row">${tm.map((t, k) => `<button class="team" data-k="${k}" aria-pressed="false">${TT.esc(t.n)}</button>`).join('')}</div><button class="pri lg" id="qz-sc">Show scores</button>`;
            el.querySelectorAll('.team').forEach(b => b.onclick = () => { const k = +b.dataset.k; got.has(k) ? got.delete(k) : got.add(k); b.setAttribute('aria-pressed', got.has(k)); });
            $('qz-sc').onclick = () => {
              // Teams that answered right get 1000, plus 100 for each answer in a row they have got right.
              tm.forEach((t, k) => { if (got.has(k)) { t.s += 1000 + 100 * t.streak; t.streak++; } else t.streak = 0; });
              board(i + 1 < quiz.qs.length ? 'Scores so far' : 'Final scores', i + 1 >= quiz.qs.length);
            };
          };
          if (!tm) el.querySelectorAll('.tile4').forEach(b => b.onclick = () => reveal(+b.dataset.j));
          else $('qz-rev').onclick = () => reveal(null);
          const bar = $('qz-bar');
          timer = setInterval(() => {
            left = Math.max(0, left - 1); const lt = $('qz-left'); if (!lt) return clearInterval(timer);
            lt.textContent = left; bar.style.width = left / q.time * 100 + '%';
            if (!left) reveal(null);
          }, 1000);
          bar.style.width = '100%';
        };
        ask();
      };
      const home = () => (globalThis.TT_TUTOR ? edit() : publicStart());

      // Public site: play lesson questions solo, with four tap choices.
      const publicStart = async () => {
        el.innerHTML = `<div class="panel wide stage"><h2>Quiz battle</h2>
          <p>Answer lesson questions by yourself. Tap the answer you think is right before the timer runs out.</p>
          <div class="row"><label>Subject <select id="qz-course"><option value="">Mixed</option></select></label>
          <label>Questions <input type="number" id="qz-cnt" min="5" max="20" value="10"></label></div>
          <p id="qz-err" class="bad" aria-live="polite"></p>
          <div class="row"><button class="pri lg" id="qz-start">Start</button><button class="lg" id="qz-join">Join a tutor's quiz</button></div></div>`;
        // Loading takes a moment and the screen may have changed by then, so hold on to this screen's own parts.
        const err = $('qz-err'), course = $('qz-course');
        $('qz-join').onclick = () => join('');
        $('qz-start').onclick = async () => {
          err.textContent = 'Loading questions…';
          try {
            const got = await TT.lessonQuiz(course.value, +$('qz-cnt').value || 10);
            if (!err.isConnected) return;
            if (!got || got.qs.length < 1) return err.textContent = 'No questions are ready for that subject yet.';
            quiz = got; student = null; play(null);
          } catch { err.textContent = 'Could not load questions. Check your connection and try again.'; }
        };
        try {
          const list = await TT.lessonCourses();
          course.insertAdjacentHTML('beforeend', list.map(c => `<option value="${TT.esc(c.key)}">${TT.esc(c.subject + ' · ' + c.level)}</option>`).join(''));
          err.textContent = '';
        } catch { err.textContent = 'Could not reach the question bank. Check your connection.'; }
      };

      // Sign-in can arrive after the tool opened: swap the start screen, never a game in progress.
      const swap = () => { if (!el.isConnected) return removeEventListener('tt-cardsource', swap); if ($(globalThis.TT_TUTOR ? 'qz-start' : 'qz-host')) home(); };
      addEventListener('tt-cardsource', swap);
      const jm = location.hash.match(/\/join\/(.+)$/);
      // Public site: students can only join with a code. Setting up quizzes is tutor-only.
      jm ? join(jm[1]) : globalThis.TT_TUTOR ? edit() : publicStart();
    }
  };
})(globalThis.TT = globalThis.TT || {});
