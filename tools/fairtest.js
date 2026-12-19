(TT => {
  // ---- Pure logic (tested in checks/fairtest.js) ----
  // In a fair test, one variable is changed, one is measured, and the rest are kept the same.
  // Modes: pick the role of one variable, sort every variable into its role, or spot the unfair test.
  const BANK = [
    { q: 'Does the amount of sugar change how quickly ice melts?', changed: 'the amount of sugar', measured: 'how long the ice takes to melt', same: ['the size of the ice cube', 'the cup and the room temperature'] },
    { q: 'How does the length of a string change the number of swings a pendulum makes in 10 seconds?', changed: 'the length of the string', measured: 'the number of swings in 10 seconds', same: ['the mass on the string', 'the push at the start'] },
    { q: 'Does the colour of a cup change how warm the water stays?', changed: 'the colour of the cup', measured: 'the water temperature after 10 minutes', same: ['the amount of water', 'the lid'] },
    { q: 'Does the amount of sunlight change how tall a bean plant grows?', changed: 'the amount of sunlight', measured: 'the height of the plant after 2 weeks', same: ['the soil and the pot', 'the amount of water'] },
    { q: 'Does the height a ball is dropped from change how high it bounces?', changed: 'the drop height', measured: 'the bounce height', same: ['the same ball', 'the same floor'] },
    { q: 'Does the number of coils in a wire change how many paper clips an electromagnet picks up?', changed: 'the number of coils', measured: 'the number of paper clips picked up', same: ['the battery', 'the length of the wire'] },
    { q: 'Does the mass of a toy car change how far it rolls down a ramp?', changed: 'the mass of the car', measured: 'the distance it rolls', same: ['the ramp height', 'the floor surface'] },
    { q: 'Does the water temperature change how quickly salt dissolves?', changed: 'the water temperature', measured: 'the time for the salt to dissolve', same: ['the amount of salt', 'the amount of water'] }
  ];
  const ROLES = [['changed', 'The variable you change'], ['measured', 'The variable you measure'], ['same', 'What you keep the same']];
  // Each test has two pots, each described by the same three features. A fair test differs in one feature only.
  const SPOT = [
    { q: 'Does sunlight change how tall a bean plant grows?', fair: [['in sun', '50 ml water', '20 °C'], ['in shade', '50 ml water', '20 °C']], unfair: [['in sun', '50 ml water', '20 °C'], ['in shade', '30 ml water', '20 °C']] },
    { q: 'Does the drop height change how high a ball bounces?', fair: [['dropped from 1 m', 'rubber ball', 'on wood'], ['dropped from 2 m', 'rubber ball', 'on wood']], unfair: [['dropped from 1 m', 'rubber ball', 'on wood'], ['dropped from 2 m', 'plastic ball', 'on wood']] },
    { q: 'Does the amount of sugar change how warm a drink stays?', fair: [['5 g sugar', '200 ml water', 'a lid on'], ['20 g sugar', '200 ml water', 'a lid on']], unfair: [['5 g sugar', '200 ml water', 'a lid on'], ['20 g sugar', '200 ml water', 'no lid']] },
    { q: 'Does the string length change the number of swings?', fair: [['20 cm string', '50 g mass', 'pushed gently'], ['40 cm string', '50 g mass', 'pushed gently']], unfair: [['20 cm string', '50 g mass', 'pushed gently'], ['40 cm string', '100 g mass', 'pushed gently']] },
    { q: 'Does the water temperature change how quickly salt dissolves?', fair: [['warm water', '1 spoon salt', 'stirred'], ['cold water', '1 spoon salt', 'stirred']], unfair: [['warm water', '1 spoon salt', 'stirred'], ['cold water', '1 spoon salt', 'not stirred']] },
    { q: 'Does the mass of a toy car change how far it rolls?', fair: [['1 kg car', 'ramp 20 cm', 'smooth floor'], ['2 kg car', 'ramp 20 cm', 'smooth floor']], unfair: [['1 kg car', 'ramp 20 cm', 'smooth floor'], ['2 kg car', 'ramp 30 cm', 'smooth floor']] },
    { q: 'Does the number of coils change how many paper clips an electromagnet picks up?', fair: [['10 coils', '1 battery', 'same wire'], ['20 coils', '1 battery', 'same wire']], unfair: [['10 coils', '1 battery', 'same wire'], ['20 coils', '2 batteries', 'same wire']] }
  ];
  const pick = (rnd, a) => a[Math.floor(rnd() * a.length)];
  const make = rnd => {
    const s = pick(rnd, BANK), role = pick(rnd, ROLES);
    const others = ROLES.filter(r => r[0] !== role[0]).map(r => s[r[0]]);
    const opts = [s[role[0]], ...others].sort(() => rnd() - 0.5);
    return { q: s.q, ask: role[1], options: opts, answer: opts.indexOf(s[role[0]]) };
  };
  // Sort: every variable of one experiment, each with its right role.
  const makeSort = rnd => {
    const s = pick(rnd, BANK);
    const items = [{ t: s.changed, role: 'changed' }, { t: s.measured, role: 'measured' }, ...s.same.map(t => ({ t, role: 'same' }))];
    return { q: s.q, items: items.slice().sort(() => rnd() - 0.5) };
  };
  const checkSort = (q, picks) => q.items.every((it, n) => picks[n] === it.role);
  // Spot: two tests, one fair and one not. The answer is the index of the unfair one.
  const makeSpot = rnd => {
    const s = pick(rnd, SPOT);
    const tests = [{ fair: true, pots: s.fair }, { fair: false, pots: s.unfair }].sort(() => rnd() - 0.5);
    return { q: s.q, tests, answer: tests.findIndex(t => !t.fair) };
  };
  // How many features differ between the two pots of a test.
  const diffs = pots => pots[0].filter((f, i) => f !== pots[1][i]).length;
  TT.fairTest = { BANK, SPOT, ROLES, make, makeSort, checkSort, makeSpot, check: (q, i) => i === q.answer, diffs,
    potText: f => f.join(', ') };

  // ---- Interface ----
  TT.tools.fairtest = {
    name: 'Fair test trainer', subject: 'Science', level: 'P3–Sec 1',
    blurb: 'Pick out the variable you change, the one you measure and the things you keep the same. Sort every variable, then spot the test that is not fair.',
    mount(el) {
      let mode = 'roles', q, wrong = 0;
      const MODES = [['roles', 'Pick a role'], ['sort', 'Sort the variables'], ['spot', 'Spot the unfair test']];
      el.innerHTML = `<style>.ft-chip{min-height:40px;margin:2px}.ft-ok{color:var(--ok);font-weight:700}.ft-no{color:var(--bad);font-weight:700}</style>
        <div role="group" aria-label="Mode" id="ft-mode"></div>
        <h3 id="ft-q" style="margin-top:10px"></h3><p id="ft-ask" style="font-weight:700"></p>
        <div id="ft-area"></div>
        <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">
          <button id="ft-hint" type="button">Give me a hint</button>
          <button id="ft-chk" class="pri" type="button" hidden>Check</button>
          <button id="ft-show" type="button" hidden>Show the answer</button>
          <button id="ft-new" type="button">Another one</button>
        </div>
        <p id="ft-hi" class="note" style="margin-top:8px"></p>
        <p id="ft-r" aria-live="polite" style="margin-top:10px"></p>`;
      const $ = id => el.querySelector('#' + id);
      const chips = () => {
        $('ft-mode').innerHTML = MODES.map(([k, l]) => `<button type="button" class="ft-chip" data-k="${k}" aria-pressed="${k === mode}">${l}</button>`).join('');
        $('ft-mode').querySelectorAll('button').forEach(b => b.onclick = () => { mode = b.dataset.k; pick_(); });
      };
      const pick_ = () => { q = mode === 'roles' ? TT.fairTest.make(Math.random) : mode === 'sort' ? TT.fairTest.makeSort(Math.random) : TT.fairTest.makeSpot(Math.random); wrong = 0; draw(); chips(); };
      const draw = () => {
        $('ft-r').textContent = ''; $('ft-r').className = ''; $('ft-hi').textContent = ''; $('ft-show').hidden = true; $('ft-hint').disabled = false;
        const area = $('ft-area');
        if (mode === 'roles') {
          $('ft-q').textContent = q.q; $('ft-ask').textContent = q.ask + ':'; $('ft-chk').hidden = true;
          area.innerHTML = `<div id="ft-o" role="group" aria-label="Choices" style="display:flex;flex-direction:column;gap:8px;margin-top:8px">${q.options.map((o, i) => `<button type="button" data-i="${i}" style="text-align:left;min-height:44px">${o}</button>`).join('')}</div>`;
          area.querySelectorAll('button').forEach(b => b.onclick = () => {
            const ok = TT.fairTest.check(q, +b.dataset.i);
            $('ft-r').className = ok ? 'ft-ok' : 'ft-no';
            $('ft-r').textContent = ok ? 'Yes, that is it.' : 'Not that one. Read the question again and think about what the test is trying to find out.';
            if (!ok) { wrong++; if (wrong >= 2) $('ft-show').hidden = false; }
          });
        } else if (mode === 'sort') {
          $('ft-q').textContent = q.q; $('ft-ask').textContent = 'Put each variable in its box:'; $('ft-chk').hidden = false;
          area.innerHTML = q.items.map((it, n) => `<div class="card" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:6px 0"><span style="flex:1;min-width:180px">${it.t}</span>
            <select data-n="${n}" aria-label="Role for ${it.t}" style="min-height:40px"><option value="">choose</option><option value="changed">Changed</option><option value="measured">Measured</option><option value="same">Kept the same</option></select></div>`).join('');
        } else {
          $('ft-q').textContent = 'Which test is NOT fair?'; $('ft-ask').textContent = q.q; $('ft-chk').hidden = true;
          area.innerHTML = q.tests.map((t, i) => `<button type="button" class="card" data-i="${i}" style="text-align:left;margin:6px 0;min-height:44px;display:block;width:100%"><b>Test ${i + 1}</b>${t.pots.map(p => `<span style="display:block">Pot: ${TT.fairTest.potText(p)}</span>`).join('')}</button>`).join('');
          area.querySelectorAll('button').forEach(b => b.onclick = () => {
            const ok = TT.fairTest.check(q, +b.dataset.i);
            $('ft-r').className = ok ? 'ft-ok' : 'ft-no';
            $('ft-r').textContent = ok ? 'Yes. That test changes more than one thing, so it is not fair.' : 'Not that one. Compare the two pots and count what is different.';
            if (!ok) { wrong++; if (wrong >= 2) $('ft-show').hidden = false; }
          });
        }
      };
      $('ft-hint').onclick = () => {
        $('ft-hi').textContent = mode === 'roles' ? 'The changed variable is the one the question says will change.'
          : mode === 'sort' ? 'Find the one you change, the one you measure, and the rest must stay the same.'
          : 'Count the pots: in a fair test only one thing is different between the two pots.';
        $('ft-hint').disabled = true;
      };
      $('ft-chk').onclick = () => {
        const picks = []; $('ft-area').querySelectorAll('select').forEach(s => picks[+s.dataset.n] = s.value);
        if (picks.some(p => !p)) { $('ft-r').className = 'ft-no'; $('ft-r').textContent = 'Choose a role for every variable first.'; return; }
        const ok = TT.fairTest.checkSort(q, picks);
        $('ft-r').className = ok ? 'ft-ok' : 'ft-no';
        $('ft-r').textContent = ok ? 'All the variables are in the right boxes.' : 'Some are in the wrong box. Think about which one you change, which one you measure and what you keep the same.';
        if (!ok) { wrong++; if (wrong >= 2) $('ft-show').hidden = false; }
      };
      $('ft-show').onclick = () => {
        $('ft-r').className = 'ft-ok';
        if (mode === 'roles') $('ft-r').textContent = `The answer is “${q.options[q.answer]}”.`;
        else if (mode === 'sort') { $('ft-area').querySelectorAll('select').forEach((s, n) => s.value = q.items[n].role); $('ft-r').textContent = 'The right boxes are now selected.'; }
        else $('ft-r').textContent = `Test ${q.answer + 1} is the one that is not fair.`;
      };
      $('ft-new').onclick = pick_;
      pick_();
    }
  };
})(globalThis.TT = globalThis.TT || {});
