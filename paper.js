(TT => {
  const D = { easy: 'Easy', medium: 'Medium', hard: 'Hard', real: 'Real world' };
  const KID = { easy: 'Warm up', medium: 'Try these', hard: 'Challenge', real: 'In real life' };
  const DEF = { worksheet: { easy: 4, medium: 3, hard: 2, real: 2 }, test: { easy: 5, medium: 5, hard: 4, real: 3 } };

  // Pick n questions of one difficulty, spread evenly over the chosen topics.
  TT.pickQuestions = (topics, diff, n, shuffle = TT.shuffle) => {
    const pools = topics.map(t => shuffle(t.questions.filter(q => q.diff === diff).map(q => ({ ...q, topic: t.title }))));
    const out = [];
    for (let r = 0; out.length < n && pools.some(p => p.length); r++) for (const p of pools) if (p.length && out.length < n) out.push(p.shift());
    return out;
  };

  // Paper and answer key as HTML fragments (content text goes through TT.fmt, which escapes).
  TT.buildPaper = ({ type, title, course, topics, minutes, sections }) => {
    const f = TT.fmt, svg = s => (TT.svgSafe && TT.svgSafe(s)) || '';
    let n = 0;
    const total = sections.reduce((a, s) => a + s.qs.reduce((b, q) => b + q.marks, 0), 0);
    const lines = m => `<div class="ans">${'<i></i>'.repeat(Math.min(8, 1 + m))}</div>`;
    const head = `<header class="ph"><h1>${f(title)}</h1><p>${f(course)} · ${topics.map(f).join(', ')}</p>
      <table class="who"><tr><td>Name:</td><td></td><td>Class:</td><td></td><td>Date:</td><td></td></tr></table>
      ${type === 'test' ? `<p class="meta">Time: ${minutes} minutes · Total: ${total} marks · Answer all questions. Show your working clearly.</p>` : `<p class="meta">Total: ${total} marks · Show your working.</p>`}</header>`;
    let paper = head, key = `<header class="ph"><h1>${f(title)}: answer key</h1><p>${f(course)} · Total ${total} marks</p></header>`;
    for (const s of sections) {
      if (!s.qs.length) continue;
      const sm = s.qs.reduce((a, q) => a + q.marks, 0);
      paper += `<h2>${f(s.name)} <small>(${sm} marks)</small></h2>`;
      key += `<h2>${f(s.name)}</h2>`;
      for (const q of s.qs) {
        n++;
        paper += `<div class="q"><div class="qh"><b>${n}.</b><div>${f(q.q)}${svg(q.svg) ? `<div class="fig">${svg(q.svg)}</div>` : ''}</div><span class="mk">[${q.marks}]</span></div>${lines(q.marks)}</div>`;
        key += `<div class="q"><div class="qh"><b>${n}.</b><div><p class="kq">${f(q.q)}</p><p class="ka">Answer: <b>${f(String(q.answer))}</b></p><table class="ms"><tr><th>Working</th><th>Marks</th></tr>${q.steps.map(([t, m]) => `<tr><td>${f(t)}</td><td>${m}</td></tr>`).join('')}<tr><td><b>Total</b></td><td><b>${q.marks}</b></td></tr></table></div></div></div>`;
      }
    }
    return { paper, key, total, count: n };
  };

  const CSS = `body{font:15px/1.5 Arial,sans-serif;color:#000;background:#fff;max-width:760px;margin:24px auto;padding:0 16px}
h1{font-size:22px;margin:0 0 4px}h2{font-size:17px;border-bottom:2px solid #000;padding-bottom:4px;margin-top:24px}h2 small{font-weight:400}
.ph p{margin:4px 0}.meta{font-weight:700}.who{width:100%;margin:10px 0;border-collapse:collapse}.who td{padding:6px 4px}.who td:nth-child(even){border-bottom:1px solid #000;width:28%}
.q{break-inside:avoid;margin:14px 0}.qh{display:flex;gap:8px}.qh>div{flex:1}.mk{white-space:nowrap;font-weight:700}
.fig{margin:8px 0}.fig svg{max-width:320px;max-height:220px;height:auto}.ans i{display:block;border-bottom:1px solid #999;height:28px}
.ms{border-collapse:collapse;width:100%;margin-top:6px}.ms td,.ms th{border:1px solid #888;padding:4px 8px;text-align:left;vertical-align:top}.ms td:last-child,.ms th:last-child{width:60px;text-align:center}
.kq{color:#444;margin:0}.ka{margin:4px 0}sup,sub{font-size:.75em}@page{margin:16mm}`;
  TT.paperDoc = (title, body) => `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${TT.esc(title)}</title><style>${CSS}</style></head><body>${body}</body></html>`;

  // Save through the platform's downloads capability when there is one; plain link otherwise.
  TT.saveFile = async (filename, text) => {
    try { const dl = await window.claude?.use?.('downloads'); if (dl) { await dl.save({ filename, data: text }); return true; } } catch (e) { if (e?.code === 'declined') return false; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/html' })); a.download = filename; document.body.append(a); a.click(); a.remove();
    return true;
  };

  TT.tools.paper = {
    name: 'Worksheets and tests', subject: 'All subjects', level: 'P1–Sec 4', blurb: 'Pick topics and difficulty; get a printable paper with an answer key and marks.',
    mount(el) {
      const keys = (TT.contentKeys || []).slice();
      const [, , k0, t0] = location.hash.split('/');
      const st = { type: 'worksheet', key: keys.includes(k0) ? k0 : keys[0], picked: new Set(t0 ? [t0] : []), n: { ...DEF.worksheet }, minutes: 60, out: null };
      const label = k => { for (const [g, lv, s] of TT.levels) for (const l of lv) if (TT.courseKey(l, s) === k) return `${l} ${g.replace(/ \(G3\)/, '')}`; return k; };
      el.innerHTML = `
      <div class="paperui">
        <div class="panel">
          <div class="seg" role="group" aria-label="Paper type"><button data-ty="worksheet">Worksheet</button><button data-ty="test">Test paper</button></div>
          <label for="pp-c">Level and subject</label>
          <select id="pp-c">${keys.map(k => `<option value="${k}">${TT.esc(label(k))}</option>`).join('')}</select>
          <div class="row between"><b>Topics</b><span><button id="pp-alltp" class="chip">All</button> <button id="pp-notp" class="chip">None</button></span></div>
          <div id="pp-tp" class="tplist"></div>
          <b>How many questions</b>
          <div class="dcount">${Object.keys(D).map(d => `<label class="d-${d}">${D[d]}<input type="number" min="0" max="40" id="pp-n-${d}"></label>`).join('')}</div>
          <p class="note" id="pp-avail"></p>
          <label for="pp-ti">Title</label><input id="pp-ti">
          <div id="pp-mrow"><label for="pp-min">Time allowed (minutes)</label><input type="number" id="pp-min" min="10" max="180" value="60"></div>
          <div class="row"><button class="pri lg" id="pp-go">Make it</button></div>
        </div>
        <div id="pp-out" class="paperout"><p class="note">Choose topics and press Make it.</p></div>
      </div>`;
      const $ = id => el.querySelector('#' + id);
      let course = null;
      const titleFor = () => `${label(st.key)} ${st.type === 'test' ? 'Test' : 'Worksheet'}${st.picked.size === 1 && course ? ': ' + course.topics.find(t => st.picked.has(t.id))?.title : ''}`;
      const sync = () => {
        el.querySelectorAll('[data-ty]').forEach(b => b.setAttribute('aria-pressed', b.dataset.ty === st.type));
        $('pp-mrow').hidden = st.type !== 'test';
        Object.keys(D).forEach(d => $('pp-n-' + d).value = st.n[d]);
        if (!course) return;
        $('pp-tp').innerHTML = course.topics.map(t => `<label class="chk"><input type="checkbox" value="${t.id}" ${st.picked.has(t.id) ? 'checked' : ''}> ${TT.fmt(t.title)}</label>`).join('');
        const tps = course.topics.filter(t => st.picked.has(t.id));
        $('pp-avail').textContent = tps.length ? 'In the bank for these topics: ' + Object.keys(D).map(d => `${tps.reduce((a, t) => a + t.questions.filter(q => q.diff === d).length, 0)} ${D[d].toLowerCase()}`).join(', ') : 'Pick at least one topic.';
        $('pp-ti').value = titleFor();
      };
      const load = () => { course = null; $('pp-tp').innerHTML = '<p class="note">Loading…</p>'; TT.loadCourse(st.key).then(c => { course = c; if (![...st.picked].some(id => c.topics.some(t => t.id === id))) st.picked = new Set(); sync(); }).catch(() => $('pp-tp').innerHTML = '<p class="bad">Could not load this level.</p>'); };
      el.querySelectorAll('[data-ty]').forEach(b => b.onclick = () => { st.type = b.dataset.ty; st.n = { ...DEF[st.type] }; sync(); });
      $('pp-c').value = st.key; $('pp-c').onchange = e => { st.key = e.target.value; st.picked = new Set(); load(); };
      $('pp-tp').onchange = e => { e.target.checked ? st.picked.add(e.target.value) : st.picked.delete(e.target.value); sync(); };
      $('pp-alltp').onclick = () => { if (course) { st.picked = new Set(course.topics.map(t => t.id)); sync(); } };
      $('pp-notp').onclick = () => { st.picked = new Set(); sync(); };
      Object.keys(D).forEach(d => $('pp-n-' + d).oninput = e => st.n[d] = Math.max(0, Math.min(40, +e.target.value || 0)));
      $('pp-min').oninput = e => st.minutes = +e.target.value || 60;

      const make = () => {
        if (!course) return;
        const tps = course.topics.filter(t => st.picked.has(t.id));
        if (!tps.length) { $('pp-out').innerHTML = '<p class="bad">Pick at least one topic.</p>'; return; }
        const got = Object.fromEntries(Object.keys(D).map(d => [d, TT.pickQuestions(tps, d, st.n[d])]));
        const short = Object.keys(D).filter(d => got[d].length < st.n[d]).map(d => `${D[d].toLowerCase()} (only ${got[d].length})`);
        const sections = st.type === 'test'
          ? [{ name: 'Section A', qs: [...got.easy, ...got.medium] }, { name: 'Section B', qs: [...got.hard, ...got.real] }]
          : Object.keys(D).map(d => ({ name: KID[d], qs: got[d] }));
        const title = $('pp-ti').value.trim() || titleFor();
        const r = TT.buildPaper({ type: st.type, title, course: `${course.level} ${course.subject}`, topics: tps.map(t => t.title), minutes: st.minutes, sections });
        if (!r.count) { $('pp-out').innerHTML = '<p class="bad">Set at least one question.</p>'; return; }
        st.out = { title, ...r };
        $('pp-out').innerHTML = `
          <div class="row"><button class="pri" id="pp-dl">Download paper</button><button class="pri" id="pp-dk">Download answer key</button><button id="pp-pp">Print paper</button><button id="pp-pk">Print answer key</button><button id="pp-re">New questions</button></div>
          <p class="note">${r.count} questions, ${r.total} marks.${short.length ? ' Not enough questions in the bank for ' + short.join(', ') + ', so the paper has fewer.' : ''} Downloads are web pages that open in any browser or Word and print cleanly.</p>
          <div class="seg" role="group" aria-label="Show"><button data-v="paper" aria-pressed="true">Paper</button><button data-v="key" aria-pressed="false">Answer key</button></div>
          <div class="sheet" id="pp-sheet"></div>`;
        const view = v => { $('pp-sheet').innerHTML = st.out[v]; el.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); };
        el.querySelectorAll('[data-v]').forEach(b => b.onclick = () => view(b.dataset.v)); view('paper');
        const fn = s => title.replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-') + s + '.html';
        $('pp-dl').onclick = () => TT.saveFile(fn(''), TT.paperDoc(title, r.paper));
        $('pp-dk').onclick = () => TT.saveFile(fn('-answers'), TT.paperDoc(title + ': answer key', r.key));
        const pr = html => { let p = document.getElementById('printdoc'); if (!p) { p = document.createElement('div'); p.id = 'printdoc'; p.className = 'sheet'; document.body.append(p); } p.innerHTML = html; document.body.classList.add('printing'); try { print(); } catch { } setTimeout(() => document.body.classList.remove('printing'), 500); };
        $('pp-pp').onclick = () => pr(r.paper); $('pp-pk').onclick = () => pr(r.key);
        $('pp-re').onclick = make;
        $('pp-out').scrollIntoView({ block: 'start' });
      };
      $('pp-go').onclick = make;
      if (!keys.length) { $('pp-out').innerHTML = '<p class="bad">No lesson content yet.</p>'; return; }
      sync(); load();
    }
  };
})(globalThis.TT = globalThis.TT || {});
