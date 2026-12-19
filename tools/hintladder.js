(TT => {
  // ---- Pure logic (tested in checks/hintladder.js) ----
  // Each question has hints from small to bigger, then the answer. Answers accept common forms: units, powers
  // (cm^2, cm2, cm²), subscripts (CO₂) and spaces or case.
  const Q = (subject, level, q, hints, answer, accept) => ({ subject, level, q, hints, answer, accept });
  const BANK = [
    Q('Maths', 'easy', 'Find the area of a triangle with base 10 cm and height 6 cm.', ['Which formula gives the area of a triangle?', 'Area = ½ × base × height.'], '30 cm²', ['30', '30cm2', '30cm²', '30 cm^2']),
    Q('Maths', 'easy', 'What is 15% of 60?', ['Find 10% first: divide by 10.', '10% of 60 is 6, and 5% is half of that, which is 3.'], '9', ['9']),
    Q('Maths', 'easy', 'Work out 3 + 4 × 2.', ['Which operation comes first?', 'Multiply 4 by 2 before you add 3.'], '11', ['11']),
    Q('Maths', 'medium', 'Solve 2x + 5 = 17.', ['Take 5 away from both sides first.', 'Then divide both sides by 2.'], '6', ['6', 'x=6', 'x = 6']),
    Q('Maths', 'medium', 'Simplify 4x × 3x².', ['Multiply the numbers, then the letters.', 'When multiplying powers of x, add the powers: x × x² = x³.'], '12x³', ['12x³', '12x^3', '12x3']),
    Q('Maths', 'medium', 'Find the volume of a cuboid measuring 4 cm by 3 cm by 2 cm.', ['Volume = length × width × height.', '4 × 3 = 12, then 12 × 2.'], '24 cm³', ['24', '24cm3', '24cm³', '24 cm^3']),
    Q('Maths', 'medium', 'Find the mean of 4, 6, 8 and 10.', ['Add all the numbers first.', 'Then divide the total by how many numbers there are.'], '7', ['7']),
    Q('Maths', 'hard', 'Find the gradient of the line through (1, 2) and (3, 8).', ['Gradient = change in y ÷ change in x.', 'Change in y is 8 − 2 = 6, and change in x is 3 − 1 = 2.'], '3', ['3']),
    Q('Maths', 'hard', 'Share 60 in the ratio 2 : 3. How much is the smaller share?', ['How many equal parts are there altogether?', 'There are 5 parts, so each part is 60 ÷ 5 = 12. The smaller share is 2 parts.'], '24', ['24']),
    Q('Science', 'easy', 'What is the SI unit of mass?', ['It starts with k and is the base unit for mass.', 'A kilo is 1000 grams. Which base unit of mass does the prefix k belong to?'], 'kilogram', ['kilogram', 'kg']),
    Q('Science', 'easy', 'Which gas do plants take in for photosynthesis?', ['It is the gas we breathe out.', 'Its formula is CO₂.'], 'carbon dioxide', ['carbon dioxide', 'co2', 'co₂']),
    Q('Science', 'easy', 'What is the SI unit of force?', ['It is named after a scientist.', 'Force = mass × acceleration.'], 'newton', ['newton', 'n']),
    Q('Science', 'medium', 'A car travels 90 km in 1.5 hours. What is its average speed?', ['Speed = distance ÷ time.', 'Now work out 90 ÷ 1.5.'], '60 km/h', ['60', '60 km/h', '60km/h']),
    Q('Science', 'medium', 'An energy transfer of 50 J takes 10 s. What is the power?', ['Power = energy ÷ time.', 'Now work out 50 ÷ 10.'], '5 W', ['5', '5 W', '5w']),
    Q('Science', 'medium', 'A 6 Ω resistor carries a current of 2 A. What is the voltage?', ['V = I × R.', 'Now work out 2 × 6.'], '12 V', ['12', '12 V', '12v']),
    Q('Science', 'hard', 'What is the charge of a proton?', ['It is the opposite of an electron.', 'Protons are positive.'], 'positive', ['positive', '+1', '+']),
    Q('Science', 'hard', 'What is the pH of a neutral solution at 25 °C?', ['Pure water is neutral.', 'Acids are below 7 and alkalis are above 7.'], '7', ['7', 'pH 7']),
    Q('Science', 'hard', 'What is the molar mass of water, H₂O? (H = 1, O = 16)', ['Add the mass of two H atoms and one O atom.', 'Hydrogen has mass 1, so two H atoms have mass 2 × 1. Now add the O.'], '18 g/mol', ['18', '18 g/mol', '18g/mol']),
    Q('English', 'easy', 'What is the plural of "mouse"?', ['It is an irregular plural.', 'It changes its vowel, not just its ending.'], 'mice', ['mice']),
    Q('English', 'easy', 'What is the opposite of "ancient"?', ['Think of something that is not old.', 'It means very new.'], 'modern', ['modern', 'new']),
    Q('English', 'easy', 'What is the past tense of "run"?', ['It is an irregular verb.', 'It rhymes with "can".'], 'ran', ['ran']),
    Q('English', 'medium', 'Give a synonym for "happy".', ['Think of a word that means the same.', 'It could describe how someone feels after good news.'], 'glad', ['glad', 'joyful', 'cheerful', 'content', 'delighted']),
    Q('English', 'medium', 'In "The quick fox jumped", which word is the noun?', ['A noun names a thing or an animal.', 'Look for the animal in the sentence.'], 'fox', ['fox']),
    Q('English', 'medium', 'What is the opposite of "generous"?', ['Think of someone who keeps everything for themselves.', 'It starts with s.'], 'stingy', ['stingy', 'mean', 'selfish']),
    Q('English', 'hard', 'What is the past participle of "write"?', ['It is an irregular verb.', 'It is used with "has" or "have".'], 'written', ['written']),
    Q('English', 'hard', 'Which prefix means "not" in the word "happy"?', ['A prefix goes at the start of a word.', 'Unhappy means not happy.'], 'un', ['un']),
    Q('English', 'hard', 'What is the plural of "criterion"?', ['It comes from Greek.', 'Its plural ends in -a.'], 'criteria', ['criteria'])
  ];
  const SUBJECTS = ['Maths', 'Science', 'English'], LEVELS = ['easy', 'medium', 'hard'];
  const pool = (subj, lvl) => BANK.filter(q => (!subj || q.subject === subj) && (!lvl || q.level === lvl));
  const make = (rnd, subj, lvl) => { const l = pool(subj, lvl); return l[Math.floor(rnd() * l.length)]; };
  // Ignore spaces, case, and the forms of superscripts and subscripts.
  const norm = s => String(s).toLowerCase().replace(/\s+/g, '').replace(/²/g, '2').replace(/³/g, '3').replace(/\^/g, '').replace(/₂/g, '2').replace(/₃/g, '3').replace(/−/g, '-');
  const isRight = (q, text) => q.accept.some(a => norm(a) === norm(text));
  TT.hintLadder = { BANK, SUBJECTS, LEVELS, pool, make, isRight, norm };

  // ---- Interface ----
  TT.tools.hintladder = {
    name: 'Hint ladder', subject: 'All subjects', level: 'P4–Sec 3',
    blurb: 'Stuck? Ask for a small hint, then a bigger one, and only then see the answer. Works in Maths, Science and English.',
    mount(el) {
      let subj = 'Maths', lvl = 'all', q, level;
      el.innerHTML = `<style>.hl-chip{min-height:40px;margin:2px}.hl-ok{color:var(--ok);font-weight:700}.hl-no{color:var(--bad);font-weight:700}</style>
        <div role="group" aria-label="Subject" id="hl-subj"></div>
        <div role="group" aria-label="Difficulty" id="hl-lvl" style="margin-top:6px"></div>
        <p class="note" id="hl-meta" style="margin-top:8px"></p>
        <h3 id="hl-q"></h3>
        <ol id="hl-h" style="padding-left:1.4em"></ol>
        <label for="hl-a" style="display:block;margin-top:10px">Your answer</label>
        <input id="hl-a" type="text" autocomplete="off" style="width:100%;max-width:320px;min-height:44px">
        <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">
          <button id="hl-hint" type="button">Give me a hint</button>
          <button id="hl-chk" class="pri" type="button">Check</button>
          <button id="hl-ans" type="button">Show the answer</button>
          <button id="hl-new" type="button">Another one</button>
        </div>
        <p id="hl-r" aria-live="polite" style="margin-top:10px"></p>`;
      const $ = id => el.querySelector('#' + id);
      const chips = (host, items, cur, onpick) => {
        host.innerHTML = items.map(([k, label]) => `<button type="button" class="hl-chip" data-k="${k}" aria-pressed="${k === cur}">${label}</button>`).join('');
        host.querySelectorAll('button').forEach(b => b.onclick = () => onpick(b.dataset.k));
      };
      const pick = () => { q = TT.hintLadder.make(Math.random, subj, lvl === 'all' ? null : lvl); level = 0; draw(); drawChips(); };
      const drawChips = () => {
        chips($('hl-subj'), TT.hintLadder.SUBJECTS.map(s => [s, s]), subj, k => { subj = k; pick(); });
        chips($('hl-lvl'), [['all', 'All levels'], ...TT.hintLadder.LEVELS.map(l => [l, l[0].toUpperCase() + l.slice(1)])], lvl, k => { lvl = k; pick(); });
      };
      const draw = () => {
        $('hl-q').textContent = q.q; $('hl-meta').textContent = `${q.subject} · ${q.level}`;
        $('hl-h').innerHTML = q.hints.slice(0, level).map(h => `<li>${h}</li>`).join('');
        $('hl-hint').disabled = level >= q.hints.length;
        $('hl-r').textContent = ''; $('hl-r').className = '';
        // The typed answer is kept: asking for a hint does not clear it.
      };
      $('hl-hint').onclick = () => { if (level < q.hints.length) level++; draw(); };
      $('hl-ans').onclick = () => { $('hl-r').className = 'hl-ok'; $('hl-r').textContent = `The answer is ${q.answer}.`; };
      $('hl-chk').onclick = () => {
        const text = $('hl-a').value;
        if (!text.trim()) { $('hl-r').className = 'hl-no'; $('hl-r').textContent = 'Type an answer first.'; return; }
        const ok = TT.hintLadder.isRight(q, text);
        $('hl-r').className = ok ? 'hl-ok' : 'hl-no';
        $('hl-r').textContent = ok ? `Correct! The answer is ${q.answer}.` : 'Not yet. Try again, or ask for a hint.';
      };
      $('hl-new').onclick = pick;
      pick();
    }
  };
})(globalThis.TT = globalThis.TT || {});
