(TT => {
  const DAY = 864e5, num = d => Math.round(Date.parse(d + 'T00:00:00Z') / DAY), iso = n => new Date(n * DAY).toISOString().slice(0, 10);
  // subs: [{name, date 'YYYY-MM-DD', need 1–3}] (3 = needs most work); start 'YYYY-MM-DD'; slots sessions a day; rest: weekday 0–6 off, or -1.
  // Each slot goes to the subject that has waited longest for its weight; closer exams weigh more, and the day before an exam belongs to it.
  TT.revPlan = (subs, start, slots, rest = -1, maxDays = 84) => {
    const s0 = num(start), list = subs.filter(s => s.name && num(s.date) > s0).map(s => ({ ...s, n: num(s.date), got: 0 })), out = [];
    if (!list.length) return out;
    const end = Math.min(Math.max(...list.map(s => s.n)), s0 + maxDays);
    for (let d = s0; d < end; d++) {
      const live = list.filter(s => s.n > d), eve = live.filter(s => s.n === d + 1), day = { date: iso(d), do: [], exam: list.filter(s => s.n === d).map(s => s.name) };
      if (new Date(d * DAY).getUTCDay() !== rest || eve.length) for (let k = 0; k < slots && live.length; k++) {
        const w = s => s.need * (1 + 7 / (s.n - d)) / (1 + s.got) / (day.do.includes(s.name) ? 4 : 1);
        const p = (eve.length ? eve : live).reduce((a, b) => w(b) > w(a) ? b : a); p.got++; day.do.push(p.name);
      }
      out.push(day);
    }
    return out;
  };
  const local = n => { const d = new Date(Date.now() + n * DAY); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
  const nice = d => new Date(d + 'T00:00:00Z').toLocaleDateString('en-SG', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
  TT.tools.planner = {
    name: 'Revision planner', subject: 'Study skills', level: 'P5–JC2', words: 'study plan timetable exam schedule revision',
    blurb: 'Enter exam dates and weak subjects to get a fair day-by-day plan you can tick off and print.',
    mount(el) {
      let st = TT.store.get('revplan', null);
      if (!st || !Array.isArray(st.subs)) st = { subs: [{ name: 'English', date: local(21), need: 2 }, { name: 'Maths', date: local(24), need: 3 }, { name: 'Science', date: local(28), need: 1 }], slots: 2, rest: 0, done: {} };
      el.innerHTML = `<div class="panel wide"><div id="rp-subs"></div><div class="row"><button id="rp-add">Add a subject</button></div>
        <div class="row"><label>Sessions a day (about 30 minutes each)<select id="rp-slots">${[1, 2, 3, 4].map(n => `<option>${n}</option>`).join('')}</select></label><label>Rest day<select id="rp-rest"><option value="-1">None</option>${['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((d, i) => `<option value="${i}">${d}</option>`).join('')}</select></label></div>
        <p class="note">Saved in this browser only. Tick a session when it is done.</p><p class="big" id="rp-sum" aria-live="polite"></p><div id="rp-out"></div><div class="row"><button class="pri" id="rp-print">Print plan</button><button id="rp-clr">Clear ticks</button></div>
        <details><summary>Make each session count</summary><ul><li>Test yourself first, then check your notes. Rereading feels easy but fades quickly.</li><li>Do two or three questions from an older topic at the start.</li><li>Write down each mistake and redo it two days later.</li><li>Take a five-minute break between sessions, and sleep before an exam.</li></ul></details></div>`;
      const $ = i => el.querySelector('#rp-' + i), esc = TT.esc; let plan = [];
      const rows = () => { $('subs').innerHTML = st.subs.map((s, i) => `<div class="row" data-i="${i}"><label class="grow">Subject<input data-k="name" maxlength="40" value="${esc(s.name)}"></label><label>Exam date<input type="date" data-k="date" value="${esc(s.date)}"></label><label>How is it going?<select data-k="need"><option value="1">Confident</option><option value="2">Okay</option><option value="3">Needs work</option></select></label><button data-del aria-label="Remove ${esc(s.name || 'subject')}">Remove</button></div>`).join(''); st.subs.forEach((s, i) => { $('subs').querySelector(`[data-i="${i}"] select`).value = s.need; }); };
      const show = () => {
        TT.store.set('revplan', st); plan = TT.revPlan(st.subs, local(0), +st.slots, +st.rest);
        const all = plan.reduce((n, d) => n + d.do.length, 0);
        $('sum').textContent = all ? `${all} sessions until your last exam` : 'Add a subject with an exam date after today.';
        $('out').innerHTML = plan.length ? `<div class="scroll"><table><tbody>${plan.map(d => `<tr><th scope="row">${nice(d.date)}</th><td>${d.exam.length ? `<b>Exam: ${esc(d.exam.join(', '))}</b> ` : ''}${d.do.length ? d.do.map((n, k) => { const id = `${d.date}|${k}|${n}`; return `<label style="display:inline-flex;gap:6px;align-items:center;margin-right:14px"><input type="checkbox" style="width:auto" data-d="${esc(id)}"${st.done[id] ? ' checked' : ''}>${esc(n)}</label>`; }).join('') : d.exam.length ? '' : 'Rest'}</td></tr>`).join('')}</tbody></table></div>` : '';
      };
      $('slots').value = st.slots; $('rest').value = st.rest;
      $('subs').onchange = e => { const i = e.target.closest('[data-i]')?.dataset.i, k = e.target.dataset.k; if (k) { st.subs[i][k] = k === 'need' ? +e.target.value : e.target.value; show(); } };
      $('subs').onclick = e => { if ('del' in e.target.dataset) { st.subs.splice(e.target.closest('[data-i]').dataset.i, 1); rows(); show(); } };
      $('add').onclick = () => { if (st.subs.length < 12) { st.subs.push({ name: '', date: local(30), need: 2 }); rows(); show(); $('subs').lastElementChild.querySelector('input').focus(); } };
      $('slots').onchange = e => { st.slots = +e.target.value; show(); }; $('rest').onchange = e => { st.rest = +e.target.value; show(); };
      $('out').onchange = e => { const d = e.target.dataset.d; if (d) { if (e.target.checked) st.done[d] = 1; else delete st.done[d]; TT.store.set('revplan', st); } };
      $('clr').onclick = () => { st.done = {}; show(); };
      $('print').onclick = () => TT.worksheet.printHtml(`<h1>My revision plan</h1><table>${plan.map(d => `<tr><td>${nice(d.date)}</td><td>${d.exam.length ? `<b>Exam: ${esc(d.exam.join(', '))}</b> ` : ''}${d.do.map(n => '☐ ' + esc(n)).join(' &nbsp; ') || (d.exam.length ? '' : 'Rest')}</td></tr>`).join('')}</table>`);
      rows(); show();
    }
  };
})(globalThis.TT = globalThis.TT || {});
