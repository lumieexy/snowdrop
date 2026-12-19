(TT => {
  // ---- Pure logic (tested in checks/cloze.js) ----
  // A passage with numbered gaps [1], [2], ... Each gap has three choices. Gaps are grammar (verb form, connective)
  // or vocabulary (the word that fits the meaning). Choices are shuffled, so the right one is not always first.
  const G = (text, blanks, band) => ({ text, blanks, band });
  const g = (opts, kind) => ({ opts, a: 0, kind });
  const BANK = [
    G(['The sun rose over the hill.', 'Birds began to [1] in the tall trees, and the farmer [2] up early.', 'He [3] the hens and then walked to the barn.'], [g(['sing', 'sings', 'sang'], 'grammar'), g(['got', 'get', 'gets'], 'grammar'), g(['fed', 'feed', 'feeds'], 'grammar')], 'P3–P4'),
    G(['Lena wanted to bake a cake for her sister.', 'She [1] the flour and sugar into a big bowl.', 'Then she [2] the eggs and stirred the mixture [3] it was smooth.'], [g(['mixed', 'mix', 'mixes'], 'grammar'), g(['cracked', 'crack', 'cracks'], 'grammar'), g(['until', 'because', 'before'], 'grammar')], 'P3–P4'),
    G(['Max got ready for school in a hurry.', 'It was raining, so he put on his [1] and took his [2].', 'He was [3] of being late, so he ran to the bus stop.'], [g(['raincoat', 'sunglasses', 'sandals'], 'vocabulary'), g(['umbrella', 'ruler', 'sandwich'], 'vocabulary'), g(['afraid', 'proud', 'hungry'], 'vocabulary')], 'P3–P4'),
    G(['After dinner, the family went to the park.', 'The dog [1] under the bench to keep cool.', 'The children [2] on the swings for an hour.', 'Dad [3] a ball across the grass.'], [g(['lay', 'flew', 'swam'], 'vocabulary'), g(['played', 'play', 'plays'], 'grammar'), g(['threw', 'throws', 'throw'], 'grammar')], 'P3–P4'),
    G(['Scientists had long [1] that the ocean was warming.', 'Their [2] measurements finally proved it.', '[3] the new data, governments agreed to act.'], [g(['suspected', 'suspect', 'suspects'], 'grammar'), g(['careful', 'carefully', 'carelessly'], 'grammar'), g(['Because of', 'Despite', 'Except'], 'grammar')], 'P5–P6'),
    G(['The village had changed a great deal since the railway [1].', 'Shops that once [2] only fresh bread now sold cakes and coffee.', 'Yet the old market still [3] every Sunday.'], [g(['arrived', 'arrive', 'arriving'], 'grammar'), g(['sold', 'sell', 'selling'], 'grammar'), g(['meets', 'meet', 'meeting'], 'grammar')], 'P5–P6'),
    G(['The explorers had to [1] their way through the dense jungle.', 'Every night they [2] their tents on hard ground.', 'Their food supply was [3], so they rationed it carefully.'], [g(['cut', 'shout', 'paint'], 'vocabulary'), g(['pitched', 'pinned', 'painted'], 'vocabulary'), g(['running low', 'running fast', 'running over'], 'vocabulary')], 'P5–P6'),
    G(['Hana was determined to [1] the swimming race.', 'Although her legs felt tired, she kept [2] harder.', 'When she finally touched the wall first, her coach [3] with joy.'], [g(['win', 'wins', 'won'], 'grammar'), g(['trying', 'tried', 'try'], 'grammar'), g(['cheered', 'cheers', 'cheer'], 'grammar')], 'P5–P6')
  ];
  const BANDS = ['P3–P4', 'P5–P6'];
  TT.cloze = {
    bank: BANK, bands: BANDS,
    // A random passage from a band, with each gap's choices shuffled.
    make: (band = 'P3–P4', rnd = Math.random) => {
      const list = BANK.filter(p => p.band === band);
      const base = list[Math.floor(rnd() * list.length)];
      return { ...base, blanks: base.blanks.map(b => {
        const order = b.opts.map((o, j) => ({ o, j })).sort(() => rnd() - 0.5);
        return { opts: order.map(x => x.o), a: order.findIndex(x => x.j === b.a), kind: b.kind };
      }) };
    },
    check: (q, picks) => q.blanks.every((b, n) => picks[n] === b.a),
    // Per gap: true when that gap's pick is right.
    gaps: (q, picks) => q.blanks.map((b, n) => picks[n] === b.a)
  };

  // ---- Interface ----
  TT.tools.cloze = {
    name: 'Cloze passages', subject: 'English', level: 'P3–P6',
    blurb: 'Read a short passage with gaps and choose the word that fits each gap. Grammar gaps test verb forms and connectives; vocabulary gaps test meaning.',
    mount(el) {
      let band = 'P3–P4', p = TT.cloze.make(band);
      el.innerHTML = `<style>.cz-chip{min-height:40px;margin:2px}.cz-ok{color:var(--ok);font-weight:700}.cz-no{color:var(--bad);font-weight:700}</style>
        <div role="group" aria-label="Level" id="cz-band"></div>
        <div id="cz-p" style="font:17px/1.9 Nunito,sans-serif;margin-top:10px"></div>
        <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">
          <button id="cz-hint" type="button">Give me a hint</button>
          <button id="cz-chk" class="pri" type="button">Check</button>
          <button id="cz-show" type="button" hidden>Show answers</button>
          <button id="cz-new" type="button">Another passage</button>
        </div>
        <p id="cz-hi" class="note" style="margin-top:8px"></p>
        <p id="cz-r" aria-live="polite" style="margin-top:10px"></p>
        <ul id="cz-gaps" style="padding-left:1.4em" hidden></ul>`;
      const $ = id => el.querySelector('#' + id);
      let wrong = 0;
      const chips = () => {
        $('cz-band').innerHTML = BANDS.map(b => `<button type="button" class="cz-chip" data-k="${b}" aria-pressed="${b === band}">${b}</button>`).join('');
        $('cz-band').querySelectorAll('button').forEach(b => b.onclick = () => { band = b.dataset.k; p = TT.cloze.make(band); draw(); chips(); });
      };
      const blank = (n) => {
        const b = p.blanks[n - 1];
        return `<select data-n="${n - 1}" aria-label="Gap ${n}" style="font:600 16px Nunito,sans-serif;min-height:40px;margin:0 2px"><option value="">choose</option>${b.opts.map((o, j) => `<option value="${j}">${o}</option>`).join('')}</select>`;
      };
      const draw = () => {
        const parts = p.text.map(line => line.split(/\[(\d)\]/));
        $('cz-p').innerHTML = parts.map(segs => `<p>${segs.map((s, j) => j % 2 === 1 ? blank(+s) : s).join('')}</p>`).join('');
        $('cz-r').textContent = ''; $('cz-r').className = ''; $('cz-hi').textContent = ''; $('cz-gaps').hidden = true; $('cz-show').hidden = true; wrong = 0; $('cz-hint').disabled = false;
      };
      $('cz-hint').onclick = () => { $('cz-hi').textContent = 'Read the whole sentence. For a verb, check the tense; for a vocabulary gap, ask what makes sense in the story.'; $('cz-hint').disabled = true; };
      $('cz-chk').onclick = () => {
        const picks = []; $('cz-p').querySelectorAll('select').forEach(s => picks[+s.dataset.n] = s.value === '' ? -1 : +s.value);
        if (picks.some(x => x === -1)) { $('cz-r').className = 'cz-no'; $('cz-r').textContent = 'Choose an answer for every gap first.'; return; }
        const ok = TT.cloze.check(p, picks), res = TT.cloze.gaps(p, picks);
        $('cz-gaps').innerHTML = res.map((r, n) => `<li class="${r ? 'cz-ok' : 'cz-no'}">Gap ${n + 1}: ${r ? 'right' : 'not right yet'} (${p.blanks[n].kind === 'grammar' ? 'check the verb form or connective' : 'check the meaning'})</li>`).join('');
        $('cz-gaps').hidden = false;
        $('cz-r').className = ok ? 'cz-ok' : 'cz-no';
        $('cz-r').textContent = ok ? 'All gaps are right.' : 'Some gaps are not right yet. Read each sentence again.';
        if (!ok) { wrong++; if (wrong >= 2) $('cz-show').hidden = false; }
      };
      $('cz-show').onclick = () => {
        $('cz-p').querySelectorAll('select').forEach((s, n) => s.value = String(p.blanks[n].a));
        $('cz-r').className = 'cz-ok'; $('cz-r').textContent = 'The right answers are now selected.';
      };
      $('cz-new').onclick = () => { p = TT.cloze.make(band); draw(); };
      chips(); draw();
    }
  };
})(globalThis.TT = globalThis.TT || {});
