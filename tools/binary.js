(TT => {
  const RX = { 2: /^[01]+$/, 10: /^\d+$/, 16: /^[0-9a-f]+$/i };
  // Parse a whole number written in base 2, 10 or 16. Returns null if the digits don't belong to that base.
  TT.parseBase = (s, base) => { s = String(s).trim().replace(/^0[xb]/i, '').replace(/\s/g, ''); return RX[base].test(s) ? parseInt(s, base) : null; };
  TT.toBin = (n, bits = 0) => n.toString(2).padStart(bits, '0');
  TT.toHex = n => n.toString(16).toUpperCase();
  // Denary to binary by repeated division by 2: [{n, q, r}], remainders read bottom to top.
  TT.divSteps = (n, b = 2) => { const st = []; do { st.push({ n, q: Math.floor(n / b), r: n % b }); n = Math.floor(n / b); } while (n > 0); return st; };
  // Add two bit strings in a fixed width. carries[i] is the carry INTO column i (index 0 = leftmost); overflow when a carry leaves the top bit.
  TT.binAdd = (a, b, bits = 8) => {
    a = a.padStart(bits, '0'); b = b.padStart(bits, '0');
    const sum = Array(bits), carries = Array(bits + 1).fill(0);
    for (let i = bits - 1; i >= 0; i--) { const t = +a[i] + +b[i] + carries[i + 1]; sum[i] = t % 2; carries[i] = t > 1 ? 1 : 0; }
    const total = parseInt(a, 2) + parseInt(b, 2);
    return { sum: sum.join(''), carries: carries.slice(1), carryOut: carries[0], overflow: !!carries[0], total, kept: total % 2 ** bits };
  };
  // Characters to code points and UTF-8 bytes (ASCII characters are one byte, the same as their ASCII code).
  TT.charCodes = str => [...str].map(ch => { const cp = ch.codePointAt(0), bytes = [...new TextEncoder().encode(ch)]; return { ch, cp, ascii: cp < 128, bin: TT.toBin(cp, cp < 256 ? 8 : 16), utf8: bytes.map(x => TT.toBin(x, 8)) }; });
  TT.imageBits = (w, h, depth) => w * h * depth;
  TT.soundBits = (rate, depth, sec, ch = 1) => rate * depth * sec * ch;
  // Express a number of bytes in both decimal (KB = 1000 B) and binary (KiB = 1024 B) units.
  TT.units = bytes => ({
    dec: ['B', 'KB', 'MB', 'GB', 'TB'].map((u, i) => [u, bytes / 1000 ** i]),
    bin: ['B', 'KiB', 'MiB', 'GiB', 'TiB'].map((u, i) => [u, bytes / 1024 ** i])
  });

  // Challenge questions: level 1 Easy, 2 Medium (the original conversions), 3 Hard. to = base of the answer, or 0 for a plain number.
  TT.binQ = (level = 2, rnd = Math.random) => {
    const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1)), pk = x => x[Math.floor(rnd() * x.length)], names = { 2: 'binary', 10: 'denary', 16: 'hex' };
    const conv = (n, from, to, bits = 8) => { const show = b => b === 2 ? TT.toBin(n, bits) : b === 16 ? TT.toHex(n) : n; return { n, to, ans: String(show(to)), text: `Convert the ${names[from]} number ${show(from)} to ${names[to]}.` }; };
    if (level === 1) return conv(ri(1, 31), ...pk([[10, 2], [2, 10], [10, 16], [16, 10]]), 5);
    if (level === 2) return conv(ri(1, 255), ...pk([[10, 2], [2, 10], [10, 16], [16, 10], [2, 16], [16, 2]]));
    const k = ri(0, 4), num = (n, text, why) => ({ n, to: 0, ans: String(n), text, why });
    if (k === 0) { const q = conv(ri(256, 65535), ...pk([[16, 2], [2, 16], [16, 10], [10, 16]]), 16); q.why = 'Each hex digit is exactly 4 bits.'; return q; }
    if (k === 1) {
      const x = ri(60, 250), y = ri(30, 200), r = TT.binAdd(TT.toBin(x, 8), TT.toBin(y, 8));
      return { n: r.kept, to: 2, ans: r.sum, text: `Add the 8-bit binary numbers ${TT.toBin(x, 8)} + ${TT.toBin(y, 8)}. Give the 8-bit result.`, why: `${x} + ${y} = ${x + y}. ` + (r.overflow ? `That is more than 255, so the carry out of the top bit is lost (overflow) and 8 bits hold ${r.kept}.` : 'No overflow: it fits in 8 bits.') };
    }
    const w = pk([40, 64, 80, 100, 120, 200, 640]), h = pk([30, 48, 60, 100, 480]), d = pk([1, 4, 8, 16, 24]), B = w * h * d / 8;
    if (k === 2) return num(B, `An uncompressed image is ${w} × ${h} pixels with a colour depth of ${d} bit${d > 1 ? 's' : ''}. What is its file size in BYTES?`, `${w} × ${h} × ${d} = ${w * h * d} bits, ÷ 8 = ${B} bytes.`);
    if (k === 3) return num(d, `An uncompressed image is ${w} × ${h} pixels and its file is ${B.toLocaleString('en-GB')} bytes. What is its colour depth in bits?`, `${B} × 8 = ${B * 8} bits, ÷ (${w} × ${h} = ${w * h}) pixels = ${d}.`);
    const c = ri(3, 1000), bits = Math.ceil(Math.log2(c));
    return num(bits, `An image must be able to show ${c} different colours. What is the smallest colour depth (in bits) that is enough?`, `2^${bits - 1} = ${2 ** (bits - 1)} is too few; 2^${bits} = ${2 ** bits} is enough.`);
  };
  TT.binCheck = (q, input) => q.to ? TT.parseBase(input, q.to) === q.n : parseFloat(String(input).replace(/,/g, '')) === q.n;

  const nice = x => +x.toPrecision(6) + '';
  TT.tools.binary = {
    name: 'Binary and hex', subject: 'Computing', level: 'Sec 3–4', blurb: 'Convert denary, binary and hex with working, add binary with carries, turn text into bits and work out file sizes.',
    mount(el) {
      const s = { tab: 'conv', n: 181, a: '01101101', b: '01011011', text: 'Hi!', w: 800, h: 600, d: 24, rate: 44100, sd: 16, sec: 60, ch: 2 };
      el.classList.add('bn-root');
      el.innerHTML = `<style>
        .bn-root [hidden]{display:none!important}
        .bn-cols{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:4px;text-align:center;margin:8px 0}
        .bn-cols div{border:2px solid var(--line);border-radius:10px;padding:4px 2px;background:var(--soft)}
        .bn-cols small{display:block;font-size:12px;opacity:.75}
        .bn-cols b{font:600 26px Fredoka,sans-serif}
        .bn-cols button{width:100%;font:600 24px ui-monospace,Consolas,monospace;padding:4px 0}
        .bn-cols .on{border-color:var(--blue)}
        .bn-sum td{font:600 22px ui-monospace,Consolas,monospace;text-align:center;padding:4px 2px;border:0}
        .bn-sum .c td{font-size:14px;color:var(--red)}.bn-sum button{min-width:0;width:38px;padding:0;font:inherit}.bn-sum td:last-child{white-space:nowrap;text-align:left;font-size:16px}
        .bn-sum tr.t td{border-top:2px solid var(--ink)}
      </style>
      <div class="seg" role="group" aria-label="Section">${[['conv', 'Convert'], ['add', 'Binary addition'], ['text', 'Text to binary'], ['size', 'Storage and file size']].map(([k, t]) => `<button data-t="${k}">${t}</button>`).join('')}</div>
      <div id="bn-conv" class="split">
        <div>
          <div class="row"><label for="bn-in">Number</label><input id="bn-in" class="mono" value="181" inputmode="text">
            <select id="bn-base" aria-label="Base of the number"><option value="10">denary (base 10)</option><option value="2">binary (base 2)</option><option value="16">hex (base 16)</option></select></div>
          <p class="note">Or click the bits to switch them on and off (0 to 65535).</p>
          <div class="scroll"><div class="bn-cols" id="bn-bits"></div></div>
          <div class="scroll"><div class="bn-cols" id="bn-hexc"></div></div>
          <div class="facts" id="bn-res"></div>
        </div>
        <div>
          <b>Working</b><ol class="steps" id="bn-work"></ol>
          <div class="card"><b>Challenge</b><p id="bn-q"></p>
            <div class="row"><input id="bn-a" class="mono" aria-label="Your answer"><button class="pri" id="bn-chk">Check</button><button id="bn-new">New challenge</button>${TT.levelSel('bn')}</div>
            <p id="bn-r" aria-live="polite"></p></div>
        </div>
      </div>
      <div id="bn-add" class="split">
        <div>
          <p>Click the bits of each 8-bit number.</p>
          <div class="scroll"><table class="bn-sum" id="bn-sum"></table></div>
          <p id="bn-addr" class="big"></p>
        </div>
        <div><b>Rules for adding binary</b>
          <ul class="facts"><li>0 + 0 = 0</li><li>0 + 1 = 1</li><li>1 + 1 = 10: write 0, carry 1</li><li>1 + 1 + 1 = 11: write 1, carry 1</li></ul>
          <p id="bn-addn"></p>
          <div class="row"><button id="bn-ovf">Show an overflow</button><button id="bn-rnd">Random numbers</button></div>
        </div>
      </div>
      <div id="bn-text">
        <div class="row"><label for="bn-tx">Type some text</label><input id="bn-tx" value="Hi!"></div>
        <div class="scroll"><table id="bn-tt"></table></div>
        <p class="note" id="bn-tn"></p>
      </div>
      <div id="bn-size" class="split">
        <div>
          <b>Bitmap image</b>
          <div class="row"><label>Width <input type="number" id="bn-w" min="1" value="${s.w}" style="width:7em"></label><label>Height <input type="number" id="bn-h" min="1" value="${s.h}" style="width:7em"></label>
            <label>Colour depth <select id="bn-d">${[1, 2, 4, 8, 16, 24, 32].map(d => `<option ${d === s.d ? 'selected' : ''}>${d}</option>`).join('')}</select> bits</label></div>
          <ol class="steps" id="bn-img"></ol>
          <b>Sound file</b>
          <div class="row"><label>Sample rate <input type="number" id="bn-rate" min="1" value="${s.rate}" style="width:7em"> Hz</label><label>Bit depth <input type="number" id="bn-sd" min="1" value="${s.sd}" style="width:5em"></label>
            <label>Length <input type="number" id="bn-sec" min="0" value="${s.sec}" style="width:5em"> s</label><label>Channels <select id="bn-ch"><option value="1">1 mono</option><option value="2" selected>2 stereo</option></select></label></div>
          <ol class="steps" id="bn-snd"></ol>
        </div>
        <div><b>Units of storage</b>
          <table><tr><th>Unit</th><th>Size</th></tr>
          <tr><td>bit</td><td>one 0 or 1</td></tr><tr><td>nibble</td><td>4 bits (one hex digit)</td></tr><tr><td>byte</td><td>8 bits</td></tr>
          <tr><td>kilobyte KB</td><td>1000 bytes</td></tr><tr><td>kibibyte KiB</td><td>1024 bytes (2<sup>10</sup>)</td></tr>
          <tr><td>megabyte MB / mebibyte MiB</td><td>1000 KB / 1024 KiB</td></tr><tr><td>gigabyte GB / gibibyte GiB</td><td>1000 MB / 1024 MiB</td></tr><tr><td>terabyte TB / tebibyte TiB</td><td>1000 GB / 1024 GiB</td></tr></table>
          <p class="note">KB, MB, GB use powers of 1000. KiB, MiB, GiB use powers of 1024. Use the one the question asks for, and say which one you used.</p>
        </div>
      </div>`;
      const $ = id => el.querySelector('#' + id);
      const tabs = () => { ['conv', 'add', 'text', 'size'].forEach(k => { $('bn-' + k).hidden = s.tab !== k; }); el.querySelectorAll('.seg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === s.tab)); };
      el.querySelectorAll('.seg button').forEach(b => b.onclick = () => { s.tab = b.dataset.t; tabs(); });

      // ---- Convert ----
      const conv = (fromInput) => {
        const base = +$('bn-base').value, n = s.n, bits = n > 255 ? 16 : 8, bin = TT.toBin(n, bits), hex = TT.toHex(n);
        if (!fromInput) $('bn-in').value = base === 2 ? bin : base === 16 ? hex : n;
        $('bn-bits').innerHTML = [...bin].map((d, i) => `<div class="${d === '1' ? 'on' : ''}"><small>${2 ** (bits - 1 - i)}</small><button data-i="${bits - 1 - i}" aria-label="bit worth ${2 ** (bits - 1 - i)}">${d}</button></div>`).join('');
        const hx = hex.padStart(bits / 4, '0');
        $('bn-hexc').innerHTML = [...hx].map((d, i) => `<div><small>${16 ** (hx.length - 1 - i)}s</small><b>${d}</b><small class="mono">${TT.toBin(parseInt(d, 16), 4)}</small></div>`).join('');
        $('bn-res').innerHTML = `<li>Denary: <b class="mono">${n}</b></li><li>Binary: <b class="mono">${bin.replace(/(\d{4})(?=\d)/g, '$1 ')}</b></li><li>Hex: <b class="mono">${hex}</b></li>`;
        const on = [...bin].map((d, i) => d === '1' ? 2 ** (bits - 1 - i) : 0).filter(Boolean);
        let w = '';
        if (base === 10) w = `<li>Divide by 2 again and again; write down each remainder.${'<code>' + TT.divSteps(n).map(x => `${x.n} ÷ 2 = ${x.q} r ${x.r}`).join('<br>') + '</code>'}</li><li>Read the remainders from the bottom up: <code>${n.toString(2)}</code></li><li>For hex, split the binary into groups of 4 from the right and change each group to one hex digit (10–15 are A–F): <code>${bin.match(/.{4}/g).map(g => `${g} → ${TT.toHex(parseInt(g, 2))}`).join('<br>')}</code></li>`;
        else if (base === 2) w = `<li>Write the place values over the bits: 128, 64, 32, 16, 8, 4, 2, 1 …</li><li>Add the place values where there is a 1: <code>${on.join(' + ') || '0'} = ${n}</code></li><li>For hex, group the bits in 4s from the right: <code>${bin.match(/.{4}/g).join(' ')} → ${hx}</code></li>`;
        else w = `<li>Each hex digit is worth 16 times the one on its right. A=10, B=11, C=12, D=13, E=14, F=15.</li><li><code>${[...hex].map((d, i) => `${d}×${16 ** (hex.length - 1 - i)}`).join(' + ')} = ${n}</code></li><li>For binary, change each hex digit into 4 bits: <code>${[...hex].map(d => `${d} → ${TT.toBin(parseInt(d, 16), 4)}`).join('<br>')}</code></li>`;
        $('bn-work').innerHTML = w;
      };
      $('bn-in').oninput = () => { const v = TT.parseBase($('bn-in').value, +$('bn-base').value); if (v === null || v > 65535) { $('bn-res').innerHTML = `<li class="bad">That is not a ${{ 2: 'binary', 10: 'denary', 16: 'hex' }[$('bn-base').value]} number from 0 to 65535.</li>`; return; } s.n = v; conv(true); };
      $('bn-base').onchange = () => conv(false);
      $('bn-bits').onclick = e => { const b = e.target.closest('button'); if (!b) return; s.n ^= 2 ** b.dataset.i; conv(false); };
      let ch;
      const newQ = () => { ch = TT.binQ(TT.level('bn')); $('bn-q').textContent = ch.text; $('bn-a').value = ''; $('bn-r').textContent = ''; };
      $('bn-new').onclick = newQ;
      $('bn-chk').onclick = () => {
        const ok = TT.binCheck(ch, $('bn-a').value);
        $('bn-r').textContent = ok ? 'Correct, well done!' + (ch.why ? ' ' + ch.why : '') : `Not yet. The answer is ${ch.ans}. ` + (ch.why || 'Type it into the converter above to see the working.');
        $('bn-r').className = ok ? 'ok' : 'bad';
      };

      // ---- Add ----
      const add = () => {
        const r = TT.binAdd(s.a, s.b, 8), A = parseInt(s.a, 2), B = parseInt(s.b, 2);
        const bitRow = k => [...s[k]].map((d, i) => `<td><button data-k="${k}" data-i="${i}" aria-label="bit ${i + 1} of the ${k === 'a' ? 'first' : 'second'} number">${d}</button></td>`).join('');
        $('bn-sum').innerHTML = `<tr class="c"><td>carry</td><td>${r.carryOut || ''}</td>${r.carries.map((c, i) => `<td>${c ? 1 : ''}</td>`).join('')}</tr>
          <tr><td></td><td></td>${bitRow('a')}<td>= ${A}</td></tr><tr><td>+</td><td></td>${bitRow('b')}<td>= ${B}</td></tr>
          <tr class="t"><td></td><td class="${r.overflow ? 'bad' : ''}">${r.overflow ? 1 : ''}</td>${[...r.sum].map(d => `<td>${d}</td>`).join('')}<td>= ${r.kept}</td></tr>`;
        $('bn-addr').innerHTML = r.overflow ? `<span class="bad">Overflow!</span>` : `<span class="ok">${A} + ${B} = ${r.total}</span>`;
        $('bn-addn').textContent = r.overflow
          ? `${A} + ${B} = ${r.total}, but 8 bits can only hold 0 to 255. The final carry needs a 9th bit, which does not exist, so it is lost. The register keeps ${r.sum} = ${r.kept}, which is wrong. This is an overflow error.`
          : `Work from the right. In each column add the two bits and any carry. The answer ${r.sum} = ${r.total} fits in 8 bits (0 to 255), so there is no overflow.`;
      };
      $('bn-sum').onclick = e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k, i = +b.dataset.i; s[k] = s[k].slice(0, i) + (s[k][i] === '1' ? '0' : '1') + s[k].slice(i + 1); add(); };
      $('bn-ovf').onclick = () => { s.a = '11001000'; s.b = '01100100'; add(); };
      $('bn-rnd').onclick = () => { s.a = TT.toBin(TT.rint(0, 160), 8); s.b = TT.toBin(TT.rint(0, 120), 8); add(); };

      // ---- Text ----
      const text = () => {
        const rows = TT.charCodes($('bn-tx').value.slice(0, 40));
        $('bn-tt').innerHTML = `<tr><th>Character</th><th>Code (denary)</th><th>Hex</th><th>Binary</th><th>Stored in UTF-8 as</th></tr>` + rows.map(r => `<tr><td class="mono">${r.ch === ' ' ? '(space)' : TT.esc(r.ch)}</td><td>${r.cp}</td><td>${TT.toHex(r.cp)}</td><td class="mono">${r.bin}</td><td class="mono">${r.utf8.join(' ')} <small>(${r.utf8.length} byte${r.utf8.length > 1 ? 's' : ''})</small></td></tr>`).join('');
        const bytes = rows.reduce((a, r) => a + r.utf8.length, 0), allA = rows.every(r => r.ascii);
        $('bn-tn').textContent = `Each character is stored as a number (its character code). ASCII uses 7 bits (codes 0–127), usually stored in one byte: 'A' = 65, 'a' = 97, '0' = 48. Unicode gives codes to every character in every language and emoji; in UTF-8 those take 2 to 4 bytes. ${allA ? `This text is all ASCII: ${rows.length} characters × 8 bits = ${rows.length * 8} bits.` : `This text needs ${bytes} bytes in UTF-8.`}`;
      };
      $('bn-tx').oninput = text;

      // ---- Sizes ----
      const fmt = b => { const u = TT.units(b); const pick = a => a.filter(([, v]) => v >= 1).pop() || a[0]; const d = pick(u.dec), k = pick(u.bin); return `${nice(d[1])} ${d[0]} (or ${nice(k[1])} ${k[0]})`; };
      const size = () => {
        const w = +$('bn-w').value, h = +$('bn-h').value, d = +$('bn-d').value, bits = TT.imageBits(w, h, d);
        $('bn-img').innerHTML = `<li>Pixels = width × height = ${w} × ${h} = ${w * h}</li><li>Bits = pixels × colour depth = ${w * h} × ${d} = ${bits} bits. A colour depth of ${d} bits gives 2<sup>${d}</sup> = ${2 ** d} possible colours.</li><li>Bytes = bits ÷ 8 = ${nice(bits / 8)} bytes ≈ ${fmt(bits / 8)}</li>`;
        const r = +$('bn-rate').value, sd = +$('bn-sd').value, sec = +$('bn-sec').value, c = +$('bn-ch').value, sb = TT.soundBits(r, sd, sec, c);
        $('bn-snd').innerHTML = `<li>Bits = sample rate × bit depth × seconds × channels = ${r} × ${sd} × ${sec} × ${c} = ${sb} bits</li><li>Bytes = ${sb} ÷ 8 = ${nice(sb / 8)} bytes ≈ ${fmt(sb / 8)}</li><li>A higher sample rate or bit depth sounds closer to the real sound, but makes the file bigger.</li>`;
      };
      ['bn-w', 'bn-h', 'bn-d', 'bn-rate', 'bn-sd', 'bn-sec', 'bn-ch'].forEach(id => $(id).oninput = size);

      tabs(); conv(false); add(); text(); size(); newQ();
    }
  };
  // Printable worksheet questions (worksheet.js): the challenge above as plain text.
  TT.qmakers.binary = { make: lv => { const key = (a, w) => String(typeof a === 'number' && !Number.isInteger(a) ? +a.toPrecision(6) : a) + (w && w.length <= 200 ? ' — ' + w : ''); const Q = TT.binQ(lv); return { q: Q.text, a: key(Q.ans, Q.why) }; } };
})(globalThis.TT = globalThis.TT || {});
