// Data validation (Computing, Sec 4): checking a form, the check digit, and what to do with bad input. No picture: the steps are text.
(TT => {
  const TAKEN = ['ahmad', 'mei', 'ravi'];
  // Each check is True when the data passes. The Python line is shown with it.
  const CHECKS = [
    { name: 'Presence check: name is not empty', py: 'name.strip() != ""', ok: v => v.name.trim() !== '' },
    { name: 'Length check: postal code has 6 characters', py: 'len(postal) == 6', ok: v => v.postal.length === 6 },
    { name: 'Format check: postal code is all digits', py: 'postal.isdigit()', ok: v => /^\d+$/.test(v.postal) },
    { name: 'Range check: mark is from 0 to 100', py: 'mark.isdigit() and int(mark) <= 100', ok: v => /^\d+$/.test(v.mark) && +v.mark <= 100 },
    { name: 'Format check: code is a letter, 7 digits, a letter', py: 'len(code) == 9 and code[0].isalpha() and code[1:8].isdigit() and code[8].isalpha()', ok: v => /^[A-Za-z]\d{7}[A-Za-z]$/.test(v.code) },
    { name: 'Existence check: username is not already taken', py: 'username not in taken', ok: v => !TAKEN.includes(v.user) },
  ];
  const EXAMPLE = { name: 'Mei Lin', postal: '52034', mark: '105', code: 'S1234567D', user: 'mei' };
  const MODES = ['form', 'digit', 'typed'];
  TT.tools.validation = {
    name: 'Data validation', subject: 'Computing', level: 'Sec 4', blurb: 'Checks that stop bad data getting in: presence, length, range, format, a check digit.',
    mount(el) {
      let mode = 'form', res = null, player = null;
      el.innerHTML = `<div class="split"><div>
        <div class="seg" role="group" aria-label="Validation topic"><button data-m="form" aria-pressed="true">Try a form</button><button data-m="digit" aria-pressed="false">Check digit</button><button data-m="typed" aria-pressed="false">Typed or file?</button></div>
        <div id="vd-form">
          <p class="note">Made-up details only. Nothing is saved.</p>
          <p class="note">Taken usernames: ahmad, mei, ravi</p>
          <div class="row"><label>Name <input id="vd-name" autocomplete="off" value="${EXAMPLE.name}"></label><label>Postal code <input id="vd-postal" autocomplete="off" value="${EXAMPLE.postal}"></label></div>
          <div class="row"><label>Mark (0 to 100) <input id="vd-mark" inputmode="numeric" autocomplete="off" value="${EXAMPLE.mark}"></label><label>Code <input id="vd-code" autocomplete="off" placeholder="S1234567D" value="${EXAMPLE.code}"></label></div>
          <div class="row"><label>Username <input id="vd-user" autocomplete="off" value="${EXAMPLE.user}"></label><button id="vd-check" class="pri">Check the form</button></div>
        </div>
        <div id="vd-digit" hidden>
          <div class="row"><label>Four digits <input id="vd-digits" inputmode="numeric" value="7294" maxlength="4"></label><button id="vd-go" class="pri">Work it out</button></div>
          <div class="row"><button id="vd-swap">Swap the first two digits</button></div>
          <p id="vd-swapr" aria-live="polite"></p>
        </div>
        <div id="vd-typed" hidden>
          <p class="note">An age of −3 arrives. What should the program do?</p>
          <div class="row"><button data-t="typed">Typed input</button><button data-t="file">File input</button></div>
          <p id="vd-tr" aria-live="polite"></p>
        </div>
        <div class="card" id="vd-box" aria-live="polite" style="margin-top:12px;min-height:6em"></div>
        <div id="vd-ctl">${TT.geoControls('vd')}</div>
        <p id="vd-cap" aria-live="polite"></p>
      </div>
      <div class="panel"><div class="card"><b>Challenge</b><p id="vd-q">Press New question.</p><div class="row" id="vd-o"></div><div class="row"><button class="pri" id="vd-new">New question</button>${TT.levelSel('vd')}</div><p id="vd-r" aria-live="polite"></p></div></div></div>`;
      const $ = id => el.querySelector('#' + id);
      // Steps are the checks (form) or the working (check digit); the step index is ceil(t * N) - 1, so Step 1 shows step 1.
      const stepIndex = (t, N) => t === 0 ? 0 : Math.ceil(t * N - 1e-9);
      const formDraw = t => {
        const k = stepIndex(t, CHECKS.length);
        if (!res) { $('vd-box').innerHTML = '<p>Type the details, then press Check the form.</p>'; $('vd-cap').textContent = ''; return; }
        $('vd-box').innerHTML = '<ol>' + CHECKS.map((c, i) => `<li${i === k - 1 ? ' aria-current="step"' : ''}>${i < k ? (res[i] ? 'Pass: ' : 'Fail: ') : ''}${TT.esc(c.name)}<br><code style="font-variant-ligatures:none;font-feature-settings:'liga' 0,'calt' 0">${TT.esc(c.py)}</code></li>`).join('') + '</ol>';
        $('vd-cap').textContent = t === 0 ? 'Press Play or Step to start.' : k === CHECKS.length ? (res.every(Boolean) ? 'All checks passed. The data is sensible, but it could still be wrong.' : 'Some checks failed. Ask for the data again.') : `Check ${k} of ${CHECKS.length}: ${CHECKS[k - 1].name}.`;
      };
      const digitSteps = () => {
        const d = $('vd-digits').value;
        if (!/^\d{4}$/.test(d)) return ['Type exactly four digits first.'];
        const w = [5, 4, 3, 2], p = [...d].map((c, i) => c * w[i]), sum = p.reduce((a, b) => a + b, 0), r = TT.kitBank.cd(d);
        return [`Digits ${d.split('').join(' ')} with weights 5 4 3 2.`, `Products: ${p.join(' + ')}.`, `Sum: ${sum}.`, `Remainder when ${sum} is divided by 11: ${r}.`,
          r === 10 ? 'The remainder is 10. This simple rule needs one digit, so choose another code.' : `Check digit: ${r}.`];
      };
      const digitDraw = t => {
        const S = digitSteps(), k = stepIndex(t, S.length);
        $('vd-box').innerHTML = `<ol>${S.slice(0, k).map((s, i) => `<li${i === k - 1 ? ' aria-current="step"' : ''}>${TT.esc(s)}</li>`).join('')}</ol>`;
        $('vd-cap').textContent = t === 0 ? 'Press Play or Step to start.' : S[k - 1];
      };
      const typedDraw = () => { $('vd-cap').textContent = ''; };
      const steps = () => mode === 'form' ? CHECKS.length : mode === 'digit' ? digitSteps().length : 1;
      const draw = t => { if (mode === 'form') formDraw(t); else if (mode === 'digit') digitDraw(t); else typedDraw(); };
      const clearForm = () => { res = null; if (player) player.reset(); };
      const setMode = m => {
        mode = m;
        el.querySelectorAll('[data-m]').forEach(y => y.setAttribute('aria-pressed', String(y.dataset.m === m)));
        $('vd-form').hidden = m !== 'form'; $('vd-digit').hidden = m !== 'digit'; $('vd-typed').hidden = m !== 'typed';
        $('vd-ctl').hidden = m === 'typed';
        $('vd-box').hidden = m === 'typed';
        if (player) player.stop();
        player = TT.geoPlayer(el, 'vd', steps, draw, 6000);
      };
      setMode('form');
      el.querySelectorAll('[data-m]').forEach(x => x.onclick = () => setMode(x.dataset.m));
      // Editing a box after a check clears the old results.
      el.querySelectorAll('#vd-form input').forEach(i => i.oninput = clearForm);
      $('vd-check').onclick = () => {
        const v = { name: $('vd-name').value, postal: $('vd-postal').value, mark: $('vd-mark').value, code: $('vd-code').value, user: $('vd-user').value.trim() };
        res = CHECKS.map(c => c.ok(v));
        player.reset(); if (!TT.geoStill()) $('vd-play').click();
      };
      $('vd-digits').oninput = () => { $('vd-swapr').textContent = ''; if (player) player.reset(); };
      $('vd-go').onclick = () => {
        const v = $('vd-digits').value.trim();
        if (!/^\d{4}$/.test(v)) { $('vd-swapr').textContent = 'Type exactly four digits.'; return; }
        $('vd-digits').value = v; $('vd-swapr').textContent = ''; player.reset(); if (!TT.geoStill()) $('vd-play').click();
      };
      // Swap uses the digits now in the box.
      $('vd-swap').onclick = () => {
        const d = $('vd-digits').value.trim();
        if (!/^\d{4}$/.test(d)) { $('vd-swapr').textContent = 'Type exactly four digits first.'; return; }
        if (d[0] === d[1]) { $('vd-swapr').textContent = 'The first two digits are the same, so swapping changes nothing.'; return; }
        const c = TT.kitBank.cd(d);
        if (c === 10) { $('vd-swapr').textContent = 'The remainder is 10, so this simple rule needs one digit: choose another code.'; return; }
        const s = d[1] + d[0] + d.slice(2), cs = TT.kitBank.cd(s);
        $('vd-swapr').textContent = cs === 10 ? `Swapped to ${s}, the remainder is 10, so this simple rule needs one digit: the swap is caught.`
          : cs === c ? `Swapped to ${s} the check digit is still ${c}, so this swap is not caught.`
          : `Swapped to ${s} the remainder is ${cs}, not ${c}, so the check fails and the swap is caught.`;
      };
      el.querySelectorAll('[data-t]').forEach(b => b.onclick = () => {
        $('vd-tr').textContent = b.dataset.t === 'typed' ? 'Ask the user again. A person is there to type a new value.' : 'Report the problem and exit. Nobody is there to type a new value.';
      });
      TT.geoQuiz(el, 'vd', 'validation', TT.kitBank);
    },
  };
})(globalThis.TT = globalThis.TT || {});
