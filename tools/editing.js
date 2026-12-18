(TT => {
  const L = TT.lang;
  // [wrong>right] marks the one mistake in each sentence.
  const bank = `
0|She [goed>went] to the shop with her mother.|Go becomes went in the past.
0|There are two [dog>dogs] in the garden.|Two means more than one, so add s.
0|I [has>have] a red balloon.|Use have with I.
0|My [freind>friend] is kind.|Remember: friend ends with end.
0|He is [play>playing] with his cars.|Is + verb + ing for now.
0|We ate an [orenge>orange] after lunch.|The word is spelt o-r-a-n-g-e.
1|The boys [was>were] late for school this morning.|Boys is plural: were.
1|He is the [goodest>best] runner in the class.|Good, better, best.
1|They [beleived>believed] every word of the story.|i before e in believe.
1|She can [swims>swim] very fast.|After can, use the plain verb.
1|The children played [quiet>quietly] in the corner.|How did they play? Quietly, with -ly.
1|Yesterday Mother [buyed>bought] a new kettle.|Buy becomes bought.
2|One of my cousins [live>lives] in Penang.|The subject is One, so lives.
2|The police [is>are] looking for the missing boy.|Police always takes a plural verb.
2|He was [embarassed>embarrassed] by the mistake.|Double r and double s.
2|I have never [saw>seen] such a large crab.|Have is followed by seen.
2|The puppy wagged [it's>its] tail happily.|Its shows belonging. It's means it is.
2|She prefers tea [than>to] coffee.|Prefer one thing to another.
3|I look forward to [meet>meeting] you next week.|Look forward to is followed by -ing.
3|Please [except>accept] my apology for the delay.|Accept means receive. Except means leaving out.
3|We discussed [about>] the plan this morning.|Discuss already means talk about, so take about out.
3|The shop [have>has] closed for the day.|One shop: has.
3|Your order will arrive [in>on] Monday.|Use on with days.
3|He works [hardly>hard] every day to earn more.|Hardly means almost not at all.
4|The [amount>number] of students has increased.|Students can be counted: number.
4|Each employee must bring [there>their] own laptop.|Their shows belonging.
4|The manager, as well as the cooks, [were>was] praised.|The subject is the manager.
4|We should, of [coarse>course], check the facts first.|Of course. Coarse means rough.
4|The news [have>has] spread across the island.|News is singular.
5|The policy has had little [affect>effect] on prices.|Effect is the noun here. Affect is usually the verb.
5|The [principle>principal] of the school addressed the parents.|A principal leads a school. A principle is a belief.
5|She is one of those writers who never [misses>miss] a deadline.|Who refers to writers, so the verb is plural.
5|He insisted, [irregardless>regardless] of the evidence, that we were lying.|Regardless is the standard word.
5|The film is [quiet>quite] unlike anything she has made before.|Quite means completely here. Quiet means silent.`.trim().split('\n').map(l => {
    const [b, s, why] = l.split('|'), m = s.match(/^(.*)\[(.+?)>(.*?)\](.*)$/);
    return { b: +b, pre: m[1], wrong: m[2], right: m[3], post: m[4], why, text: m[1] + m[2] + m[4], fixed: (m[1] + m[3] + m[4]).replace(/ {2,}/g, ' ') };
  });
  TT.editBank = bank;
  TT.tools.editing = {
    name: 'Error hunter', subject: 'English', level: 'P1–Sec 4', levels: true, words: 'editing proofreading spelling grammar mistakes g1 g2 g3',
    blurb: 'Find the mistake hidden in each sentence, fix it, and learn the rule so you stop making it.',
    mount(el) {
      const { CSS, top, tips, onBand } = L.ui;
      el.innerHTML = `${CSS}<div class="lk panel wide">${top('ed')}<div class="card"><p class="note" id="ed-do"></p><div class="lk-q lk-word" id="ed-q"></div><form class="row" id="ed-f" hidden><label class="grow">Write it correctly (leave it empty if the word should go)<input autocomplete="off" autocapitalize="off" spellcheck="false" id="ed-a"></label><button>Check</button></form>
        <p class="lk-fb" id="ed-fb" aria-live="polite"></p><div class="row"><button class="pri" id="ed-next">Next sentence</button><button id="ed-hint">Show me the mistake</button></div></div>${tips([
        ['Check verbs first', 'Does each verb match its subject and the time of the story?'], ['Then small words', 'Look at prepositions, a/an/the, and its or it\'s.'], ['Then spelling', 'Read the sentence backwards, one word at a time, so your brain cannot skip.']])}</div>`;
      const $ = i => el.querySelector('#ed-' + i);
      let it, last, found, right = 0, tried = 0, counted;
      const score = ok => { if (counted) return; counted = true; tried++; right += ok; $('sc').textContent = `${right} of ${tried} right first time`; };
      const reveal = () => { found = true; $('q').querySelector('[data-x]').classList.add('lk-wrong'); $('q').querySelectorAll('button').forEach(b => { b.disabled = true; }); $('f').hidden = false; $('do').textContent = 'Now fix it.'; $('hint').hidden = true; };
      const go = () => {
        for (let i = 0; i < 12; i++) { it = TT.pick(L.pool(bank, TT.level('ed'))); if (it !== last) break; }
        last = it; found = counted = false;
        const words = s => s.trim() ? s.trim().split(/\s+/).map(w => `<button type="button">${TT.esc(w)}</button>`).join(' ') + ' ' : '';
        const stick = it.post.match(/^[^\s]*/)[0]; // a full stop or comma stays with the wrong word
        $('q').innerHTML = words(it.pre) + `<button type="button" data-x>${TT.esc(it.wrong + stick)}</button> ` + words(it.post.slice(stick.length));
        $('f').hidden = true; $('a').value = ''; $('fb').textContent = ''; $('do').textContent = 'Tap the word that is wrong.'; $('hint').hidden = false;
        if (TT.level('ed') === 1) reveal(); // Easy points at the mistake
      };
      $('q').onclick = e => {
        const b = e.target.closest('button'); if (!b || found) return;
        if ('x' in b.dataset) { reveal(); $('fb').textContent = ''; $('a').focus(); } else { score(false); $('fb').innerHTML = `<b class="bad">"${TT.esc(b.textContent)}" is fine.</b> Keep looking.`; }
      };
      $('hint').onclick = () => { score(false); reveal(); };
      $('f').onsubmit = e => {
        e.preventDefault(); const ok = L.same($('a').value, it.right); score(ok);
        $('fb').innerHTML = `${ok ? '<b class="ok">Fixed!</b>' : '<b class="bad">Not quite.</b>'} ${TT.esc(it.fixed)}<br>${TT.esc(it.why)}`;
      };
      $('next').onclick = go; onBand(el, 'ed', go); go();
    }
  };
  TT.qmakers.editing = { make: lv => { const x = TT.pick(L.pool(bank, lv)); return { q: `Find the mistake and write the sentence correctly:\n${x.text}`, a: x.fixed }; } };
})(globalThis.TT = globalThis.TT || {});
