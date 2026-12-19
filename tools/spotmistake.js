(TT => {
  // ---- Pure logic (tested in checks/spotmistake.js) ----
  // A worked solution with one wrong line. The student taps that line. Maths items carry the correct
  // and wrong final expressions so the check file can work them out independently.
  // level: 'easy' | 'medium' | 'hard'. Wrong explanations give the right working.
  const BANK = [
    // Maths
    { subject: 'Maths', level: 'easy', q: 'Work out 25% of 80, then add it to 80.', steps: ['25% of 80', '= 80 ÷ 25 = 3.2', '80 + 3.2 = 83.2'], wrong: 1,
      why: '25% means a quarter, so 25% of 80 = 80 ÷ 4 = 20. Then 80 + 20 = 100.', right: '80*0.25+80', bad: '80/25+80' },
    { subject: 'Maths', level: 'easy', q: 'Work out 3 × (4 + 2).', steps: ['3 × (4 + 2)', '= 3 × 4 + 2', '= 12 + 2 = 14'], wrong: 1,
      why: 'Brackets first: 4 + 2 = 6, then 3 × 6 = 18. The 3 multiplies the whole bracket.', right: '3*(4+2)', bad: '3*4+2' },
    { subject: 'Maths', level: 'easy', q: 'Work out 2/3 of 15.', steps: ['2/3 × 15', '= 2 × 15 × 3', '= 90'], wrong: 1,
      why: 'Divide 15 by 3 first, then multiply by 2: 15 ÷ 3 × 2 = 10. Multiplying by 3 instead of dividing gives 90.', right: '2/3*15', bad: '2*15*3' },
    { subject: 'Maths', level: 'medium', q: 'Work out 1/2 + 1/3.', steps: ['1/2 + 1/3', '= 3/6 + 2/6', '= 5/12'], wrong: 2,
      why: 'The bottoms must stay the same: 3/6 + 2/6 = 5/6. Adding the bottoms as well gives 5/12, which is wrong.', right: '1/2+1/3', bad: '(3+2)/(6+6)' },
    { subject: 'Maths', level: 'medium', q: 'Work out 0.2 × 0.3.', steps: ['0.2 × 0.3', '= 0.6'], wrong: 1,
      why: 'There is one decimal place in each number, so the answer has two: 2 × 3 = 6 becomes 0.06.', right: '0.2*0.3', bad: '0.6' },
    { subject: 'Maths', level: 'medium', q: 'Find the area of a triangle with base 6 cm and height 4 cm.', steps: ['Area = ½ × base × height', '= ½ × 6 × 4', '= 6 × 4 = 24 cm²'], wrong: 2,
      why: 'The ½ must stay in the working: ½ × 6 × 4 = 12 cm². Leaving out the ½ gives the area of a rectangle.', right: '0.5*6*4', bad: '6*4' },
    { subject: 'Maths', level: 'medium', q: 'Solve 2(x − 3) = 10.', steps: ['2(x − 3) = 10', '2x − 3 = 10', '2x = 13', 'x = 6.5'], wrong: 1,
      why: 'Multiply the bracket: 2(x − 3) = 2x − 6, not 2x − 3. So 2x = 16 and x = 8.', right: '(10+6)/2', bad: '(10+3)/2' },
    { subject: 'Maths', level: 'hard', q: 'Work out the angle C in a triangle with angles 50° and 60°.', steps: ['A + B + C = 180°', '50° + 60° + C = 180°', 'C = 180° + 110° = 290°'], wrong: 2,
      why: 'Subtract the known angles from 180°: C = 180° − 110° = 70°. An angle in a triangle cannot be 290°.', right: '180-50-60', bad: '180+50+60' },
    { subject: 'Maths', level: 'hard', q: 'Find the hypotenuse of a right-angled triangle with sides 3 cm and 4 cm.', steps: ['c² = 3² + 4²', '= 9 + 16 = 25', 'c = 25 ÷ 2 = 12.5 cm'], wrong: 2,
      why: 'Take the square root of 25, not half of it: c = √25 = 5 cm.', right: 'Math.sqrt(3*3+4*4)', bad: '(3*3+4*4)/2' },
    // Science
    { subject: 'Science', level: 'easy', q: 'Convert 2.5 km to metres.', steps: ['1 km = 1000 m', '2.5 km = 2.5 × 100 m', '= 250 m'], wrong: 1,
      why: 'There are 1000 m in 1 km, so 2.5 km = 2.5 × 1000 = 2500 m.' },
    { subject: 'Science', level: 'easy', q: 'Find the speed of a runner who covers 60 m in 12 s.', steps: ['speed = distance ÷ time', 'speed = 60 × 12', '= 720 m/s'], wrong: 1,
      why: 'Speed = distance ÷ time = 60 ÷ 12 = 5 m/s. Multiplying distance by time has no meaning here.' },
    { subject: 'Science', level: 'easy', q: 'A plant needs light to make food. Which statement is correct?', steps: ['Plants make food only at night.', 'Light gives the energy for photosynthesis.'], wrong: 0,
      why: 'Plants make food by photosynthesis using light, mainly during the day.' },
    { subject: 'Science', level: 'medium', q: 'A block has mass 500 g and density 2 g/cm³. Find its volume.', steps: ['volume = mass × density', '= 500 × 2 = 1000 cm³'], wrong: 0,
      why: 'Volume = mass ÷ density = 500 ÷ 2 = 250 cm³.' },
    { subject: 'Science', level: 'medium', q: 'A resistor has voltage 6 V and current 0.5 A. Find its resistance.', steps: ['R = V × I', '= 6 × 0.5 = 3 Ω'], wrong: 0,
      why: 'Resistance R = V ÷ I = 6 ÷ 0.5 = 12 Ω.' },
    { subject: 'Science', level: 'medium', q: 'Which change of state happens when a solid melts?', steps: ['Melting: solid to liquid, energy is taken in.', 'Melting: liquid to solid, energy is given out.'], wrong: 1,
      why: 'Melting changes a solid into a liquid and takes in energy. Freezing is liquid to solid and gives energy out.' },
    { subject: 'Science', level: 'hard', q: 'Convert 25 °C to kelvin.', steps: ['T (K) = T (°C) − 273', '= 25 − 273 = −248 K'], wrong: 0,
      why: 'Kelvin = °C + 273, so 25 °C = 298 K. Kelvin temperatures are never negative.' },
    { subject: 'Science', level: 'hard', q: 'A pH 3 solution and a pH 5 solution. Which is more acidic?', steps: ['pH 3 is less acidic than pH 5.', 'pH 3 is more acidic than pH 5.'], wrong: 0,
      why: 'The lower the pH, the more acidic. pH 3 is more acidic than pH 5.' },
    { subject: 'Science', level: 'hard', q: 'What happens to the current if the voltage doubles and the resistance stays the same?', steps: ['I = V ÷ R', 'If V doubles, I is halved.'], wrong: 1,
      why: 'With R fixed, current is proportional to voltage, so doubling V doubles I.' },
    // English
    { subject: 'English', level: 'easy', q: 'Find the mistake in this paragraph.', steps: ['My friend and I went to the park.', 'We was happy to see the ducks.', 'We fed them bread together.'], wrong: 1,
      why: 'Use "were" with "we": "We were happy to see the ducks."' },
    { subject: 'English', level: 'easy', q: 'Find the mistake in this paragraph.', steps: ['She has two cats.', 'The cats is sleeping on the sofa.', 'They are very soft.'], wrong: 1,
      why: 'Plural subjects take "are": "The cats are sleeping on the sofa."' },
    { subject: 'English', level: 'medium', q: 'Find the mistake in this paragraph.', steps: ['Yesterday I go to school by bus.', 'It was raining, so I wore my coat.'], wrong: 0,
      why: 'Use the past tense for yesterday: "Yesterday I went to school by bus."' },
    { subject: 'English', level: 'medium', q: 'Find the mistake in this paragraph.', steps: ['The dog wagged it\'s tail.', 'It was happy to see us.'], wrong: 0,
      why: '"Its" is the possessive with no apostrophe. "It\'s" means "it is".' },
    { subject: 'English', level: 'medium', q: 'Find the mistake in this paragraph.', steps: ['Neither the boys nor the girl were ready.', 'So we waited outside.'], wrong: 0,
      why: 'With "neither ... nor", the verb agrees with the nearer subject: "Neither the boys nor the girl was ready."' },
    { subject: 'English', level: 'hard', q: 'Find the mistake in this paragraph.', steps: ['Last week we walked to the library and borrow three books.', 'We read them all in two days.'], wrong: 0,
      why: 'Keep the past tense in the same sentence: "walked ... and borrowed".' },
    { subject: 'English', level: 'hard', q: 'Find the mistake in this paragraph.', steps: ['The book, which I bought yesterday, are very interesting.', 'I will lend it to you.'], wrong: 0,
      why: 'The subject is "the book", which is singular, so the verb is "is".' },
    { subject: 'English', level: 'hard', q: 'Find the mistake in this paragraph.', steps: ['Everyone must bring their own pencil.', 'Each of the students have a bag.'], wrong: 1,
      why: '"Each" is singular, so use "has": "Each of the students has a bag."' }
  ];
  const SUBJECTS = ['Maths', 'Science', 'English'], LEVELS = ['easy', 'medium', 'hard'];
  const pool = (subj, lvl) => BANK.filter(q => (!subj || q.subject === subj) && (!lvl || q.level === lvl));
  const make = (rnd, subj, lvl) => {
    const list = pool(subj, lvl);
    return list[Math.floor(rnd() * list.length)];
  };
  // Maths items are re-worked here so the answer does not rely on the text: the right and wrong values must differ.
  const evalMaths = e => Function('"use strict";return (' + e + ')')();
  const check = (q, idx) => idx === q.wrong;
  TT.spotMistake = { BANK, SUBJECTS, LEVELS, pool, make, check, evalMaths };

  // ---- Interface ----
  TT.tools.spotmistake = {
    name: 'Spot the mistake', subject: 'All subjects', level: 'P4–Sec 3',
    blurb: 'Read a worked solution in Maths, Science or English, find the one wrong line, then see why it is wrong.',
    mount(el) {
      let subj = 'Maths', lvl = 'all', q = TT.spotMistake.make(Math.random, subj), picked = null, tries = 0;
      el.innerHTML = `<style>
        .sm-chip{min-height:40px;margin:2px}
        .sm-step{display:block;width:100%;text-align:left;margin:6px 0;font:600 17px/1.4 Nunito,sans-serif;min-height:44px}
        .sm-step.on{outline:3px solid #5f3dc4;outline-offset:2px}
        .sm-ok{color:var(--ok)}.sm-no{color:var(--bad)}
      </style>
      <div role="group" aria-label="Subject" id="sm-subj"></div>
      <div role="group" aria-label="Difficulty" id="sm-lvl" style="margin-top:6px"></div>
      <p class="note" id="sm-meta" style="margin-top:8px"></p>
      <h3 id="sm-q"></h3>
      <p class="note">Tap the line that has the mistake, then press Check.</p>
      <div id="sm-steps" role="group" aria-label="Worked solution lines"></div>
      <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">
        <button id="sm-chk" class="pri" type="button">Check</button>
        <button id="sm-show" type="button" hidden>Show answer</button>
        <button id="sm-new" type="button">Another one</button>
      </div>
      <p id="sm-r" aria-live="polite" style="margin-top:12px"></p>`;
      const $ = id => el.querySelector('#' + id);
      const chips = (host, items, cur, onpick) => {
        host.innerHTML = items.map(([k, label]) => `<button type="button" class="sm-chip" data-k="${k}" aria-pressed="${k === cur}">${label}</button>`).join('');
        host.querySelectorAll('button').forEach(b => b.onclick = () => onpick(b.dataset.k));
      };
      const drawChips = () => {
        chips($('sm-subj'), TT.spotMistake.SUBJECTS.map(s => [s, s]), subj, k => { subj = k; q = TT.spotMistake.make(Math.random, subj, lvl === 'all' ? null : lvl); draw(); drawChips(); });
        chips($('sm-lvl'), [['all', 'All levels'], ...TT.spotMistake.LEVELS.map(l => [l, l[0].toUpperCase() + l.slice(1)])], lvl, k => { lvl = k; q = TT.spotMistake.make(Math.random, subj, lvl === 'all' ? null : lvl); draw(); drawChips(); });
      };
      const draw = () => {
        picked = null; tries = 0;
        $('sm-q').textContent = q.q; $('sm-meta').textContent = `${q.subject} · ${q.level}`;
        $('sm-r').textContent = ''; $('sm-r').className = ''; $('sm-show').hidden = true;
        $('sm-steps').innerHTML = q.steps.map((s, n) => `<button class="sm-step" type="button" data-n="${n}" aria-pressed="false">${q.steps.length > 1 ? 'Line ' + (n + 1) + ': ' : ''}${s}</button>`).join('');
        $('sm-steps').querySelectorAll('button').forEach(b => b.onclick = () => {
          picked = +b.dataset.n;
          $('sm-steps').querySelectorAll('button').forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
        });
      };
      const reveal = () => {
        $('sm-r').className = 'sm-ok';
        $('sm-r').textContent = `Line ${q.wrong + 1} is the mistake. ${q.why}`;
        $('sm-steps').querySelectorAll('button').forEach(x => x.classList.toggle('on', +x.dataset.n === q.wrong));
      };
      $('sm-chk').onclick = () => {
        if (picked === null) { $('sm-r').className = 'sm-no'; $('sm-r').textContent = 'Tap a line first.'; return; }
        tries++;
        if (TT.spotMistake.check(q, picked)) { $('sm-r').className = 'sm-ok'; $('sm-r').textContent = `Yes, line ${q.wrong + 1} is wrong. ${q.why}`; return; }
        $('sm-r').className = 'sm-no';
        $('sm-r').textContent = 'Not quite. Read the lines again and try another line.';
        $('sm-show').hidden = false;
      };
      $('sm-show').onclick = reveal;
      $('sm-new').onclick = () => { q = TT.spotMistake.make(Math.random, subj, lvl === 'all' ? null : lvl); draw(); };
      drawChips(); draw();
    }
  };
})(globalThis.TT = globalThis.TT || {});
