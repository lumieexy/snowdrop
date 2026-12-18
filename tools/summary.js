(TT => {
  const L = TT.lang;
  // A * marks a sentence that answers the task.
  const texts = [
    { b: 2, title: 'The school garden', task: 'What did the pupils gain from the garden?', max: 40, s: ['Last year, Class 5B turned a patch of bare soil into a garden.', 'The fence around it was painted blue.', '*The pupils learnt how to grow their own vegetables.', 'Some of the seeds came from a shop near the school.', '*Working in pairs, they also became better at sharing tasks.', 'It rained heavily in November.', '*Many said that they felt calmer after an hour among the plants.', 'The garden is open on Wednesdays.'] },
    { b: 3, title: 'Starting a part-time job', task: 'What should you do before you accept a part-time job?', max: 50, s: ['More teenagers are taking part-time jobs during the holidays.', '*Before you say yes, ask how much you will be paid and when.', 'Cafes and shops hire the most students in December.', '*Check how you will travel home if the shift ends late at night.', 'Some shops play loud music all day.', '*Talk to your family so that the hours do not clash with other plans.', 'My cousin once sold ice cream at a fair.', '*Read the agreement carefully, and ask about anything you do not understand.'] },
    { b: 4, title: 'Why we put things off', task: 'Explain why people delay tasks and how they can stop doing so.', max: 80, s: ['Almost everyone has stared at an unfinished task and then tidied a drawer instead.', '*People often delay because a task looks too large to begin.', '*Others are afraid that their work will not be good enough.', 'The word itself comes from Latin.', '*Breaking a job into ten-minute steps makes the start less frightening.', 'A kitchen timer costs only a few dollars.', '*Putting the phone in another room removes the easiest escape.', '*It also helps to tell a friend your deadline, because a promise is harder to break than a plan.', 'Writers have joked about deadlines for centuries.'] },
    { b: 5, title: 'The quiet return of repair', task: 'Summarise the benefits of repair groups and the obstacles they face.', max: 80, s: ['On the first Sunday of each month, a community hall fills with broken toasters.', '*Volunteers who mend household items keep usable goods out of landfills.', '*Visitors save the cost of a replacement, which matters most to poorer households.', 'One volunteer wears a hat shaped like a screwdriver.', '*Older people with practical skills find that their knowledge is valued again.', 'Tea and biscuits are served at three.', '*Yet many modern products are sealed with glue, so they cannot be opened without damage.', '*Spare parts are often unavailable or cost nearly as much as a new machine.', '*Most groups also depend on a handful of volunteers who may burn out.', 'The hall was once a cinema.'] }];
  TT.summaryTexts = texts;
  const clean = s => s.replace(/^\*/, ''), key = s => s[0] === '*';
  TT.tools.summary = {
    name: 'Summary trainer', subject: 'English', level: 'P5–Sec 4', levels: true, words: 'comprehension main points paraphrase own words g1 g2 g3',
    blurb: 'Tap the sentences that answer the task, then write a summary in your own words with a live word count.',
    mount(el) {
      const { CSS, top, tips, onBand } = L.ui;
      el.innerHTML = `${CSS}<div class="lk panel wide">${top('su')}<div class="row"><button id="su-next">Another passage</button></div><h2 id="su-ti"></h2><p><b id="su-task"></b></p><p class="note" id="su-hint"></p><div class="lk-prose card" id="su-t"></div>
        <div class="row"><button class="pri" id="su-chk">Check my points</button><button id="su-show">Show the points</button></div><p class="lk-fb" id="su-fb" aria-live="polite"></p>
        <label><b>Now write it in your own words</b><textarea id="su-w"></textarea></label><p id="su-wc" aria-live="polite"></p>
        <details class="card tt-teacher"><summary><b>Use my own passage</b></summary><textarea id="su-own" aria-label="My passage" placeholder="Paste a passage you have the right to use. Put * at the start of each sentence that is a key point, with one sentence on each line."></textarea><label>Task<input id="su-ot"></label><label>Word limit<input type="number" id="su-om" min="20" max="200" value="80"></label><button id="su-use">Use it</button></details>
        ${tips([['Read the task first', 'Underline what it asks for. Every point must answer it.'], ['Leave out', 'Examples, jokes, repeated ideas and interesting facts that do not answer the task.'], ['Use your own words', 'Change the words and the sentence shape, but keep the meaning.'], ['Join points', 'Use also, besides, however and as a result to save words.']])}</div>`;
      const $ = i => el.querySelector('#su-' + i); let t, on;
      const draw = () => { $('t').innerHTML = t.s.map((s, i) => `<button type="button" class="s" data-i="${i}" aria-pressed="${on.has(i)}">${TT.esc(clean(s))}</button>`).join(' '); };
      const set = x => {
        t = x; on = new Set(); const n = t.s.filter(key).length, lv = TT.level('su');
        $('ti').textContent = t.title; $('task').textContent = `${t.task} Use no more than ${t.max} words.`;
        $('hint').textContent = lv === 1 ? `There are ${n} points. The first one starts with "${clean(t.s.find(key)).split(' ').slice(0, 3).join(' ')} …".` : lv === 2 ? `There are ${n} points. Tap them.` : 'Tap every sentence that answers the task.';
        $('fb').textContent = ''; $('w').value = ''; draw(); count();
      };
      const pickT = () => { const a = L.pool(texts, TT.level('su'), Math.max(2, L.band())), b = a.filter(x => x !== t); set(TT.pick(b.length ? b : texts.filter(x => x !== t))); };
      const count = () => { const n = L.count($('w').value), over = n - t.max; $('wc').innerHTML = over > 0 ? `<b class="bad">${n} words: ${over} too many</b>` : `${n} of ${t.max} words`; };
      $('t').onclick = e => { const i = e.target.dataset.i; if (i == null) return; on.has(+i) ? on.delete(+i) : on.add(+i); draw(); $('t').querySelector(`[data-i="${i}"]`).focus(); };
      $('chk').onclick = () => { const hit = [...on].filter(i => key(t.s[i])).length, extra = on.size - hit, all = t.s.filter(key).length; $('fb').innerHTML = hit === all && !extra ? '<b class="ok">You found every point, and nothing extra.</b> Now put them in your own words.' : `${hit} of ${all} points found.${extra ? ` ${extra} of your choices ${extra === 1 ? 'does' : 'do'} not answer the task.` : ''}`; };
      $('show').onclick = () => { on = new Set(t.s.map((s, i) => key(s) ? i : -1).filter(i => i >= 0)); draw(); $('t').querySelectorAll('[aria-pressed=true]').forEach(b => b.classList.add('lk-key')); };
      $('w').oninput = count; $('next').onclick = pickT;
      $('use').onclick = () => { const s = $('own').value.split('\n').map(x => x.trim()).filter(Boolean); if (!s.some(key) || !$('ot').value.trim()) { $('fb').textContent = 'Add a task, and mark at least one key sentence with *.'; return; } set({ title: 'My passage', task: $('ot').value.trim(), max: Math.max(20, Math.min(200, +$('om').value || 80)), s }); };
      onBand(el, 'su', pickT); pickT();
    }
  };
  TT.qmakers.summary = { make: lv => { const t = TT.pick(L.pool(texts, lv, Math.max(2, L.band()))), n = t.s.filter(key).length; return { q: `${t.title}\n${t.s.map(clean).join(' ')}\n\n${t.task} Use your own words, in no more than ${t.max} words.${lv < 3 ? ` (${n} points)` : ''}`, a: 'Points: ' + t.s.filter(key).map(clean).join(' ') }; } };
})(globalThis.TT = globalThis.TT || {});
