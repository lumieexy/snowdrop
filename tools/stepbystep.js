(TT => {
  // ---- Pure logic (tested in checks/stepbystep.js) ----
  // Each problem is worked one line at a time. The student guesses the next line; the guess is compared
  // with the worked line (equivalent forms count) and the line's reason is shown.
  const P = (subject, level, q, lines) => ({ subject, level, q, lines });
  const BANK = [
    P('Maths', 'easy', 'Work out 3 × 4 + 2.', [['3 × 4 + 2', ''], ['12 + 2', 'Multiplication comes before addition.'], ['14', 'Add 12 and 2.']]),
    P('Maths', 'easy', 'Work out 3/4 of 20.', [['3/4 × 20', ''], ['3 × 20 ÷ 4', '"Of" means multiply.'], ['60 ÷ 4', 'Multiply the top numbers: 3 × 20.'], ['15', 'Divide by the bottom number.']]),
    P('Maths', 'easy', 'Work out 15% of 60.', [['15% of 60', ''], ['0.15 × 60', 'Percent means out of 100, so 15% = 15 ÷ 100 = 0.15.'], ['9', 'Multiply 0.15 by 60.']]),
    P('Maths', 'medium', 'Solve 5 − 2y = 11.', [['5 − 2y = 11', ''], ['−2y = 11 − 5', 'Take 5 away from both sides.'], ['−2y = 6', 'Work out 11 − 5.'], ['y = −3', 'Divide both sides by −2.']]),
    P('Maths', 'medium', 'Solve 3(x − 2) = 12.', [['3(x − 2) = 12', ''], ['3x − 6 = 12', 'Multiply each term in the bracket by 3.'], ['3x = 18', 'Add 6 to both sides.'], ['x = 6', 'Divide both sides by 3.']]),
    P('Maths', 'medium', 'Work out 2.5 × 4.', [['2.5 × 4', ''], ['25 × 4 ÷ 10', 'Multiply by 10 to make a whole number.'], ['100 ÷ 10', 'Multiply 25 by 4.'], ['10', 'Divide by 10 to undo the step before.']]),
    P('Maths', 'hard', 'Find the area of a trapezium with parallel sides 4 cm and 8 cm and height 5 cm.', [['A = ½ (a + b) × h', ''], ['½ (4 + 8) × 5', 'Put the values in the formula.'], ['½ × 12 × 5', 'Add the parallel sides: 4 + 8 = 12.'], ['30 cm²', 'Multiply: ½ × 12 × 5 = 30.']]),
    P('Maths', 'hard', 'Simplify (2x²)(3x³).', [['(2x²)(3x³)', ''], ['2 × 3 × x² × x³', 'Multiply the numbers and the letters separately.'], ['6x⁵', 'When multiplying powers of the same letter, add the powers: 2 + 3 = 5.']]),
    P('Maths', 'hard', 'Solve x/3 + 4 = 9.', [['x/3 + 4 = 9', ''], ['x/3 = 5', 'Subtract 4 from both sides.'], ['x = 15', 'Multiply both sides by 3.']]),
    P('Science', 'easy', 'Convert 3.2 km to metres.', [['3.2 km', ''], ['3.2 × 1000 m', '1 km = 1000 m, so multiply by 1000.'], ['3200 m', 'Multiply 3.2 by 1000.']]),
    P('Science', 'easy', 'Find the speed of a car that travels 120 m in 8 s.', [['speed = distance ÷ time', ''], ['120 ÷ 8', 'Put in the values: distance is 120 m, time is 8 s.'], ['15 m/s', 'Divide 120 by 8.']]),
    P('Science', 'easy', 'Convert 500 g to kg.', [['1 kg = 1000 g', ''], ['500 ÷ 1000 kg', 'To go from grams to kilograms, divide by 1000.'], ['0.5 kg', 'Divide 500 by 1000.']]),
    P('Science', 'medium', 'Find the force on a 4 kg mass with acceleration 3 m/s².', [['F = m × a', ''], ['4 × 3', 'Put in the values: m = 4 kg, a = 3 m/s².'], ['12 N', 'Multiply 4 by 3.']]),
    P('Science', 'medium', 'Find the resistance when V = 6 V and I = 0.5 A.', [['R = V ÷ I', ''], ['6 ÷ 0.5', 'Resistance is voltage divided by current.'], ['12 Ω', 'Divide 6 by 0.5.']]),
    P('Science', 'medium', 'Find the volume of a cube with side 3 cm.', [['V = side × side × side', ''], ['3 × 3 × 3', 'Put in the side length.'], ['27 cm³', 'Multiply the three sides.']]),
    P('Science', 'hard', 'Convert 25 °C to kelvin.', [['T (K) = T (°C) + 273', ''], ['25 + 273', 'Put in the temperature.'], ['298 K', 'Add the two numbers.']]),
    P('Science', 'hard', 'Find the density of a block of mass 240 g and volume 80 cm³.', [['density = mass ÷ volume', ''], ['240 ÷ 80', 'Put in the values.'], ['3 g/cm³', 'Divide 240 by 80.']]),
    P('English', 'easy', 'Change to past tense: "I play football after school."', [['I play football after school.', ''], ['The verb is play.', 'Find the verb first.'], ['played', 'A regular verb takes -ed in the past tense.'], ['I played football after school.', 'Put the new verb back into the sentence.']]),
    P('English', 'easy', 'Make the plural: "The child is happy."', [['The child is happy.', ''], ['child becomes children', 'Find the noun and its plural form.'], ['is becomes are', 'Plural subjects take "are", not "is".'], ['The children are happy.', 'Put the new words back into the sentence.']]),
    P('English', 'medium', 'Turn into a question: "They have finished the work."', [['They have finished the work.', ''], ['have is the helping verb', 'Find the helping verb.'], ['Have they finished the work?', 'Move "have" to the front, then add a question mark.']]),
    P('English', 'medium', 'Join the sentences: "It was cold. We went inside."', [['It was cold. We went inside.', ''], ['the cold is the reason for going in', 'Find the reason and the result.'], ['Because it was cold, we went inside.', '"Because" links a reason to a result.']]),
    P('English', 'medium', 'Make it active: "The ball was kicked by Sam."', [['The ball was kicked by Sam.', ''], ['Sam is the doer of the action', 'Find who does the action.'], ['Sam kicked the ball.', 'Put the doer first, then the action, then the object.']]),
    P('English', 'hard', 'Reported speech: She said, "I am tired."', [['She said, "I am tired."', ''], ['am becomes was', 'Reported speech moves the tense back one step.'], ['I becomes she', 'Change the pronoun to match the speaker in the report.'], ['She said that she was tired.', 'Put "that" after said.']]),
    P('English', 'hard', 'Join with a relative clause: "The girl is my cousin. She won the race."', [['The girl is my cousin. She won the race.', ''], ['she refers to the girl', 'Find the word that repeats the girl.'], ['who replaces she', 'Use "who" for a person in a relative clause.'], ['The girl who won the race is my cousin.', 'Join the two clauses with the new word.']]),
    P('English', 'hard', 'Make it passive: "Sam wrote the letter."', [['Sam wrote the letter.', ''], ['the letter is the object', 'Find what was written.'], ['The letter becomes the subject.', 'The object moves to the front of the sentence.'], ['The letter was written by Sam.', 'Use was + the past participle, then "by" + the doer.']])
  ];
  const SUBJECTS = ['Maths', 'Science', 'English'], LEVELS = ['easy', 'medium', 'hard'];
  const pool = (subj, lvl) => BANK.filter(q => (!subj || q.subject === subj) && (!lvl || q.level === lvl));
  const make = (rnd, subj, lvl) => { const l = pool(subj, lvl); return l[Math.floor(rnd() * l.length)]; };
  // Normalise a line: spaces, symbols, units and any "left =" part removed, so equal working compares equal.
  const norm = s => String(s).replace(/^.*=\s*/, '').replace(/[\s,]/g, '').replace(/[×x·](?=[\d(])/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/(cm²|cm³|cm|kgm|kg|km|m\/s²|m\/s|m|g\/cm³|g|kg|N|Ω|K|%|s)$/i, '').toLowerCase();
  const safeEval = s => /^[\d.+\-*/()]+$/.test(s) ? Function('"use strict";return (' + s + ')')() : NaN;
  // A guess matches if its normalised working is the same, or both evaluate to the same number.
  const matches = (guess, line) => {
    const g = norm(guess), t = norm(line);
    if (g === t) return true;
    const a = safeEval(g), b = safeEval(t);
    return !Number.isNaN(a) && !Number.isNaN(b) && Math.abs(a - b) < 1e-9;
  };
  TT.stepByStep = { BANK, SUBJECTS, LEVELS, pool, make, norm, matches };

  // ---- Interface ----
  TT.tools.stepbystep = {
    name: 'Step-by-step example', subject: 'All subjects', level: 'P4–Sec 3',
    blurb: 'Work a problem one line at a time. Guess the next line, see whether you were right, and read the reason for each step.',
    mount(el) {
      let subj = 'Maths', lvl = 'all', q, shown, last;
      el.innerHTML = `<style>.sb-chip{min-height:40px;margin:2px}.sb-row{display:grid;grid-template-columns:1fr;gap:4px;margin:8px 0;padding:8px 10px;border-radius:12px;background:var(--card);border:1px solid var(--line)}
        .sb-ok{color:var(--ok);font-weight:700}.sb-no{color:var(--bad);font-weight:700}.sb-line{font:600 18px/1.5 Nunito,sans-serif}.sb-why{font-size:15px;color:var(--muted)}</style>
        <div role="group" aria-label="Subject" id="sb-subj"></div>
        <div role="group" aria-label="Difficulty" id="sb-lvl" style="margin-top:6px"></div>
        <p class="note" id="sb-meta" style="margin-top:8px"></p>
        <h3 id="sb-q"></h3>
        <div id="sb-lines" aria-live="polite"></div>
        <div id="sb-guessbox" style="margin-top:10px">
          <label for="sb-g" style="display:block">What do you think the next line is?</label>
          <input id="sb-g" type="text" autocomplete="off" style="width:100%;max-width:420px;min-height:44px">
          <div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap"><button id="sb-check" class="pri" type="button">Check my guess</button><button id="sb-next" type="button">Show next line</button></div>
        </div>
        <p id="sb-done" class="note" hidden>Finished. Try another one.</p>
        <div style="margin-top:12px"><button id="sb-new" type="button">Another one</button></div>`;
      const $ = id => el.querySelector('#' + id);
      const chips = (host, items, cur, onpick) => {
        host.innerHTML = items.map(([k, label]) => `<button type="button" class="sb-chip" data-k="${k}" aria-pressed="${k === cur}">${label}</button>`).join('');
        host.querySelectorAll('button').forEach(b => b.onclick = () => onpick(b.dataset.k));
      };
      const pick = () => { q = TT.stepByStep.make(Math.random, subj, lvl === 'all' ? null : lvl); shown = 1; last = null; draw(); drawChips(); };
      const drawChips = () => {
        chips($('sb-subj'), TT.stepByStep.SUBJECTS.map(s => [s, s]), subj, k => { subj = k; pick(); });
        chips($('sb-lvl'), [['all', 'All levels'], ...TT.stepByStep.LEVELS.map(l => [l, l[0].toUpperCase() + l.slice(1)])], lvl, k => { lvl = k; pick(); });
      };
      const rowFor = (n) => {
        const r = q.lines[n][1];
        const guess = last && last.n === n ? `<div class="${last.ok ? 'sb-ok' : 'sb-no'}">Your guess: ${TT.esc(last.guess)} — ${last.ok ? 'matches the worked line.' : 'not the same as the worked line.'}</div>` : '';
        return `<div class="sb-row">${guess}<div class="sb-line">Worked line ${n + 1}: ${q.lines[n][0]}</div>${r ? `<div class="sb-why">Why: ${r}</div>` : ''}</div>`;
      };
      const draw = () => {
        $('sb-q').textContent = q.q; $('sb-meta').textContent = `${q.subject} · ${q.level}`;
        $('sb-lines').innerHTML = q.lines.slice(0, shown).map((_, n) => rowFor(n)).join('');
        const finished = shown >= q.lines.length;
        $('sb-guessbox').hidden = finished; $('sb-done').hidden = !finished;
        $('sb-g').value = '';
      };
      $('sb-check').onclick = () => {
        const g = $('sb-g').value.trim();
        if (!g) { $('sb-g').focus(); return; }
        const n = shown; // the guess is for the next line
        const ok = TT.stepByStep.matches(g, q.lines[n][0]);
        last = { n, guess: g, ok };
        shown++; // reveal the line and its reason
        draw(); last = null;
        // keep the verdict visible beside the line just revealed
        last = { n, guess: g, ok };
        draw();
      };
      $('sb-next').onclick = () => { if (shown < q.lines.length) { shown++; last = null; draw(); } };
      $('sb-new').onclick = pick;
      pick();
    }
  };
})(globalThis.TT = globalThis.TT || {});
