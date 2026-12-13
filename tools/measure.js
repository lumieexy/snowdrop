(TT => {
  // Every value is in the base unit: mm, g, ml or °C. Each scale: range, labelled (major) step, and small (minor) step.
  const K = {
    ruler: { name: 'Ruler', base: 'mm', big: 'cm', f: 10, sc: [{ min: 0, max: 150, major: 10, minor: 1 }] },
    scale: { name: 'Weighing scale', base: 'g', big: 'kg', f: 1000, sc: [{ min: 0, max: 1000, major: 100, minor: 20 }, { min: 0, max: 1000, major: 200, minor: 50 }, { min: 0, max: 2000, major: 500, minor: 100 }, { min: 0, max: 5000, major: 1000, minor: 200 }, { min: 0, max: 5000, major: 1000, minor: 250 }] },
    cyl: { name: 'Measuring cylinder', base: 'ml', big: 'ℓ', f: 1000, sc: [{ min: 0, max: 100, major: 10, minor: 2 }, { min: 0, max: 250, major: 50, minor: 10 }, { min: 0, max: 500, major: 100, minor: 20 }, { min: 0, max: 1000, major: 200, minor: 50 }, { min: 0, max: 2000, major: 500, minor: 100 }] },
    thermo: { name: 'Thermometer', base: '°C', big: null, f: 1, sc: [{ min: -10, max: 50, major: 10, minor: 1 }, { min: 0, max: 100, major: 10, minor: 2 }, { min: -20, max: 40, major: 10, minor: 5 }, { min: 30, max: 45, major: 1, minor: 0.5 }] }
  };
  const r2 = x => Math.round(x * 100) / 100;
  TT.ms = {
    kinds: K,
    // A random value that sits exactly on a small mark, never at the very ends.
    gen(kind, sc) {
      const n = Math.round((sc.max - sc.min) / sc.minor);
      return r2(sc.min + TT.rint(1, n - 1) * sc.minor);
    },
    // How much one small mark is worth, and how many spaces lie between labels.
    interval: sc => ({ spaces: Math.round(sc.major / sc.minor), each: sc.minor }),
    // 1250 g → "1 kg 250 g"; 47 mm → "4 cm 7 mm"; 21.5 °C → "21.5 °C".
    words(kind, v) {
      const k = K[kind];
      if (!k.big || v < k.f) return `${v} ${k.base}`;
      const w = Math.floor(v / k.f), rem = r2(v - w * k.f);
      return `${w} ${k.big}${rem ? ' ' + rem + ' ' + k.base : ''}`;
    },
    // Answer in the base unit or the big unit → base unit (rounded to avoid 0.1 errors).
    toBase: (kind, x, unit) => r2(unit === K[kind].big ? x * K[kind].f : x)
  };

  TT.tools.measure = {
    name: 'Reading scales', subject: 'Maths', level: 'P1–P5', blurb: 'Read a ruler, weighing scale, measuring cylinder and thermometer, with different scale intervals.',
    mount(el) {
      let kind = 'scale', si = 0, v = 1250, hide = false, start = 0;
      const sc = () => K[kind].sc[si];
      el.innerHTML = `
      <style>
        .ms-svg{width:100%;max-width:520px;display:block;margin:auto;background:var(--soft);border:2px solid var(--line);border-radius:16px}
        .ms-svg text{font:700 15px Nunito,sans-serif;fill:#14161f;text-anchor:middle;dominant-baseline:central}
      </style>
      <div class="seg" id="ms-k">${Object.entries(K).map(([k, o]) => `<button data-k="${k}">${o.name}</button>`).join('')}</div>
      <div class="split" style="margin-top:12px">
        <div>
          <svg id="ms-s" class="ms-svg" viewBox="0 0 400 400" role="img" aria-label="Measuring scale"></svg>
          <label for="ms-v">Move the reading</label><input type="range" id="ms-v">
          <label for="ms-sc">Scale</label><select id="ms-sc"></select>
        </div>
        <div class="panel">
          <div class="big" id="ms-d" aria-live="polite"></div>
          <ul class="facts" id="ms-f"></ul>
          <div class="card">
            <b>Challenge</b>
            <p id="ms-q">Press New reading, read the scale, then Check.</p>
            <div class="row"><label for="ms-a" style="margin:0">Reading</label><input id="ms-a" inputmode="decimal" style="width:120px;flex:0 1 120px"><select id="ms-u" aria-label="Unit" style="width:90px"></select><button id="ms-chk">Check</button></div>
            <div class="row"><button class="pri" id="ms-new">New reading</button></div>
            <p id="ms-r" aria-live="polite"></p>
          </div>
        </div>
      </div>`;
      const $ = id => el.querySelector('#' + id), svg = $('ms-s');
      const ticks = (s, fn) => { let h = ''; const n = Math.round((s.max - s.min) / s.minor); for (let i = 0; i <= n; i++) { const x = r2(s.min + i * s.minor), maj = Math.abs(x / s.major - Math.round(x / s.major)) < 1e-9, half = !maj && Math.abs((x / s.major) * 2 - Math.round(x / s.major * 2)) < 1e-9 && s.major / s.minor >= 4; h += fn(x, maj, half); } return h; };
      const lab = x => String(sc().max > 1000 && kind !== 'ruler' ? x / 1000 : x);
      const draw = () => {
        const s = sc(), k = K[kind]; let h = '';
        if (kind === 'ruler') {
          const X = mm => 20 + mm * 2.4;
          h += `<rect x="${X(start)}" y="120" width="${v * 2.4}" height="40" rx="6" fill="#ffcc29" stroke="#14161f" stroke-width="2"/><path d="M${X(start + v)} 120l22 20-22 20z" fill="#e9b98a" stroke="#14161f" stroke-width="2"/>`;
          h += `<rect x="8" y="190" width="384" height="80" fill="#fffdf5" stroke="#14161f" stroke-width="2"/>`;
          h += ticks(s, (x, maj, half) => `<line x1="${X(x)}" y1="190" x2="${X(x)}" y2="${190 + (maj ? 26 : half ? 18 : 10)}" stroke="#14161f" stroke-width="${maj ? 2 : 1}"/>${maj ? `<text x="${X(x)}" y="232">${x / 10}</text>` : ''}`);
          h += `<text x="370" y="256">cm</text><line x1="${X(start)}" y1="160" x2="${X(start)}" y2="190" stroke="#e4002b" stroke-dasharray="3 3"/><line x1="${X(start + v)}" y1="160" x2="${X(start + v)}" y2="190" stroke="#e4002b" stroke-dasharray="3 3"/>`;
        } else if (kind === 'scale') {
          const A = x => (-165 + x / s.max * 330) * Math.PI / 180, P = (x, r) => `${200 + r * Math.sin(A(x))} ${215 - r * Math.cos(A(x))}`;
          h += `<rect x="60" y="20" width="280" height="30" rx="6" fill="#8a8f9c" stroke="#14161f" stroke-width="2"/><rect x="190" y="50" width="20" height="20" fill="#8a8f9c"/><circle cx="200" cy="215" r="160" fill="#14161f"/><circle cx="200" cy="215" r="150" fill="#fffdf5"/>`;
          h += ticks(s, (x, maj, half) => `<path d="M${P(x, 149)} L${P(x, maj ? 118 : half ? 128 : 136)}" fill="none" stroke="#14161f" stroke-width="${maj ? 4 : 2}"/>${maj ? `<text x="${P(x, 100).split(' ')[0]}" y="${P(x, 100).split(' ')[1]}" style="font-size:${s.max > 1000 ? 16 : 13}px">${lab(x)}</text>` : ''}`);
          h += `<text x="200" y="290" style="font-size:18px">${s.max > 1000 ? 'kg' : 'g'}</text><path d="M${P(v, 140)}L${200 + 6 * Math.cos(A(v))} ${215 + 6 * Math.sin(A(v))}L${200 - 6 * Math.cos(A(v))} ${215 - 6 * Math.sin(A(v))}Z" fill="#e4002b"/><circle cx="200" cy="215" r="9" fill="#14161f"/>`;
        } else {
          const lo = s.min, hi = s.max, Y = x => 360 - (x - lo) / (hi - lo) * 310;
          if (kind === 'cyl') {
            h += `<rect x="140" y="${Y(v)}" width="120" height="${360 - Y(v)}" fill="#7dc4ff" opacity=".8"/><path d="M140 ${Y(v)} q60 8 120 0" fill="#5aa9e6"/><path d="M140 30v340h120V30M130 30h20M250 30h20" fill="none" stroke="#14161f" stroke-width="3"/>`;
            h += ticks(s, (x, maj, half) => `<line x1="260" y1="${Y(x)}" x2="${260 - (maj ? 34 : half ? 24 : 14)}" y2="${Y(x)}" stroke="#14161f" stroke-width="${maj ? 2 : 1}"/>${maj ? `<text x="${296}" y="${Y(x)}">${lab(x)}</text>` : ''}`);
            h += `<text x="330" y="20">${hi > 1000 ? 'ℓ' : 'ml'}</text>`;
          } else {
            h += `<rect x="186" y="30" width="28" height="330" rx="14" fill="#fff" stroke="#14161f" stroke-width="3"/><circle cx="200" cy="370" r="24" fill="#e4002b" stroke="#14161f" stroke-width="3"/><rect x="194" y="${Y(v)}" width="12" height="${372 - Y(v)}" fill="#e4002b"/>`;
            h += ticks(s, (x, maj, half) => `<line x1="214" y1="${Y(x)}" x2="${214 + (maj ? 26 : half ? 18 : 10)}" y2="${Y(x)}" stroke="#14161f" stroke-width="${maj ? 2 : 1}"/>${maj ? `<text x="${262}" y="${Y(x)}">${x}</text>` : ''}`);
            h += `<text x="300" y="20">°C</text>`;
          }
        }
        svg.innerHTML = h;
        const it = TT.ms.interval(s), unit = kind === 'scale' && s.max > 1000 ? 'kg' : kind === 'cyl' && s.max > 1000 ? 'ℓ' : kind === 'ruler' ? 'cm' : k.base;
        const lb = kind === 'ruler' ? '1 cm' : unit !== k.base ? `${s.major / k.f} ${unit}` : `${s.major} ${k.base}`;
        $('ms-d').textContent = hide ? '? ' + k.base : TT.ms.words(kind, v) + (k.big && v >= k.f ? ` = ${v} ${k.base}` : kind === 'ruler' ? ` = ${v / 10} cm` : '');
        $('ms-f').innerHTML = [
          `The labels go up by ${lb}. Between two labels there are ${it.spaces} spaces.`,
          `So each small mark is worth ${kind === 'ruler' ? '10 mm' : s.major + ' ' + k.base} ÷ ${it.spaces} = ${it.each} ${kind === 'ruler' ? 'mm' : k.base}.`,
          kind === 'ruler' ? (start ? `The object does not start at 0! Subtract: ${(start + v) / 10} cm − ${start / 10} cm.` : 'Line the end of the object up with 0, then read the other end.')
            : kind === 'cyl' ? 'Read from the bottom of the curved surface (the meniscus), with your eye level with it.'
            : kind === 'thermo' ? (s.min < 0 ? 'Below 0 °C the numbers count down: −5 °C is colder than 0 °C.' : 'Read where the top of the red liquid is.')
            : `Find the last label before the needle, then count the small marks after it. 1 kg = 1000 g.`,
          k.big ? `1 ${k.big} = ${k.f} ${k.base}.` : ''
        ].filter(Boolean).map(s => `<li>${s}</li>`).join('');
        el.querySelectorAll('#ms-k button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === kind));
        const rg = $('ms-v'); rg.min = kind === 'ruler' ? 1 : s.min; rg.max = kind === 'ruler' ? 150 - start : s.max; rg.step = s.minor; rg.value = v; rg.disabled = hide;
      };
      const setKind = (k, i = 0) => {
        kind = k; si = i; start = 0; hide = false;
        $('ms-sc').innerHTML = K[k].sc.map((s, j) => `<option value="${j}"${j === i ? ' selected' : ''}>${s.min} to ${s.max} ${K[k].base}, small marks every ${s.minor}</option>`).join('');
        $('ms-u').innerHTML = [K[k].base, K[k].big].filter(Boolean).map(u => `<option>${u}</option>`).join('');
        if (k === 'ruler') $('ms-u').innerHTML = '<option>mm</option><option>cm</option>';
        v = TT.ms.gen(k, sc()); $('ms-r').textContent = ''; draw();
      };
      el.querySelectorAll('#ms-k button').forEach(b => b.onclick = () => setKind(b.dataset.k));
      $('ms-sc').onchange = e => setKind(kind, +e.target.value);
      $('ms-v').oninput = e => { v = r2(+e.target.value); draw(); };
      $('ms-new').onclick = () => {
        si = TT.rint(0, K[kind].sc.length - 1); $('ms-sc').value = si;
        start = kind === 'ruler' && Math.random() < .4 ? TT.rint(1, 4) * 10 : 0;
        v = kind === 'ruler' ? TT.rint(10, 140 - start) : TT.ms.gen(kind, sc());
        hide = true; $('ms-a').value = ''; $('ms-r').textContent = '';
        $('ms-q').textContent = kind === 'ruler' ? 'How long is the pencil?' : kind === 'scale' ? 'What is the mass on the scale?' : kind === 'cyl' ? 'How much water is in the cylinder?' : 'What temperature does the thermometer show?';
        draw();
      };
      $('ms-chk').onclick = () => {
        if (!hide) return;
        const x = parseFloat($('ms-a').value.replace(/[−–]/g, '-')), u = $('ms-u').value;
        if (!Number.isFinite(x)) { $('ms-r').textContent = 'Type a number.'; $('ms-r').className = 'bad'; return; }
        const got = kind === 'ruler' && u === 'cm' ? r2(x * 10) : TT.ms.toBase(kind, x, u), ok = got === v;
        $('ms-r').textContent = ok ? `Correct! It reads ${TT.ms.words(kind, v)}.` : `Not yet. It reads ${TT.ms.words(kind, v)}. Work out what each small mark is worth first.`;
        $('ms-r').className = ok ? 'ok' : 'bad';
        hide = false; draw();
      };
      setKind('scale', 2); v = 1300; draw();
    }
  };
})(globalThis.TT = globalThis.TT || {});
