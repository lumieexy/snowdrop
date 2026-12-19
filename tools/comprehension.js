(TT => {
  // ---- Pure logic (tested in checks/comprehension.js) ----
  // Each passage has questions of four kinds: literal, inference, vocabulary and reference. A question is answered
  // in two steps: pick the answer, then tap the sentence (ev, counted from 0) that proves it.
  const P = (band, title, text, qs) => ({ band, title, text, qs });
  const BANK = [
    P('P4', 'The Lost Kite', ['Amir flew his new kite at the park on Saturday.', 'The wind was strong, and the kite rose higher than the trees.', 'Suddenly a gust pulled the string out of his hands.', 'Amir ran after the kite, but it drifted over the pond.', 'A kind lady with a long stick hooked it out of the reeds.', 'Amir thanked her and promised to hold the string tighter next time.'],
      [{ kind: 'literal', q: 'What pulled the kite away from Amir?', opts: ['A strong gust of wind', 'A bird', 'A dog', 'The lady'], a: 0, ev: 2 },
       { kind: 'inference', q: 'What can we tell about how Amir felt at the end?', opts: ['He was grateful and determined', 'He was angry at the lady', 'He wanted to give up', 'He was bored'], a: 0, ev: 5 },
       { kind: 'vocabulary', q: 'What does "hooked" mean in "hooked it out of the reeds"?', opts: ['Caught and pulled', 'Broke', 'Threw away', 'Painted'], a: 0, ev: 4 },
       { kind: 'reference', q: 'In sentence 5, what does "it" refer to in "hooked it out of the reeds"?', opts: ['The kite', 'The pond', 'The reeds', 'The string'], a: 0, ev: 4 }]),
    P('P4', 'The Garden Class', ['Mrs Lim\'s class started a garden behind the school.', 'They planted beans, carrots and sunflowers in neat rows.', 'Every day someone checked the soil to see if it was dry.', 'When the soil was dry, the children carried water in small cans.', 'One night it rained until morning, so nobody needed to water the plants.', 'By the end of term, the sunflowers were taller than the children.'],
      [{ kind: 'literal', q: 'Why did nobody need to water the plants one morning?', opts: ['It rained until morning', 'The sun was too hot', 'The class was on holiday', 'The cans were empty'], a: 0, ev: 4 },
       { kind: 'inference', q: 'What can we tell about how the children cared for the garden?', opts: ['They looked after it carefully', 'They did not care about it', 'They wanted to sell it', 'They were afraid of it'], a: 0, ev: 2 },
       { kind: 'vocabulary', q: 'What does "neat" mean in "in neat rows"?', opts: ['Tidy and in order', 'Dirty', 'Very large', 'Hidden'], a: 0, ev: 1 },
       { kind: 'reference', q: 'In sentence 2, what does "They" refer to?', opts: ['Mrs Lim\'s class', 'The beans', 'The sunflowers', 'The school'], a: 0, ev: 0 }]),
    P('P4', 'The Sandcastle', ['Joel and his cousin built a sandcastle at the beach every summer.', 'This year they made towers, a moat and a bridge of driftwood.', 'The tide came in before they could finish the walls.', 'Joel felt disappointed, but his cousin laughed and started digging again.', 'By sunset they had built the tallest castle on the beach.'],
      [{ kind: 'literal', q: 'What did they make this year?', opts: ['Towers, a moat and a bridge', 'A boat', 'A fort of stones', 'Nothing'], a: 0, ev: 1 },
       { kind: 'inference', q: 'Why did Joel feel disappointed?', opts: ['The tide came in before the walls were finished', 'His cousin was unkind', 'The beach was closed', 'He lost his spade'], a: 0, ev: 2 },
       { kind: 'vocabulary', q: 'What does "disappointed" mean in this story?', opts: ['Sad because something did not turn out as hoped', 'Very happy', 'Very tired', 'Angry at the sea'], a: 0, ev: 3 },
       { kind: 'reference', q: 'In sentence 2, what does "they" refer to in "they made towers"?', opts: ['Joel and his cousin', 'The waves', 'The tide', 'The towers'], a: 0, ev: 0 }]),
    P('P4', 'The Library Card', ['Nadia wanted to borrow a book about sharks from the school library.', 'The librarian asked her to fill in a form with her name and class.', 'Nadia wrote carefully, and she made sure her class was correct.', 'Next, the librarian gave her a card with her name printed on it.', 'Nadia could borrow three books for two weeks at a time.', 'She chose a shark book with bright pictures of the ocean.'],
      [{ kind: 'literal', q: 'What did Nadia want to borrow?', opts: ['A book about sharks', 'A map', 'A puzzle', 'A computer'], a: 0, ev: 0 },
       { kind: 'inference', q: 'What can we tell about how Nadia felt about the library?', opts: ['She was excited about reading', 'She was afraid of books', 'She did not want a card', 'She found the form boring'], a: 0, ev: 5 },
       { kind: 'vocabulary', q: 'What does "borrow" mean in "could borrow three books"?', opts: ['Take something to use and give back later', 'Buy something', 'Give something away', 'Lose something'], a: 0, ev: 4 },
       { kind: 'reference', q: 'In sentence 4, what does "her" refer to in "gave her a card"?', opts: ['Nadia', 'The librarian', 'The school', 'The class'], a: 0, ev: 0 }]),
    P('P5', 'The Science Fair', ['Priya wanted to test whether music helped plants grow.', 'She planted eight beans in identical pots with the same soil.', 'Four pots were placed by the speaker, and four were kept in a quiet cupboard.', 'She watered all the pots with the same amount of water every day.', 'After two weeks, the plants by the speaker had grown taller than the others.', 'Priya wrote that her result was interesting, but she wanted to repeat the test with more beans.'],
      [{ kind: 'literal', q: 'How many beans did Priya plant?', opts: ['Four', 'Six', 'Eight', 'Twelve'], a: 2, ev: 1 },
       { kind: 'inference', q: 'Why did Priya water all the pots with the same amount?', opts: ['To make the test fair', 'Because the cupboard pots were dry', 'Because the speaker was broken', 'To hide her results'], a: 0, ev: 3 },
       { kind: 'vocabulary', q: 'What does "identical" mean in "identical pots"?', opts: ['Exactly the same', 'Very old', 'Broken', 'Expensive'], a: 0, ev: 1 },
       { kind: 'reference', q: 'In sentence 5, what does "the others" refer to?', opts: ['The plants kept in the cupboard', 'The beans', 'The pots by the speaker', 'The water'], a: 0, ev: 2 }]),
    P('P5', 'The Night Market', ['The night market in our town opens every Friday in the square.', 'Stallholders sell food, toys and clothes under bright lamps.', 'My brother always buys a bag of roasted chestnuts before we go home.', 'Last week the rain made the ground slippery, so the market closed early.', 'Even so, everyone agreed it was the best night of the month.', 'They talked about it for days afterwards.'],
      [{ kind: 'literal', q: 'When does the night market open?', opts: ['Every Friday', 'Every Monday', 'Only in summer', 'Every day'], a: 0, ev: 0 },
       { kind: 'inference', q: 'Why did the market close early last week?', opts: ['The rain made the ground slippery', 'The stallholders were tired of selling', 'The lamps broke', 'There were no customers'], a: 0, ev: 3 },
       { kind: 'vocabulary', q: 'What does "slippery" mean in "made the ground slippery"?', opts: ['Smooth and wet, so it is easy to slip', 'Very hot', 'Rough and dry', 'Loud'], a: 0, ev: 3 },
       { kind: 'reference', q: 'In sentence 6, what does "They" refer to?', opts: ['Everyone who went', 'The stallholders', 'The rain', 'The brothers'], a: 0, ev: 4 }]),
    P('P5', 'The Old Bridge', ['In 1890, a small village built a wooden bridge across the river.', 'The bridge was strong enough for carts, but not for heavy trucks.', 'Over the years, the wood began to rot, and the villagers worried about safety.', 'The council decided to replace it with a steel bridge that could carry much more weight.', 'Work started in spring, and builders worked carefully to keep the river clean.', 'Today the steel bridge is a favourite place for families to watch the boats.'],
      [{ kind: 'literal', q: 'What was the first bridge made of?', opts: ['Wood', 'Steel', 'Stone', 'Glass'], a: 0, ev: 0 },
       { kind: 'inference', q: 'Why did the council decide to replace the bridge?', opts: ['It could no longer be trusted to carry people safely', 'The villagers wanted a bigger river', 'The boats needed a new road', 'It was too beautiful to keep'], a: 0, ev: 2 },
       { kind: 'vocabulary', q: 'What does "rot" mean in "the wood began to rot"?', opts: ['Decay and become weak', 'Turn bright', 'Grow taller', 'Shine in the sun'], a: 0, ev: 2 },
       { kind: 'reference', q: 'In sentence 4, what does "it" refer to in "replace it"?', opts: ['The old wooden bridge', 'The river', 'The village', 'The boats'], a: 0, ev: 0 }]),
    P('P5', 'The Class Pet', ['Our class got a hamster named Biscuit at the start of term.', 'Every morning, Ravi and Mei took turns to feed him and clean his cage.', 'One Monday, Ravi forgot to fill the water bottle, and Biscuit looked thirsty all day.', 'Mei noticed and brought a bottle from home so Biscuit could drink.', 'After that, they made a checklist on the wall so nobody would forget again.', 'Biscuit seemed happy, and the children felt proud of their hard work.'],
      [{ kind: 'literal', q: 'What did Ravi and Mei do every morning?', opts: ['Fed Biscuit and cleaned his cage', 'Walked the dog', 'Painted the wall', 'Read a book'], a: 0, ev: 1 },
       { kind: 'inference', q: 'Why did they make a checklist?', opts: ['So nobody would forget to look after Biscuit', 'Because the hamster was lost', 'To sell the hamster to other classes', 'Because the teacher asked them to stop'], a: 0, ev: 4 },
       { kind: 'vocabulary', q: 'What does "took turns" mean in "took turns to feed him"?', opts: ['Each child did the job one after another', 'They spun around', 'They quarrelled', 'They stopped'], a: 0, ev: 1 },
       { kind: 'reference', q: 'In sentence 5, what does "they" refer to in "they made a checklist"?', opts: ['Ravi and Mei', 'The teacher', 'The hamster', 'The parents'], a: 0, ev: 1 }]),
    P('P6', 'A Question of Trust', ['Dr Osei had spent eleven years studying how coral reefs recover from bleaching.', 'Her latest results seemed to contradict an earlier study, published by a team she admired.', 'Rather than hide the difference, she repeated the experiment three times and shared every measurement.', 'Her colleagues at first doubted that the earlier team could have been wrong.', 'Eventually an independent group reached the same result, and the earlier team thanked her for her honesty.', 'Dr Osei said that science depends less on being right at once than on being willing to check.'],
      [{ kind: 'literal', q: 'How long had Dr Osei studied coral reefs?', opts: ['Eleven years', 'Three years', 'Thirty years', 'Two months'], a: 0, ev: 0 },
       { kind: 'inference', q: 'Why did Dr Osei share every measurement?', opts: ['To be open and let others check her work', 'To win a prize', 'To avoid repeating the experiment', 'To prove her colleagues wrong'], a: 0, ev: 2 },
       { kind: 'vocabulary', q: 'What does "contradict" mean in "seemed to contradict"?', opts: ['Disagree with', 'Agree with', 'Copy', 'Explain'], a: 0, ev: 1 },
       { kind: 'reference', q: 'In sentence 5, what does "her" refer to in "thanked her"?', opts: ['Dr Osei', 'The independent group', 'A colleague', 'The reef'], a: 0, ev: 0 }]),
    P('P6', 'The Failed Cake', ['The cake had looked perfect in the photograph, but Jun\'s version collapsed in the middle.', 'He had followed the recipe exactly, so he blamed the oven first.', 'Then he noticed that he had opened the oven door several times before the cake was set.', 'Cold air from the door can make a cake sink before it has risen properly.', 'He tried again the next weekend with a new cake, this time keeping the oven door closed and using a thermometer.', 'This time it rose evenly, and the middle stayed firm when he tested it with a skewer.'],
      [{ kind: 'literal', q: 'What did Jun blame first?', opts: ['The oven', 'The eggs', 'The photograph', 'The skewer'], a: 0, ev: 1 },
       { kind: 'inference', q: 'Why did the first cake sink?', opts: ['He opened the oven door too early', 'He used a bigger tin', 'He skipped the recipe', 'The weather was warmer'], a: 0, ev: 2 },
       { kind: 'vocabulary', q: 'What does "collapsed" mean in "collapsed in the middle"?', opts: ['Fell inward and sank', 'Grew taller', 'Turned golden', 'Split into pieces'], a: 0, ev: 0 },
       { kind: 'reference', q: 'In sentence 6, what does "it" refer to in "it rose evenly"?', opts: ['The second cake', 'The first cake', 'The recipe', 'The oven'], a: 0, ev: 4 }]),
    P('P6', 'The Night Sky', ['For centuries, sailors used the stars to find their way across the ocean.', 'The North Star stays almost still in the sky, so it helped travellers keep a steady direction.', 'Modern ships use satellites instead, but many navigators still learn the old star charts.', 'They believe the skills teach patience and careful observation.', 'Some schools now hold star-gazing nights so that students can see the constellations for themselves.', 'Such events show that old knowledge can still be useful.'],
      [{ kind: 'literal', q: 'What helped travellers keep a steady direction?', opts: ['The North Star', 'The moon', 'A compass made of glass', 'Ocean waves'], a: 0, ev: 1 },
       { kind: 'inference', q: 'Why do many navigators still learn star charts, even with satellites?', opts: ['They think the skills build patience and careful watching', 'Satellites are illegal', 'The charts are cheaper', 'They are afraid of the sea'], a: 0, ev: 3 },
       { kind: 'vocabulary', q: 'What does "constellations" mean in "see the constellations for themselves"?', opts: ['Groups of stars with names', 'Old ships', 'Star charts', 'Large telescopes'], a: 0, ev: 4 },
       { kind: 'reference', q: 'In sentence 4, what does "They" refer to?', opts: ['Navigators', 'Satellites', 'Students', 'Sailors who died'], a: 0, ev: 2 }]),
    P('P6', 'The Recycling Plan', ['When Ms Chan\'s class started a recycling plan, nobody knew how much paper they threw away.', 'For a week, the children sorted every bin and recorded the weight of paper, cans and bottles.', 'The results were surprising, because almost half of the paper could have been reused.', 'The school decided to place a clean box beside each classroom door for scrap paper.', 'Within a month, the amount sent to the bin had fallen by a third, and the pupils were proud of their progress.', 'Ms Chan said the plan worked because the children had seen the numbers for themselves.'],
      [{ kind: 'literal', q: 'How long did the children sort the bins at first?', opts: ['One week', 'One day', 'One month', 'Three days'], a: 0, ev: 1 },
       { kind: 'inference', q: 'Why did the amount of rubbish sent to the bin fall?', opts: ['Scrap paper went into clean boxes to be reused', 'The school closed the bins', 'The children stopped writing', 'The bins were emptied less often'], a: 0, ev: 3 },
       { kind: 'vocabulary', q: 'What does "recorded" mean in "recorded the weight"?', opts: ['Wrote down', 'Lost', 'Hid', 'Weighed twice'], a: 0, ev: 1 },
       { kind: 'reference', q: 'In sentence 6, what does "themselves" refer to?', opts: ['The children', 'Ms Chan', 'The bins', 'The boxes'], a: 0, ev: 1 }])
  ];
  const BANDS = ['P4', 'P5', 'P6'];
  TT.comprehension = {
    bank: BANK, bands: BANDS,
    // A random passage from one band.
    make: (band = 'P4', rnd = Math.random) => { const l = BANK.filter(p => p.band === band); return l[Math.floor(rnd() * l.length)]; },
    // Both steps: the chosen option (its index in q.opts) and the tapped sentence.
    check: (q, choice, sentence) => choice === q.a && sentence === q.ev
  };

  // ---- Interface ----
  TT.tools.comprehension = {
    name: 'Comprehension with evidence', subject: 'English', level: 'P4–P6',
    blurb: 'Read a passage, answer each question (literal, inference, vocabulary or reference), then tap the sentence that proves it.',
    mount(el) {
      let band = 'P4', p = TT.comprehension.make(band), k = 0, order = [], stage = 'answer', picked = null, wrong = 0;
      el.innerHTML = `<style>.cp-s{cursor:pointer;border-radius:6px;padding:0 2px}.cp-s[aria-pressed=true]{background:#cdeccd}.cp-ok{color:var(--ok);font-weight:700}.cp-no{color:var(--bad);font-weight:700}
        .cp-chip{min-height:40px;margin:2px}</style>
        <div role="group" aria-label="Level" id="cp-band"></div>
        <div id="cp-p" style="font:17px/1.8 Nunito,sans-serif;background:var(--soft);border-radius:14px;padding:14px 16px;margin-top:10px"></div>
        <p class="note" id="cp-kind" style="margin-top:12px"></p>
        <h3 id="cp-q" style="margin-top:4px"></h3>
        <div id="cp-opts" role="group" aria-label="Answers" style="display:flex;flex-direction:column;gap:8px"></div>
        <p class="note" id="cp-ask" style="margin-top:10px" hidden>Now tap the sentence in the passage that proves your answer.</p>
        <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">
          <button id="cp-hint" type="button">Give me a hint</button>
          <button id="cp-show" type="button" hidden>Show the sentence</button>
          <button id="cp-next" type="button">Next question</button>
          <button id="cp-new" type="button">Another passage</button>
        </div>
        <p id="cp-hi" class="note" style="margin-top:8px"></p>
        <p id="cp-r" aria-live="polite" style="margin-top:10px"></p>`;
      const $ = id => el.querySelector('#' + id);
      const chips = () => {
        $('cp-band').innerHTML = BANDS.map(b => `<button type="button" class="cp-chip" data-k="${b}" aria-pressed="${b === band}">${b}</button>`).join('');
        $('cp-band').querySelectorAll('button').forEach(b => b.onclick = () => { band = b.dataset.k; p = TT.comprehension.make(band); k = 0; draw(); chips(); });
      };
      const draw = () => {
        const cur = p.qs[k];
        // Passage: each sentence is tappable in the second step.
        $('cp-p').innerHTML = `<b>${p.title}</b><br>` + p.text.map((s, n) => `<span class="cp-s" data-n="${n}" role="button" tabindex="0">${s}</span>`).join(' ');
        $('cp-kind').textContent = `${cur.kind[0].toUpperCase() + cur.kind.slice(1)} question ${k + 1} of ${p.qs.length}`;
        $('cp-q').textContent = cur.q;
        order = cur.opts.map((_, i) => i).sort(() => Math.random() - 0.5); // shuffled display; a is the original index
        $('cp-opts').innerHTML = order.map((orig, j) => `<button type="button" class="cp-o" data-o="${orig}" style="text-align:left;min-height:44px">${cur.opts[orig]}</button>`).join('');
        $('cp-opts').querySelectorAll('button').forEach(b => b.onclick = () => {
          if (stage !== 'answer') return;
          picked = +b.dataset.o;
          if (picked === cur.a) { stage = 'evidence'; $('cp-r').className = 'cp-ok'; $('cp-r').textContent = 'Right answer. Now find the sentence that proves it.'; $('cp-ask').hidden = false; $('cp-opts').querySelectorAll('button').forEach(x => x.disabled = true); }
          else { wrong++; $('cp-r').className = 'cp-no'; $('cp-r').textContent = 'Not that one. Read the question again and try another answer.'; if (wrong >= 2) $('cp-show').hidden = false; }
        });
        stage = 'answer'; picked = null; wrong = 0;
        $('cp-ask').hidden = true; $('cp-r').textContent = ''; $('cp-r').className = ''; $('cp-hi').textContent = ''; $('cp-show').hidden = true; $('cp-hint').disabled = false;
        $('cp-p').querySelectorAll('.cp-s').forEach(s => s.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); s.click(); } });
        $('cp-p').querySelectorAll('.cp-s').forEach(s => s.onclick = () => {
          if (stage !== 'evidence') { $('cp-r').className = 'cp-no'; $('cp-r').textContent = 'Choose your answer first.'; return; }
          const n = +s.dataset.n, ok = TT.comprehension.check(cur, cur.a, n);
          $('cp-p').querySelectorAll('.cp-s').forEach(x => x.setAttribute('aria-pressed', 'false'));
          s.setAttribute('aria-pressed', 'true');
          $('cp-r').className = ok ? 'cp-ok' : 'cp-no';
          $('cp-r').textContent = ok ? 'That sentence proves it. Next question, or Another passage.' : 'Not that sentence. Look for the one that answers the question.';
        });
      };
      $('cp-hint').onclick = () => { $('cp-hi').textContent = p.qs[k].kind === 'vocabulary' ? 'Read the sentence around the word. What would make sense there?' : p.qs[k].kind === 'reference' ? 'Read the sentence before, and find the thing the word points back to.' : 'Find the sentence that answers the question most directly.'; $('cp-hint').disabled = true; };
      $('cp-show').onclick = () => { $('cp-r').className = 'cp-ok'; $('cp-r').textContent = `The answer is “${p.qs[k].opts[p.qs[k].a]}”.`; stage = 'evidence'; $('cp-ask').hidden = false; };
      $('cp-next').onclick = () => { k = (k + 1) % p.qs.length; draw(); };
      $('cp-new').onclick = () => { p = TT.comprehension.make(band); k = 0; draw(); };
      chips(); draw();
    }
  };
})(globalThis.TT = globalThis.TT || {});
