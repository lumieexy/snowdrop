(TT => {
  // Every level and subject taught. Course files load on demand from content/<key>.js.
  TT.levels = [
    ['Primary Maths', ['P1', 'P2', 'P3', 'P4', 'P5', 'P6'], 'maths'],
    ['Primary Science', ['P3', 'P4', 'P5', 'P6'], 'science'],
    ['Primary English', ['P1', 'P2', 'P3', 'P4', 'P5', 'P6'], 'english'],
    ['Primary Chinese', ['P1', 'P2', 'P3', 'P4', 'P5', 'P6'], 'chinese'],
    ['English (G2 & G3)', ['Sec 1', 'Sec 2', 'Sec 3', 'Sec 4'], 'english'],
    ['English (G1)', ['Sec 1', 'Sec 2', 'Sec 3', 'Sec 4'], 'engg1'],
    ['Chinese (G2 & G3)', ['Sec 1', 'Sec 2', 'Sec 3', 'Sec 4'], 'chinese'],
    ['Chinese (G1)', ['Sec 1', 'Sec 2', 'Sec 3', 'Sec 4'], 'chig1'],
    ['Maths (G1)', ['Sec 1', 'Sec 2', 'Sec 3', 'Sec 4'], 'mathsg1'],
    ['Science (G1)', ['Sec 1', 'Sec 2', 'Sec 3', 'Sec 4'], 'scig1'],
    ['E Maths (G2 & G3)', ['Sec 1', 'Sec 2', 'Sec 3', 'Sec 4'], 'emaths'],
    ['A Maths (G3)', ['Sec 3', 'Sec 4'], 'amaths'],
    ['Combined Physics (G2 & G3)', ['Sec 1', 'Sec 2'], 'cphys'],
    ['Combined Chemistry (G2 & G3)', ['Sec 1', 'Sec 2'], 'cchem'],
    ['Pure Physics (G3)', ['Sec 3', 'Sec 4'], 'phys'],
    ['Pure Chemistry (G3)', ['Sec 3', 'Sec 4'], 'chem'],
    ['Combined Biology (G2 & G3)', ['Sec 1', 'Sec 2'], 'cbio'],
    ['Pure Biology (G3)', ['Sec 3', 'Sec 4'], 'bio'],
    ['Combined Science (G2 & G3)', ['Sec 3', 'Sec 4'], 'csci'],
    ['Computing (G3)', ['Sec 3', 'Sec 4'], 'computing'],
    ['Geography (G2 & G3)', ['Sec 1', 'Sec 2', 'Sec 3', 'Sec 4'], 'geog'],
    ['H2 Mathematics (A-Level)', ['JC1', 'JC2'], 'h2maths'],
    ['H1 Mathematics (A-Level)', ['JC1', 'JC2'], 'h1maths'],
    ['H2 Physics (A-Level)', ['JC1', 'JC2'], 'h2phys'],
    ['H1 Physics (A-Level)', ['JC1', 'JC2'], 'h1phys'],
    ['H2 Chemistry (A-Level)', ['JC1', 'JC2'], 'h2chem'],
    ['H1 Chemistry (A-Level)', ['JC1', 'JC2'], 'h1chem'],
    ['H2 Biology (A-Level)', ['JC1', 'JC2'], 'h2bio'],
    ['H1 Biology (A-Level)', ['JC1', 'JC2'], 'h1bio'],
    ['H2 Computing (A-Level)', ['JC1', 'JC2'], 'h2comp']
  ];
  TT.courseKey = (lv, s) => lv.toLowerCase().replace(/\s+/g, '') + '-' + s;
  TT.hasCourse = k => (TT.contentKeys || []).includes(k);
  const loading = {};
  TT.loadCourse = k => TT.courses[k] ? Promise.resolve(TT.courses[k]) : (loading[k] = loading[k] || new Promise((ok, no) => {
    const s = document.createElement('script'); s.src = `content/${k}.js`;
    s.onload = () => TT.courses[k] ? ok(TT.courses[k]) : no(new Error('empty')); s.onerror = () => { delete loading[k]; no(new Error('missing')); };
    document.head.append(s);
  }));
  const D = { easy: 'Easy', medium: 'Medium', hard: 'Hard', real: 'Real world' };
  TT.diffNames = D;
  const f = TT.fmt, e = TT.esc;
  const pic = (svg, cap) => svg ? `<figure class="pic">${svg}${cap ? `<figcaption>${f(cap)}</figcaption>` : ''}</figure>` : '';
  TT.svgSafe = s => /^<svg[\s>]/.test((s || '').trim()) && !/<script|on\w+\s*=|href|<image|<foreignObject/i.test(s) ? s : '';

  TT.tools.lessons = {
    name: 'Lessons', subject: 'All subjects', level: 'P1–JC2', blurb: 'Lesson plans by level and topic, with examples, tools and practice.',
    mount(el) {
      const [, , k, tid] = location.hash.split('/');
      if (!k) return levels(el);
      el.innerHTML = '<p class="note">Loading lessons…</p>';
      TT.loadCourse(k).then(c => tid ? topic(el, c, tid) : course(el, c)).catch(() => { el.innerHTML = '<p class="bad">That level is not ready yet.</p><p><a class="btn" href="#t/lessons">All levels</a></p>'; });
    }
  };

  const levels = el => {
    el.innerHTML = `<div class="levels">${TT.levels.map(([name, lv, s]) => `<div class="lvgroup"><h3>${name}</h3><div class="row">${lv.map(l => { const k = TT.courseKey(l, s); return TT.hasCourse(k) ? `<a class="btn pri" href="#t/lessons/${k}">${l}</a>` : `<span class="btn soon" aria-disabled="true">${l} <small>soon</small></span>`; }).join('')}</div></div>`).join('')}</div>`;
  };

  const course = (el, c) => {
    el.innerHTML = `
      <p class="row"><a class="btn" href="#t/lessons">All levels</a><a class="btn" href="#t/paper/${c.key}">Make a worksheet or test</a></p>
      <h2>${e(c.level)} ${e(c.subject)}</h2>
      <p class="note">${e(c.syllabus)}${c.note ? ' · ' + f(c.note) : ''}</p>
      <p>Choose a topic to open it.</p>
      <div class="topicgrid">${c.topics.map((t, i) => `<a class="topiccard" href="#t/lessons/${c.key}/${t.id}"><span class="tn">${i + 1}</span><b>${f(t.title)}</b><small>${f(t.strand)}</small><span>${f(t.hook)}</span></a>`).join('')}</div>`;
  };

  const topic = (el, c, tid) => {
    const i = c.topics.findIndex(t => t.id === tid), t = c.topics[i];
    if (!t) return course(el, c);
    const prev = c.topics[i - 1], next = c.topics[i + 1], tu = t.tutor || {};
    const byD = Object.keys(D).map(d => [d, t.questions.filter(q => q.diff === d)]).filter(([, qs]) => qs.length);
    const total = tu.plan ? tu.plan.reduce((a, p) => a + p[0], 0) : 0;
    el.innerHTML = `
    <article class="lesson">
      <p class="row"><a class="btn" href="#t/lessons/${c.key}">${e(c.level)} ${e(c.subject)} topics</a>${prev ? `<a class="btn" href="#t/lessons/${c.key}/${prev.id}">← ${f(prev.title)}</a>` : ''}${next ? `<a class="btn" href="#t/lessons/${c.key}/${next.id}">${f(next.title)} →</a>` : ''}</p>
      <div class="lhero"><small>Topic ${i + 1} · ${f(t.strand)}</small><h2>${f(t.title)}</h2><p class="hook">${f(t.hook)}</p></div>
      <div class="bigidea"><b>The big idea</b>${t.bigIdea.map(s => `<p>${f(s)}</p>`).join('')}</div>
      <h3>Let's learn</h3>
      <div class="learn">${t.learn.map((l, j) => `<div class="lcard"><span class="ln">${j + 1}</span><h4>${f(l.h)}</h4><p>${f(l.p)}</p>${pic(TT.svgSafe(l.svg), l.cap)}</div>`).join('')}</div>
      <h3>Watch me do it</h3>
      ${t.examples.map((x, j) => `<div class="example" data-j="${j}"><p class="eq pl">${f(x.q)}</p><ol class="esteps">${x.steps.map(s => `<li class="pl" hidden>${f(s)}</li>`).join('')}</ol><p class="eans" hidden>Answer: <b class="pl">${f(x.answer)}</b></p><button class="pri enext">Show the first step</button></div>`).join('')}
      <div class="twocol">
        <div class="card"><h3>Key words</h3><dl class="words">${t.words.map(([w, m]) => `<dt>${f(w)}</dt><dd>${f(m)}</dd>`).join('')}</dl></div>
        <div class="card remember"><h3>Remember</h3><ul>${t.remember.map(r => `<li>${f(r)}</li>`).join('')}</ul></div>
      </div>
      <h3>Play with it</h3>
      <div class="row">${t.tools.filter(id => TT.tools[id]).map(id => `<button class="playbtn" data-tool="${id}" aria-pressed="false">${e(TT.tools[id].name)}</button>`).join('') || '<span class="note">Tools for this topic are coming.</span>'}</div>
      <div class="playarea" id="ls-play" hidden></div>
      <h3>Practice</h3>
      <div class="row"><button id="ls-all">Show all answers</button><a class="btn pri" href="#t/paper/${c.key}/${t.id}">Make a worksheet on this topic</a></div>
      ${byD.map(([d, qs]) => `<div class="pgroup"><h4 class="dtag d-${d}">${D[d]}</h4><ol class="pq">${qs.map(q => `<li><span class="pl">${f(q.q)}</span> <span class="mk">[${q.marks}]</span>${pic(TT.svgSafe(q.svg))}<details><summary>Answer and working</summary><p><b class="pl">${f(String(q.answer))}</b></p><ol class="work">${q.steps.map(([s, m]) => `<li><span class="pl">${f(s)}</span> <span class="mk">${m} mark${m > 1 ? 's' : ''}</span></li>`).join('')}</ol></details></li>`).join('')}</ol></div>`).join('')}
      <details class="tutorbox"><summary>Tutor notes: goals, lesson plan, common mistakes</summary>
        <h4>Learning goals</h4><ul>${(tu.goals || []).map(g => `<li>${f(g)}</li>`).join('')}</ul>
        ${tu.plan ? `<h4>Lesson plan · ${total} min</h4><div class="plan">${tu.plan.map(([m, a]) => `<div class="prow"><span class="pm">${m} min</span><div class="pbar"><i style="width:${m / total * 100}%"></i></div><span>${f(a)}</span></div>`).join('')}</div>` : ''}
        <h4>Teaching notes</h4><ul>${(tu.notes || []).map(g => `<li>${f(g)}</li>`).join('')}</ul>
        <h4>Common mistakes</h4><ul class="oops">${(tu.mistakes || []).map(g => `<li>${f(g)}</li>`).join('')}</ul>
        ${tu.resources?.length ? `<h4>Bring</h4><ul>${tu.resources.map(g => `<li>${f(g)}</li>`).join('')}</ul>` : ''}
      </details>
    </article>`;
    el.querySelectorAll('.example').forEach(x => {
      const b = x.querySelector('.enext'), steps = [...x.querySelectorAll('.esteps li')], ans = x.querySelector('.eans');
      b.onclick = () => { const n = steps.find(s => s.hidden); if (n) { n.hidden = false; b.textContent = steps.some(s => s.hidden) ? 'Next step' : 'Show the answer'; } else { ans.hidden = false; b.hidden = true; } };
    });
    const play = el.querySelector('#ls-play');
    el.querySelectorAll('.playbtn').forEach(b => b.onclick = () => {
      const on = b.getAttribute('aria-pressed') !== 'true';
      el.querySelectorAll('.playbtn').forEach(o => o.setAttribute('aria-pressed', 'false'));
      play.innerHTML = ''; play.hidden = !on;
      if (on) { b.setAttribute('aria-pressed', 'true'); const box = document.createElement('div'); play.append(box); TT.tools[b.dataset.tool].mount(box); TT.expertMode?.(box, b.dataset.tool); TT.motion?.(box); play.scrollIntoView({ block: 'nearest' }); }
    });
    const all = el.querySelector('#ls-all');
    all.onclick = () => { const open = all.textContent.startsWith('Show'); el.querySelectorAll('.pq details').forEach(x => x.open = open); all.textContent = open ? 'Hide all answers' : 'Show all answers'; };
    scrollTo(0, 0);
  };
})(globalThis.TT = globalThis.TT || {});
