(TT => {
  // ---- Pure logic (tested in checks/phonics.js) ----
  // A word is a list of sounds; a digraph (sh, ch, th, ai, oo) is one sound. Four modes:
  // find the letters, listen and choose, blend the sounds, and build the word from sound tiles.
  const PAT = [
    { letters: 'sh', label: 'sh', words: ['ship', 'fish', 'shop', 'shell', 'shed'], lv: 'easy' },
    { letters: 'ch', label: 'ch', words: ['chin', 'chip', 'chick', 'chop', 'chest'], lv: 'easy' },
    { letters: 'th', label: 'th as in thin', words: ['thin', 'bath', 'thick', 'moth', 'path'], lv: 'medium' },
    { letters: 'th', label: 'th as in this', words: ['this', 'that', 'them', 'then', 'feather'], lv: 'hard' },
    { letters: 'ai', label: 'ai', words: ['rain', 'train', 'tail', 'nail', 'paint'], lv: 'medium' },
    { letters: 'oo', label: 'oo', words: ['moon', 'spoon', 'roof', 'broom', 'boot'], lv: 'hard' }
  ];
  // Words with their sounds, by level. Easy is one letter per sound; medium and hard use digraphs.
  const WORDS = {
    easy: [['cat', ['c', 'a', 't']], ['dog', ['d', 'o', 'g']], ['sun', ['s', 'u', 'n']], ['bed', ['b', 'e', 'd']], ['pig', ['p', 'i', 'g']], ['cup', ['c', 'u', 'p']]],
    medium: [['ship', ['sh', 'i', 'p']], ['chip', ['ch', 'i', 'p']], ['shop', ['sh', 'o', 'p']], ['chin', ['ch', 'i', 'n']], ['rain', ['r', 'ai', 'n']], ['tail', ['t', 'ai', 'l']], ['moon', ['m', 'oo', 'n']], ['spoon', ['s', 'p', 'oo', 'n']]],
    hard: [['thin', ['th', 'i', 'n']], ['this', ['th', 'i', 's']], ['them', ['th', 'e', 'm']], ['bath', ['b', 'a', 'th']], ['thick', ['th', 'i', 'ck']], ['chest', ['ch', 'e', 's', 't']], ['train', ['t', 'r', 'ai', 'n']], ['broom', ['b', 'r', 'oo', 'm']], ['shell', ['sh', 'e', 'll']]]
  };
  const LEVELS = ['easy', 'medium', 'hard'], MODES = [['find', 'Find the letters'], ['listen', 'Listen and choose'], ['blend', 'Blend the sounds'], ['build', 'Build the word']];
  const pick = (rnd, a) => a[Math.floor(rnd() * a.length)];
  const shuffle = (rnd, a) => a.slice().sort(() => rnd() - 0.5);
  const SOUND_TILES = ['s', 'm', 'f', 'l', 'k', 'g', 'sh', 'ch', 'oo', 'ai', 'ee', 'ow'];
  // Find mode: the letters shown are in the target word; the wrong words do not contain them at all.
  const findQ = (rnd, level) => {
    const pats = PAT.filter(p => level === 'easy' ? p.lv === 'easy' : level === 'medium' ? p.lv !== 'hard' : true);
    const p = pick(rnd, pats), word = pick(rnd, p.words);
    const wrong = shuffle(rnd, PAT.flatMap(x => x.words).filter(w => !w.includes(p.letters) && w !== word));
    const order = shuffle(rnd, [word, ...wrong.slice(0, 3)]);
    return { mode: 'find', pattern: p.letters, label: p.label, q: `Which word has the letters “${p.letters}”${p.letters === 'th' ? ` (${p.label.replace('th ', '')})` : ''}?`, word, options: order, answer: order.indexOf(word), sounds: null };
  };
  const choiceQ = (rnd, mode, level) => {
    const list = WORDS[level], [word, sounds] = pick(rnd, list);
    const others = shuffle(rnd, list.filter(([w]) => w !== word)).slice(0, 3).map(([w]) => w);
    const order = shuffle(rnd, [word, ...others]);
    return { mode, word, sounds, q: mode === 'listen' ? 'Listen to the word, then choose it.' : `Blend these sounds into a word: ${sounds.join(' · ')}`, options: order, answer: order.indexOf(word) };
  };
  const buildQ = (rnd, level) => {
    const [word, sounds] = pick(rnd, WORDS[level]);
    const extra = shuffle(rnd, SOUND_TILES.filter(t => !sounds.includes(t))).slice(0, 2);
    return { mode: 'build', word, sounds, q: 'Listen, then tap the sounds in order to build the word.', tiles: shuffle(rnd, [...sounds, ...extra]) };
  };
  const make = (rnd, mode = 'find', level = 'easy') => mode === 'find' ? findQ(rnd, level) : mode === 'build' ? buildQ(rnd, level) : choiceQ(rnd, mode, level);
  const check = (q, i) => i === q.answer;
  // Build: the tapped sounds, in order, must be the word's sounds.
  const checkBuild = (q, picked) => picked.join(' ') === q.sounds.join(' ');
  TT.phonics = { PAT, WORDS, LEVELS, MODES, make, check, checkBuild };

  // ---- Interface ----
  TT.tools.phonics = {
    name: 'Phonics: sounds and letters', subject: 'English', level: 'P1–P2',
    blurb: 'Find the letters in a word, listen and choose, blend sounds into a word, or build a word from sound tiles. Practise sh, ch, th, ai and oo.',
    mount(el) {
      let mode = 'find', level = 'easy', q, wrong = 0, built = [];
      el.innerHTML = `<style>.ph-chip{min-height:40px;margin:2px}.ph-ok{color:var(--ok);font-weight:700}.ph-no{color:var(--bad);font-weight:700}
        .ph-w{font:600 22px Nunito,sans-serif;min-height:52px;padding:8px 16px}.ph-tiles{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}
        .ph-tiles button{font:700 20px Nunito,sans-serif;min-height:48px;padding:6px 14px}.ph-slot{min-height:56px;border:2px dashed var(--line);border-radius:12px;padding:8px;display:flex;gap:6px;flex-wrap:wrap}</style>
        <div role="group" aria-label="Mode" id="ph-mode"></div>
        <div role="group" aria-label="Level" id="ph-lvl" style="margin-top:6px"></div>
        <h3 id="ph-q" style="margin-top:10px"></h3>
        <div id="ph-area"></div>
        <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">
          <button id="ph-say" type="button">Say it</button>
          <button id="ph-hint" type="button">Give me a hint</button>
          <button id="ph-chk" class="pri" type="button" hidden>Check</button>
          <button id="ph-clr" type="button" hidden>Clear</button>
          <button id="ph-show" type="button" hidden>Show steps</button>
          <button id="ph-new" type="button">Another one</button>
        </div>
        <p class="note" id="ph-voice" hidden>No English voice was found on this device, so the sound may be missing or wrong.</p>
        <p id="ph-hi" class="note" style="margin-top:8px"></p>
        <p id="ph-r" aria-live="polite" style="margin-top:10px"></p>
        <ol id="ph-steps" style="padding-left:1.4em" hidden></ol>`;
      const $ = id => el.querySelector('#' + id);
      const say = (text, slow) => {
        const ok = TT.lang && TT.lang.say ? TT.lang.say(text, false, slow) : false;
        $('ph-voice').hidden = ok;
      };
      const chips = () => {
        $('ph-mode').innerHTML = TT.phonics.MODES.map(([k, l]) => `<button type="button" class="ph-chip" data-k="${k}" aria-pressed="${k === mode}">${l}</button>`).join('');
        $('ph-mode').querySelectorAll('button').forEach(b => b.onclick = () => { mode = b.dataset.k; pick(); });
        $('ph-lvl').innerHTML = TT.phonics.LEVELS.map(l => `<button type="button" class="ph-chip" data-k="${l}" aria-pressed="${l === level}">${l[0].toUpperCase() + l.slice(1)}</button>`).join('');
        $('ph-lvl').querySelectorAll('button').forEach(b => b.onclick = () => { level = b.dataset.k; pick(); });
      };
      const pick = () => { q = TT.phonics.make(Math.random, mode, level); wrong = 0; built = []; draw(); chips(); };
      const steps = () => q.mode === 'find'
        ? [`“${q.word}” has the letters ${q.pattern}.`]
        : [`The sounds are ${q.sounds.join(' · ')}.`, `Put them together: ${q.word}.`];
      const draw = () => {
        $('ph-q').textContent = q.q;
        $('ph-steps').innerHTML = steps().map(s => `<li>${s}</li>`).join(''); $('ph-steps').hidden = true;
        $('ph-r').textContent = ''; $('ph-r').className = ''; $('ph-hi').textContent = ''; $('ph-show').hidden = true; $('ph-hint').disabled = false;
        $('ph-chk').hidden = q.mode !== 'build'; $('ph-clr').hidden = q.mode !== 'build';
        $('ph-say').hidden = false;
        const area = $('ph-area');
        if (q.mode === 'build') {
          area.innerHTML = `<div class="ph-slot" id="ph-built" aria-label="Your word">${built.map(s => `<span>${s}</span>`).join('')}</div>
            <div class="ph-tiles" id="ph-tiles">${q.tiles.map((t, i) => `<button type="button" data-i="${i}">${t}</button>`).join('')}</div>`;
          area.querySelectorAll('#ph-tiles button').forEach(b => b.onclick = () => { built.push(b.textContent); b.disabled = true; draw.keep(); });
        } else {
          area.innerHTML = `<div id="ph-w" role="group" aria-label="Words" style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px">${q.options.map((w, i) => `<button type="button" class="ph-w" data-i="${i}">${w}</button>`).join('')}</div>`;
          area.querySelectorAll('.ph-w').forEach(b => b.onclick = () => {
            const ok = TT.phonics.check(q, +b.dataset.i);
            $('ph-r').className = ok ? 'ph-ok' : 'ph-no';
            $('ph-r').textContent = ok ? `Yes! “${q.word}” is right.` : 'Not quite. Try again, or press Another one.';
            if (ok) $('ph-steps').hidden = false; else { wrong++; if (wrong >= 2) $('ph-show').hidden = false; }
          });
        }
        if (q.mode === 'listen') say(q.word, true);
      };
      // Keep the typed tiles when a tile is tapped (draw resets everything else).
      draw.keep = () => { $('ph-built').innerHTML = built.map(s => `<span>${s}</span>`).join(''); };
      $('ph-say').onclick = () => say(q.word, true);
      $('ph-hint').onclick = () => {
        $('ph-hi').textContent = q.mode === 'find' ? `Say the word slowly. Which word has the “${q.pattern}” sound?`
          : q.mode === 'listen' ? 'Listen again, and say the word in your head before you choose.'
          : q.mode === 'blend' ? 'Say each sound, then push them together quickly.'
          : 'Say the word, then tap its sounds in order from the start.';
        $('ph-hint').disabled = true;
      };
      $('ph-chk').onclick = () => {
        const ok = TT.phonics.checkBuild(q, built);
        $('ph-r').className = ok ? 'ph-ok' : 'ph-no';
        $('ph-r').textContent = ok ? `Yes! ${q.word}.` : 'Not yet. Check the sounds, then clear and try again.';
        if (ok) $('ph-steps').hidden = false; else { wrong++; if (wrong >= 2) $('ph-show').hidden = false; }
      };
      $('ph-clr').onclick = () => { built = []; draw(); };
      $('ph-show').onclick = () => { $('ph-steps').hidden = false; $('ph-r').className = 'ph-ok'; $('ph-r').textContent = `The word is “${q.word}”.`; };
      $('ph-new').onclick = pick;
      pick();
    }
  };
})(globalThis.TT = globalThis.TT || {});
