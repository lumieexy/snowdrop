(TT => {
  // ---- Pure logic ----
  const fail = m => { throw new Error(m); };
  // Typical English letter frequencies, % (a–z), from large text samples. Shown on screen as typical values.
  const EN = [8.2, 1.5, 2.8, 4.3, 12.7, 2.2, 2.0, 6.1, 7.0, 0.15, 0.77, 4.0, 2.4, 6.7, 7.5, 1.9, 0.095, 6.0, 6.3, 9.1, 2.8, 0.98, 2.4, 0.15, 2.0, 0.074];
  const shiftCh = (c, k) => {
    const x = c.charCodeAt(0), b = x >= 65 && x <= 90 ? 65 : x >= 97 && x <= 122 ? 97 : 0;
    return b ? String.fromCharCode(b + (((x - b + k) % 26) + 26) % 26) : c;
  };
  const cr = TT.crypto = {
    EN,
    caesar: (t, k) => [...String(t)].map(c => shiftCh(c, Math.trunc(+k) || 0)).join(''),
    keyShifts: key => { const s = [...String(key).toUpperCase()].filter(c => c >= 'A' && c <= 'Z').map(c => c.charCodeAt(0) - 65); if (!s.length) fail('The key needs at least one letter, e.g. LEMON.'); return s; },
    // The key moves on only when a letter is coded, so spaces and punctuation are kept and skipped.
    vigenere: (t, key, dec = false) => { const s = cr.keyShifts(key); let j = 0; return [...String(t)].map(c => /[A-Za-z]/.test(c) ? shiftCh(c, (dec ? -1 : 1) * s[j++ % s.length]) : c).join(''); },
    counts: t => { const n = Array(26).fill(0); for (const c of String(t).toUpperCase()) if (c >= 'A' && c <= 'Z') n[c.charCodeAt(0) - 65]++; return n; },
    // Chi-squared distance from typical English: smaller means more English-like.
    chi: t => { const n = cr.counts(t), tot = n.reduce((a, b) => a + b, 0); return tot ? n.reduce((s, o, i) => { const e = tot * EN[i] / 100; return s + (o - e) ** 2 / e; }, 0) : Infinity; },
    brute: t => { const r = Array.from({ length: 26 }, (_, k) => ({ k, text: cr.caesar(t, -k), chi: cr.chi(cr.caesar(t, -k)) })); const best = r.reduce((a, b) => b.chi < a.chi ? b : a); return { all: r, best: best.k }; },

    isPrime: n => { if (!Number.isInteger(n) || n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; },
    gcd: (a, b) => { while (b) [a, b] = [b, a % b]; return a; },
    // Square-and-multiply, taking mod n each step so numbers stay small (n < 10⁶ keeps products below 2⁵³).
    modPow: (b, e, n) => { let r = 1 % n; b %= n; while (e > 0) { if (e & 1) r = r * b % n; b = b * b % n; e = Math.floor(e / 2); } return r; },
    // Extended Euclid on (φ, e): table rows r, q, t; d = last t (mod φ) when r reaches 1.
    inverse: (e, phi) => {
      const rows = [{ r: phi, q: '', t: 0 }, { r: e, q: '', t: 1 }];
      while (rows[rows.length - 1].r > 1) {
        const [a, b] = rows.slice(-2), q = Math.floor(a.r / b.r);
        if (a.r % b.r === 0) return null;
        rows.push({ r: a.r - q * b.r, q, t: a.t - q * b.t });
      }
      const d = ((rows[rows.length - 1].t % phi) + phi) % phi;
      return { d, rows };
    },
    rsa: (p, q, e) => {
      [p, q, e] = [p, q, e].map(Number);
      if (!cr.isPrime(p) || !cr.isPrime(q)) fail(`${cr.isPrime(p) ? q : p} is not a prime number. p and q must both be prime.`);
      if (p === q) fail('p and q must be two different primes.');
      if (p > 997 || q > 997) fail('Keep p and q under 1000 here so the numbers stay readable.');
      const n = p * q, phi = (p - 1) * (q - 1);
      if (!Number.isInteger(e) || e <= 1 || e >= phi) fail(`e must be a whole number with 1 < e < φ = ${phi}.`);
      if (cr.gcd(e, phi) !== 1) fail(`e = ${e} shares the factor ${cr.gcd(e, phi)} with φ = ${phi}, so it has no inverse. Choose e with gcd(e, φ) = 1.`);
      return { n, phi, e, ...cr.inverse(e, phi) };
    },
    pickE: phi => { for (const e of [3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 65537]) if (e < phi && cr.gcd(e, phi) === 1) return e; for (let e = 2; e < phi; e++) if (cr.gcd(e, phi) === 1) return e; return null; },

    // Toy 32-bit hash: FNV-1a then a mixing step. NOT cryptographic; real systems use bcrypt, scrypt or Argon2.
    hash: s => {
      let h = 0x811c9dc5;
      for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 0x01000193); }
      h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16;
      return (h >>> 0).toString(16).padStart(8, '0');
    },
    COMMON: ['123456', 'password', '123456789', 'qwerty', 'iloveyou', 'abc123', '111111', 'letmein', 'dragon', 'sunshine', 'football', 'admin', 'welcome', 'monkey', 'password1', 'singapore', 'princess', 'hello123'],
  };

  const WORDS = ['PYTHON', 'ALGORITHM', 'NETWORK', 'BINARY', 'PACKET', 'ROUTER', 'DATABASE', 'ENCRYPT', 'KEYBOARD', 'COMPILER', 'VARIABLE', 'PROTOCOL'];
  const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  // Challenge questions. Q builders take explicit numbers so checks can rebuild a case; makeQ picks by level (1 Easy, 2 Medium = the original set, 3 Hard).
  const PR = [5, 7, 11, 13, 17, 19, 23];
  cr.Q = {
    caesar: (w, sh) => ({ kind: 'caesar', w, sh, q: `This was encrypted with a Caesar shift of ${sh}. Decrypt it: ${cr.caesar(w, sh)}`, ans: w, how: w }),
    n: (p, q) => ({ kind: 'n', p, q2: q, q: `RSA with p = ${p} and q = ${q}. What is the modulus n = p × q?`, ans: String(p * q), how: `${p} × ${q} = ${p * q}` }),
    gcd: (e, phi) => ({ kind: 'gcd', e, phi, q: `φ = ${phi}. What is gcd(${e}, ${phi})? (e can only be used if this is 1.)`, ans: String(cr.gcd(e, phi)), how: `gcd(${e}, ${phi}) = ${cr.gcd(e, phi)}, so e = ${e} ${cr.gcd(e, phi) === 1 ? 'can' : 'cannot'} be used` }),
    phi: (p, q) => ({ kind: 'phi', p, q2: q, q: `RSA with p = ${p} and q = ${q}. What is φ = (p − 1)(q − 1)?`, ans: String((p - 1) * (q - 1)), how: `(${p - 1})(${q - 1}) = ${(p - 1) * (q - 1)}` }),
    d: (e, phi) => { const d = cr.inverse(e, phi).d; return { kind: 'd', e, phi, q: `φ = ${phi} and e = ${e}. Find d, so that e × d mod φ = 1 and 0 < d < φ.`, ans: String(d), how: `${e} × ${d} = ${e * d} = ${Math.floor(e * d / phi)} × ${phi} + 1` }; },
    vig: (w, key) => ({ kind: 'vig', w, key, q: `This word was encrypted with the Vigenère key ${key}. Decrypt it: ${cr.vigenere(w, key)}`, ans: w, how: `Shift each letter back by the key letters ${[...key].join(', ')} (A = 0) in turn: ${w}` }),
    crib: (w, sh) => { const c = cr.caesar(w, sh); return { kind: 'crib', w, sh, q: `A Caesar ciphertext is ${c}. You know the first letter of the message is ${w[0]}. Find the shift and decrypt the whole word.`, ans: w, how: `${w[0]} → ${c[0]} is a shift of ${sh}; shifting every letter back ${sh} gives ${w}` }; },
    pqd: (p, q, e) => { const r = cr.rsa(p, q, e); return { kind: 'pqd', p, q2: q, e, q: `RSA with p = ${p}, q = ${q} and public exponent e = ${e}. Find the private key d (0 < d < φ).`, ans: String(r.d), how: `φ = ${p - 1} × ${q - 1} = ${r.phi}; ${e} × ${r.d} = ${e * r.d} = ${Math.floor(e * r.d / r.phi)} × ${r.phi} + 1, so d = ${r.d}` }; },
    enc: (p, q, e, m) => { const n = p * q, c = cr.modPow(m, e, n); return { kind: 'enc', p, q2: q, e, m, q: `Public key (n = ${n}, e = ${e}). Encrypt the message m = ${m}: find c = mᵉ mod n.`, ans: String(c), how: `${m}^${e} mod ${n} = ${c}` }; },
    dec: (p, q, e, c) => { const r = cr.rsa(p, q, e), m = cr.modPow(c, r.d, r.n); return { kind: 'dec', p, q2: q, e, c, q: `RSA with p = ${p}, q = ${q}, e = ${e}. You receive c = ${c}. Find d, then decrypt: m = cᵈ mod n.`, ans: String(m), how: `n = ${r.n}, φ = ${r.phi}, d = ${r.d}; ${c}^${r.d} mod ${r.n} = ${m}` }; },
  };
  cr.makeQ = (level = 2, rng = Math.random) => {
    const ri = (a, b) => a + Math.floor(rng() * (b - a + 1)), pk = a => a[Math.floor(rng() * a.length)];
    const two = P => { const p = pk(P); let q; do q = pk(P); while (q === p); return [p, q]; };
    const goodE = (p, q) => { let e; do e = pk([3, 5, 7, 11, 13]); while (cr.gcd(e, (p - 1) * (q - 1)) !== 1); return e; };
    if (level === 1) {
      const k = ri(0, 2);
      if (k === 0) return cr.Q.caesar(pk(WORDS.filter(w => w.length <= 6)), ri(1, 5));
      if (k === 1) return cr.Q.n(...two([3, 5, 7, 11, 13]));
      return cr.Q.gcd(pk([3, 4, 5, 6, 7, 9]), pk([20, 24, 40, 60]));
    }
    if (level === 3) {
      const k = ri(0, 4);
      if (k === 0) return cr.Q.vig(pk(WORDS), Array.from({ length: ri(3, 4) }, () => ABC[ri(1, 25)]).join(''));
      if (k === 1) return cr.Q.crib(pk(WORDS), ri(1, 25));
      const [p, q] = two(PR), e = goodE(p, q);
      if (k === 2) return cr.Q.pqd(p, q, e);
      if (k === 3) return cr.Q.enc(p, q, e, ri(2, p * q - 1));
      return cr.Q.dec(p, q, e, ri(2, p * q - 1));
    }
    const k = ri(0, 2);
    if (k === 0) return cr.Q.caesar(pk(WORDS), ri(1, 25));
    if (k === 1) return cr.Q.phi(...two([3, 5, 7, 11, 13, 17, 19, 23]));
    let phi, e; do { phi = pk([20, 24, 40, 60, 72, 96, 120]); e = pk([3, 5, 7, 11, 13]); } while (cr.gcd(e, phi) !== 1);
    return cr.Q.d(e, phi);
  };
  cr.check = (q, input) => String(input).trim().toUpperCase().replace(/\s+/g, '') === q.ans;

  TT.tools.crypto = {
    name: 'Encryption and hashing', subject: 'Computing', level: 'JC1–2',
    blurb: 'Caesar and Vigenère ciphers with a letter-frequency chart and brute force, a toy RSA with every step, and why salted password hashes cannot be reversed.',
    mount(el) {
      const s = { view: 'caesar', text: 'Meet me at the library at noon.', k: 3, dec: false, key: 'LEMON', vtext: 'Attack at dawn', vdec: false, p: 61, q: 53, e: 17, m: 65, pw: 'sunshine', salt: 'x7Q2' };
      el.innerHTML = `<style>
        .cr-out{font-family:ui-monospace,Consolas,monospace;font-size:20px;font-weight:700;word-break:break-word;background:var(--soft);border-radius:12px;padding:10px 12px;min-height:48px}
        .cr-svg{width:100%;display:block;border:2px solid var(--line);border-radius:16px;background:var(--bg);color:var(--ink)}
        .cr-t td,.cr-t th{padding:5px 8px;font-family:ui-monospace,Consolas,monospace;white-space:nowrap}
        .cr-best td{background:var(--sun);color:#14161f;font-weight:800}
        .cr-k{display:grid;grid-template-columns:44px 1fr 44px;gap:6px;align-items:center}
        .cr-2{display:grid;grid-template-columns:1fr 1fr;gap:8px}
      </style>
      <div class="seg" role="group" aria-label="Section">${[['caesar', 'Caesar'], ['vig', 'Vigenère'], ['rsa', 'RSA'], ['hash', 'Password hashing']].map(([k, t]) => `<button data-v="${k}">${t}</button>`).join('')}</div>
      <p class="note"><b>Symmetric</b> (Caesar, Vigenère, AES): the same secret key locks and unlocks, so both sides must share it safely first. <b>Asymmetric</b> (RSA): a public key anyone can use to lock, and a private key only the owner has to unlock.</p>
      <div id="cr-body"></div>`;
      const $ = id => el.querySelector('#' + id), body = () => $('cr-body');
      const f1 = v => isFinite(v) ? (+v.toFixed(1)).toString() : '—';
      const seg = (key, items) => `<div class="seg" role="group">${items.map(([k, t]) => `<button data-${key}="${k}" aria-pressed="${String(s[key]) === k}">${t}</button>`).join('')}</div>`;
      const chart = (t, title) => {
        const n = cr.counts(t), tot = n.reduce((a, b) => a + b, 0), pc = n.map(x => tot ? 100 * x / tot : 0), top = Math.max(13, ...pc), Y = v => 150 - v / top * 120;
        return `<svg class="cr-svg" viewBox="0 0 400 180" role="img" aria-label="${title}" style="margin-top:8px"><text class="lbl" x="200" y="16" style="font-size:12px">${title}${tot ? '' : ' (no letters yet)'}</text>
          ${pc.map((v, i) => `<rect x="${10 + i * 14.6}" y="${Y(v)}" width="10" height="${150 - Y(v)}" style="fill:var(--blue)"/><line x1="${8 + i * 14.6}" x2="${22 + i * 14.6}" y1="${Y(cr.EN[i])}" y2="${Y(cr.EN[i])}" style="stroke:var(--red);stroke-width:2.5"/><text x="${15 + i * 14.6}" y="166" text-anchor="middle" style="font-size:10px;fill:currentColor">${ABC[i]}</text>`).join('')}
          <line x1="6" x2="394" y1="150" y2="150" style="stroke:currentColor;opacity:.5"/></svg>
          <p class="note"><span style="color:var(--blue);font-weight:800">Blue</span> = % of each letter in this text. <span style="color:var(--red);font-weight:800">Red line</span> = typical English % (typical values). E, T and A are the most common in English.</p>`;
      };
      let ch = null;
      const challenge = () => `<div class="card"><b>Try a question</b><p id="cr-qt">Press New question.</p><label for="cr-a">Answer</label><input id="cr-a" autocomplete="off" spellcheck="false">
        <div class="row"><button class="pri" id="cr-new">New question</button>${TT.levelSel('cr')}<button id="cr-chk">Check</button></div><p id="cr-r" aria-live="polite"></p><p class="note tt-teacher" id="cr-t"></p></div>`;
      const wireChallenge = () => {
        $('cr-new').onclick = () => {
          ch = cr.makeQ(TT.level('cr'));
          $('cr-qt').textContent = ch.q; $('cr-r').textContent = ''; $('cr-a').value = ''; $('cr-t').textContent = 'Teacher: ' + ch.how;
        };
        $('cr-chk').onclick = () => {
          const r = $('cr-r'); if (!ch) { r.className = 'bad'; r.textContent = 'Press New question first.'; return; }
          const ok = cr.check(ch, $('cr-a').value);
          r.className = ok ? 'ok' : 'bad'; r.textContent = ok ? 'Correct! ' + ch.how : 'Not yet. Work it step by step, then try again.';
        };
      };
      const caesar = () => {
        body().innerHTML = `<div class="split"><div class="panel">
          ${seg('dec', [['false', 'Encrypt'], ['true', 'Decrypt']])}
          <label for="cr-in">${s.dec ? 'Ciphertext' : 'Plaintext'}</label><textarea id="cr-in" rows="2" spellcheck="false">${TT.esc(s.text)}</textarea>
          <label for="cr-k">Shift (key)</label><div class="cr-k"><button id="cr-kd" aria-label="Shift down">−</button><input id="cr-k" inputmode="numeric" value="${s.k}"><button id="cr-ku" aria-label="Shift up">+</button></div>
          <p class="note" id="cr-rule"></p><div class="cr-out" id="cr-out" aria-live="polite"></div><div id="cr-ch"></div>${challenge()}
        </div><div class="panel"><b>Brute force: try all 26 shifts</b><p class="note">A Caesar cipher has only 25 real keys, so an attacker just tries them all. The row that looks most like English (closest letter frequencies) is highlighted.</p>
          <div class="scroll"><table class="cr-t" id="cr-bf"></table></div></div></div>`;
        const go = () => {
          s.text = $('cr-in').value; const kr = $('cr-k').value.trim(), kn = Math.trunc(+kr);
          if (kr === '' || !isFinite(kn) || Math.abs(kn) > 1000) { $('cr-out').textContent = 'Type a whole number for the shift, from −1000 to 1000.'; $('cr-rule').textContent = ''; return; }
          s.k = kn; const k = ((kn % 26) + 26) % 26, out = cr.caesar(s.text, s.dec ? -k : k), cipher = s.dec ? s.text : out;
          $('cr-rule').textContent = `${s.dec ? 'Shift each letter back' : 'Shift each letter forward'} by ${k}${kn !== k ? ` (${kn} is the same as ${k}, because there are 26 letters)` : ''}: A → ${cr.caesar('A', s.dec ? -k : k)}, B → ${cr.caesar('B', s.dec ? -k : k)}. Spaces and punctuation stay the same.`;
          $('cr-out').textContent = out || ' ';
          $('cr-ch').innerHTML = chart(cipher, 'Letter frequency of the ciphertext');
          const b = cr.brute(cipher), cut = t => t.length > 38 ? t.slice(0, 38) + '…' : t;
          $('cr-bf').innerHTML = '<tr><th>Shift back</th><th>Result</th></tr>' + b.all.map(r => `<tr class="${r.k === b.best && isFinite(r.chi) ? 'cr-best' : ''}"><td>${r.k}</td><td>${TT.esc(cut(r.text))}</td></tr>`).join('');
        };
        $('cr-in').oninput = go; $('cr-k').oninput = go;
        $('cr-kd').onclick = () => { $('cr-k').value = (Math.trunc(+$('cr-k').value) || 0) - 1; go(); };
        $('cr-ku').onclick = () => { $('cr-k').value = (Math.trunc(+$('cr-k').value) || 0) + 1; go(); };
        el.querySelectorAll('[data-dec]').forEach(b => b.onclick = () => { s.dec = b.dataset.dec === 'true'; if ($('cr-out').textContent.trim()) s.text = $('cr-out').textContent; caesar(); });
        wireChallenge(); go();
      };
      const vig = () => {
        body().innerHTML = `<div class="split"><div class="panel">
          ${seg('vdec', [['false', 'Encrypt'], ['true', 'Decrypt']])}
          <label for="cr-vin">${s.vdec ? 'Ciphertext' : 'Plaintext'}</label><textarea id="cr-vin" rows="2" spellcheck="false">${TT.esc(s.vtext)}</textarea>
          <label for="cr-key">Keyword</label><input id="cr-key" autocomplete="off" spellcheck="false" value="${TT.esc(s.key)}">
          <div class="cr-out" id="cr-vout" aria-live="polite"></div>
          <p class="note">Each letter of the keyword gives a shift (A = 0, B = 1 … Z = 25). The keyword repeats under the message, skipping spaces.</p>
          <div class="scroll"><table class="cr-t" id="cr-vt"></table></div>
        </div><div class="panel"><div id="cr-vch"></div><p class="note">Compare with Caesar: the same plaintext letter becomes different ciphertext letters, so the bars are flatter and a simple frequency count does not crack it.</p></div></div>`;
        const go = () => {
          s.vtext = $('cr-vin').value; s.key = $('cr-key').value;
          let out, sh; try { sh = cr.keyShifts(s.key); out = cr.vigenere(s.vtext, s.key, s.vdec); } catch (e) { $('cr-vout').innerHTML = `<span class="bad">${TT.esc(e.message)}</span>`; $('cr-vt').innerHTML = ''; $('cr-vch').innerHTML = ''; return; }
          $('cr-vout').textContent = out || ' ';
          const L = [...s.vtext].filter(c => /[A-Za-z]/.test(c)).slice(0, 12), O = [...out].filter(c => /[A-Za-z]/.test(c));
          $('cr-vt').innerHTML = L.length ? [[s.vdec ? 'Cipher' : 'Plain', L], ['Key', L.map((_, j) => ABC[sh[j % sh.length]])], ['Shift', L.map((_, j) => (s.vdec ? '−' : '+') + sh[j % sh.length])], [s.vdec ? 'Plain' : 'Cipher', O.slice(0, 12)]]
            .map(([h, r]) => `<tr><th>${h}</th>${r.map(c => `<td>${TT.esc(c)}</td>`).join('')}</tr>`).join('') : '';
          $('cr-vch').innerHTML = chart(s.vdec ? s.vtext : out, 'Letter frequency of the ciphertext');
        };
        $('cr-vin').oninput = go; $('cr-key').oninput = go;
        el.querySelectorAll('[data-vdec]').forEach(b => b.onclick = () => { s.vdec = b.dataset.vdec === 'true'; const o = $('cr-vout').textContent; if (o.trim() && !$('cr-vout').querySelector('.bad')) s.vtext = o; vig(); });
        go();
      };
      const rsa = () => {
        const inp = (k, l) => `<div><label for="cr-${k}">${l}</label><input id="cr-${k}" inputmode="numeric" value="${s[k]}"></div>`;
        body().innerHTML = `<div class="split"><div class="panel">
          <div class="row chips">${[[61, 53, 17, 65], [3, 11, 7, 4], [17, 23, 3, 100], [101, 113, 3533, 1234]].map(v => `<button class="chip" data-r="${v}">p = ${v[0]}, q = ${v[1]}</button>`).join('')}</div>
          <div class="cr-2">${inp('p', 'Prime p')}${inp('q', 'Prime q')}${inp('e', 'Public exponent e')}${inp('m', 'Message m (a number)')}</div>
          <div class="row"><button id="cr-pe">Pick a valid e</button></div>
          <div id="cr-keys" aria-live="polite"></div><div class="card"><p class="note">Real RSA uses primes hundreds of digits long, so n cannot be factorised to find p and q. These tiny primes are only for learning.</p></div>
        </div><div class="panel"><ol class="steps" id="cr-rw"></ol><div class="scroll"><table class="cr-t" id="cr-eu"></table></div>${challenge()}</div></div>`;
        const go = () => {
          ['p', 'q', 'e', 'm'].forEach(k => { s[k] = $('cr-' + k).value.trim(); });
          let R;
          try { if ([s.p, s.q, s.e].some(v => !/^\d+$/.test(v))) fail('p, q and e must be whole numbers.'); R = cr.rsa(+s.p, +s.q, +s.e); }
          catch (e) { $('cr-keys').innerHTML = `<p class="bad">${TT.esc(e.message)}</p>`; $('cr-rw').innerHTML = ''; $('cr-eu').innerHTML = ''; return; }
          const { n, phi, e, d, rows } = R, st = [
            ['Choose two different primes', `p = ${s.p}, q = ${s.q}`],
            ['Multiply them: n is part of both keys', `n = p × q = ${s.p} × ${s.q} = ${n}`],
            ['Work out φ (phi)', `φ = (p − 1)(q − 1) = ${s.p - 1} × ${s.q - 1} = ${phi}`],
            ['Choose e: 1 < e < φ and e shares no factor with φ', `e = ${e}, gcd(${e}, ${phi}) = 1 ✓`],
            ['Find d, the inverse of e: e × d mod φ = 1 (extended Euclid, table below)', `d = ${d}, check: ${e} × ${d} = ${e * d} = ${Math.floor(e * d / phi)} × ${phi} + 1 ✓`],
            ['Public key (share it)', `(e, n) = (${e}, ${n})`], ['Private key (keep it secret)', `(d, n) = (${d}, ${n})`]];
          let out = '';
          if (!/^\d+$/.test(s.m)) out = '<p class="bad">The message m must be a whole number (0 or more).</p>';
          else if (+s.m >= n) out = `<p class="bad">m must be less than n = ${n}. A longer message is split into blocks.</p>`;
          else {
            const m = +s.m, c = cr.modPow(m, e, n), back = cr.modPow(c, d, n);
            st.push(['Encrypt with the public key', `c = m^e mod n = ${m}^${e} mod ${n} = ${c}`], ['Decrypt with the private key', `m = c^d mod n = ${c}^${d} mod ${n} = ${back} ${back === m ? '✓ the message is back' : ''}`]);
            out = `<ul class="facts"><li>Public key <b>(${e}, ${n})</b></li><li>Private key <b>(${d}, ${n})</b></li><li>m = ${m} → ciphertext <b>${c}</b> → back to <b>${back}</b></li></ul><p class="note">Powers are worked out by repeated squaring, taking mod n at every step so the numbers stay small.</p>`;
          }
          $('cr-keys').innerHTML = out;
          $('cr-rw').innerHTML = st.map(([t, x]) => `<li>${TT.esc(t)}<code>${TT.esc(x)}</code></li>`).join('');
          $('cr-eu').innerHTML = `<caption style="text-align:left;font-weight:800">Extended Euclid for d. Start with φ and e. Each new row: q = how many times the row above goes into the one above that, r = r₋₂ − q × r₋₁, t = t₋₂ − q × t₋₁</caption><tr><th>r</th><th>q</th><th>t</th></tr>` +
            rows.map(r => `<tr><td>${r.r}</td><td>${r.q}</td><td>${r.t}</td></tr>`).join('') + `<tr><td colspan="3">r = 1, so d = t${rows[rows.length - 1].t < 0 ? ` + φ = ${rows[rows.length - 1].t} + ${phi}` : ''} = <b>${d}</b></td></tr>`;
        };
        ['p', 'q', 'e', 'm'].forEach(k => { $('cr-' + k).oninput = go; });
        $('cr-pe').onclick = () => { const p = +$('cr-p').value, q = +$('cr-q').value, e = cr.pickE((p - 1) * (q - 1)); if (e) $('cr-e').value = e; go(); };
        el.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { const [p, q, e, m] = b.dataset.r.split(','); Object.assign(s, { p, q, e, m }); rsa(); });
        wireChallenge(); go();
      };
      const hash = () => {
        body().innerHTML = `<div class="split"><div class="panel">
          <p class="note"><b>This is a toy 32-bit hash (FNV-1a), not a secure one.</b> Real systems use slow hashes made for passwords, such as bcrypt or Argon2. The ideas are the same.</p>
          <label for="cr-pw">Password</label><input id="cr-pw" autocomplete="off" spellcheck="false" value="${TT.esc(s.pw)}">
          <label for="cr-salt">Salt (random, stored next to the hash)</label><div class="row"><input id="cr-salt" autocomplete="off" spellcheck="false" value="${TT.esc(s.salt)}" style="flex:1"><button id="cr-ns">New salt</button></div>
          <div id="cr-h" aria-live="polite"></div>
        </div><div class="panel" id="cr-h2"></div></div>`;
        const table = Object.fromEntries(cr.COMMON.map(w => [cr.hash(w), w]));
        const go = () => {
          s.pw = $('cr-pw').value; s.salt = $('cr-salt').value;
          const h = cr.hash(s.pw), hs = cr.hash(s.salt + s.pw), last = s.pw.slice(-1), one = s.pw ? s.pw.slice(0, -1) + (/[a-yA-Y0-8]/.test(last) ? String.fromCharCode(last.charCodeAt(0) + 1) : /[zZ9]/.test(last) ? String.fromCharCode(last.charCodeAt(0) - 1) : 'x') : 'a';
          $('cr-h').innerHTML = `<ul class="facts"><li>hash(password) <b class="mono">${h}</b></li><li>hash(salt + password) <b class="mono">${hs}</b></li><li>Change one letter: hash(${TT.esc(one)}) <b class="mono">${cr.hash(one)}</b></li></ul>
            <ol class="steps"><li>The site stores only the hash, never the password.</li><li>At login it hashes what you type and compares the two hashes.</li><li>A tiny change gives a completely different hash, so you can't work backwards bit by bit.</li></ol>`;
          const hit = table[h], hitS = table[hs];
          $('cr-h2').innerHTML = `<b>Why can't a hash be reversed?</b><p>The hash is always 8 hex digits (32 bits), whatever you type, so infinitely many passwords share each hash and information is thrown away. There is no "un-hash" step. The only attack is to <b>guess</b>: hash a guess and compare.</p>
            <b>An attacker's ready-made table</b><p class="note">Hashes of ${cr.COMMON.length} common passwords, worked out in advance:</p>
            <p class="${hit ? 'bad' : 'ok'}">${hit ? `Unsalted hash found in the table: the password is "${TT.esc(hit)}". Cracked instantly.` : 'Unsalted hash is not in the table (it is not one of these common passwords). The attacker would have to guess more.'}</p>
            <p class="${hitS ? 'bad' : 'ok'}">${!s.salt ? 'The salt is empty, so the salted hash is just the unsalted hash. Press New salt.' : hitS ? 'Salted hash found (the salt was guessed too).' : 'Salted hash is not in the table. The salt makes the ready-made table useless: the attacker must re-hash every guess with this salt, for every user separately.'}</p>
            <p class="note">Two users with the same password get the same unsalted hash, so cracking one cracks both. Each user has their own salt, so their salted hashes differ. Try "password" or "123456".</p>`;
        };
        $('cr-pw').oninput = go; $('cr-salt').oninput = go;
        $('cr-ns').onclick = () => { $('cr-salt').value = Array.from({ length: 4 }, () => TT.pick([...'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'])).join(''); go(); };
        go();
      };
      const show = () => {
        el.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === s.view));
        ({ caesar, vig, rsa, hash })[s.view]();
      };
      el.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { s.view = b.dataset.v; show(); });
      show();
    }
  };
  // Printable worksheet questions (worksheet.js): the challenge above as plain text.
  TT.qmakers.crypto = { make: lv => { const Q = TT.crypto.makeQ(lv); return { q: Q.q, a: Q.how && Q.how !== Q.ans ? Q.ans + ' — ' + Q.how : Q.ans }; } };
})(globalThis.TT = globalThis.TT || {});
