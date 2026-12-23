(TT => {
  // ---- Pure logic ----
  // Poles as point "charges": q = +1 for N, −1 for S. Field points away from N, towards S.
  TT.magField = (poles, x, y) => {
    let bx = 0, by = 0;
    for (const p of poles) { const dx = x - p.x, dy = y - p.y, r2 = dx * dx + dy * dy + 1e-6, r3 = r2 * Math.sqrt(r2); bx += p.q * dx / r3; by += p.q * dy / r3; }
    return [bx, by];
  };
  // Follow the field from (x, y) in small steps; stops near an S pole or outside the box.
  TT.fieldLine = (poles, x, y, box, step = 3, max = 700) => {
    const pts = [[x, y]];
    for (let i = 0; i < max; i++) {
      const [bx, by] = TT.magField(poles, x, y), m = Math.hypot(bx, by); if (!m) break;
      x += bx / m * step; y += by / m * step; pts.push([x, y]);
      if (x < box[0] || y < box[1] || x > box[2] || y > box[3] || poles.some(p => p.q < 0 && Math.hypot(x - p.x, y - p.y) < step * 2)) break;
    }
    return pts;
  };
  TT.cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  // Force on a current-carrying wire: F = BIL, direction I×B (x right, y up, z out of the page).
  TT.wireForce = (B, I, L) => B * I * L;
  TT.wireForceDir = (current, field) => TT.cross(current, field);
  // Paperclips picked up: a relative model, strength ∝ turns × current × core factor.
  TT.CORES = { air: 1, iron: 12, steel: 8 };
  TT.clips = (turns, current, core, on = true) => Math.min(40, Math.floor((on ? turns * current : core === 'steel' ? 40 : 0) * TT.CORES[core] / 40));

  // Which way is the force on the wire? Field left → right (or right → left if flip), current into (or out of) the page.
  TT.mgDir = (into, flip) => TT.wireForceDir([0, 0, into ? -1 : 1], [flip ? -1 : 1, 0, 0])[1] > 0 ? 'Up' : 'Down';
  const s3 = x => String(+(+x).toPrecision(3));
  // Challenge at level 1 Easy, 2 Medium, 3 Hard: {q, a, o (options), why, wire?: {into, flip} drawn with the arrow hidden}.
  TT.mgQ = lv => {
    if (lv === 1) {
      const k = TT.rint(0, 2);
      if (k === 0) { const [p1, p2] = TT.pick([['N', 'N'], ['S', 'S'], ['N', 'S'], ['S', 'N']]), a = p1 === p2 ? 'They repel' : 'They attract';
        return { q: `The ${p1} pole of one magnet is brought near the ${p2} pole of another. What happens?`, a, o: ['They attract', 'They repel'], why: 'Like poles repel, unlike poles attract.' }; }
      if (k === 1) { const [m, yes] = TT.pick([['an iron nail', 1], ['a steel paper clip', 1], ['a nickel coin', 1], ['a copper wire', 0], ['an aluminium can', 0], ['a wooden ruler', 0], ['a plastic spoon', 0], ['a gold ring', 0]]);
        return { q: `Is ${m} attracted to a magnet?`, a: yes ? 'Yes' : 'No', o: ['Yes', 'No'], why: 'Only iron, steel, nickel and cobalt (and their alloys) are magnetic. Other metals such as copper, aluminium and gold are not.' }; }
      return { q: 'Which way do magnetic field lines point outside a bar magnet?', a: 'From N to S', o: ['From N to S', 'From S to N'], why: 'Field lines leave the north pole and go into the south pole.' };
    }
    if (lv === 3) {
      const k = TT.rint(0, 3);
      if (k === 0) {
        const into = TT.rint(0, 1) === 1, flip = TT.rint(0, 1) === 1, [txt, ri, rf, dbl] = TT.pick([['the current is reversed', 1, 0, 0], ['the magnet poles are swapped', 0, 1, 0], ['the current is reversed and the magnet poles are swapped', 1, 1, 0], ['the current is doubled and reversed', 1, 0, 1]]);
        const a = TT.mgDir(ri ? !into : into, rf ? !flip : flip);
        return { q: `The force arrow is hidden. Find the force on the wire shown, then predict: which way would it be if ${txt}?`, a, o: ['Up', 'Down'], wire: { into, flip },
          why: `Reversing the current or the field reverses the force; reversing both leaves it unchanged.${dbl ? ' Doubling the current doubles the size of the force but not its direction.' : ''}` };
      }
      if (k === 1) {
        const B = TT.pick([0.04, 0.15, 0.25, 0.6]), I = TT.pick([1.5, 2.5, 4, 6]), Lc = TT.pick([5, 8, 12, 15]), F = B * I * Lc / 100;
        return { q: `A wire ${Lc} cm long carries a current of ${I} A at right angles to a magnetic field of ${B} T. What is the force on it?`, a: s3(F) + ' N', o: [F, B * I * Lc, F * 10, B * I].map(v => s3(v) + ' N'),
          why: `F = BIL = ${B} × ${I} × ${Lc / 100} m = ${s3(F)} N. Convert cm to m first.` };
      }
      if (k === 2) {
        const B = TT.pick([0.2, 0.4, 0.5, 0.8]), Lc = TT.pick([10, 20, 25, 40]), I = TT.pick([1.5, 2, 3, 5]), F = +(B * I * Lc / 100).toFixed(4);
        return { q: `A wire with ${Lc} cm inside a ${B} T field (at right angles) feels a force of ${s3(F)} N. What current flows in it?`, a: s3(I) + ' A', o: [I, I * 100, F * B * Lc / 100, I / 2].map(v => s3(v) + ' A'),
          why: `I = F ÷ (BL) = ${s3(F)} ÷ (${B} × ${Lc / 100}) = ${s3(I)} A.` };
      }
      return TT.pick([
        { q: 'A current-carrying wire lies along the magnetic field lines (parallel to them). What force acts on it?', a: 'No force', o: ['No force', 'The largest possible force', 'A force along the wire', 'A force that reverses every second'], why: 'F = BIL only for the part of the current at right angles to the field. Parallel to the field the force is zero.' },
        { q: 'Which change would NOT make a simple d.c. motor turn faster?', a: 'Reversing the current', o: ['Reversing the current', 'Increasing the current', 'Using more turns on the coil', 'Using a stronger magnet'], why: 'Reversing the current only reverses the direction of rotation.' },
        { q: 'Why is the core of an electromagnet in a relay made of soft iron rather than steel?', a: 'Soft iron loses its magnetism when the current stops', o: ['Soft iron loses its magnetism when the current stops', 'Soft iron is a permanent magnet', 'Steel does not conduct electricity', 'Soft iron is lighter than steel'], why: 'Soft iron is magnetised and demagnetised easily, so the relay switches off when the current is switched off. Steel would stay magnetised.' },
        { q: 'What does the split-ring commutator in a d.c. motor do?', a: 'Reverses the current in the coil every half turn', o: ['Reverses the current in the coil every half turn', 'Reverses the magnetic field every half turn', 'Increases the current in the coil', 'Stops the coil at the vertical position'], why: 'Reversing the current every half turn keeps the forces turning the coil the same way.' },
      ]);
    }
    const into = TT.rint(0, 1) === 1, flip = TT.rint(0, 1) === 1;
    return { q: 'The force arrow is hidden. Use your left hand: which way is the force on the wire?', a: TT.mgDir(into, flip), o: ['Up', 'Down'], wire: { into, flip }, why: '' };
  };
  TT.mgQ.check = (q, choice) => String(choice) === q.a;

  TT.tools.magnets = {
    name: 'Magnetism lab', subject: 'Physics', level: 'P4–Sec 4',
    blurb: 'See field lines between bar magnets, sort magnetic materials, build an electromagnet, and find the force on a wire with Fleming\'s left-hand rule.',
    mount(el) {
      const still = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      el.innerHTML = `<style>
        .mg-svg{width:100%;display:block;border:2px solid var(--line);border-radius:16px;background:var(--soft);color:var(--ink)}
        .mg-svg .fl{stroke:currentColor;stroke-width:1.5;fill:none;opacity:.55}.mg-svg .t{font:700 14px Nunito,sans-serif;fill:#fff;text-anchor:middle;dominant-baseline:central}
        .mg-svg .k{font:700 13px Nunito,sans-serif;fill:currentColor;text-anchor:middle}.mg-svg .ar{stroke-width:5;fill:none;stroke-linecap:round}
        .mg-item{font:600 clamp(22px,3vw,30px) Fredoka,sans-serif;margin:12px 0}
      </style>
      <div class="seg" role="group" aria-label="Topic">${[['field', 'Bar magnets'], ['sort', 'Magnetic or not?'], ['electro', 'Electromagnet'], ['wire', 'Force on a wire'], ['motor', 'Motor']].map(([k, t]) => `<button data-k="${k}">${t}</button>`).join('')}</div><div id="mg-body"></div>`;
      const $ = id => el.querySelector('#' + id), body = $('mg-body');
      let run = 0;
      const sl = (s, k, l, mn, mx, st, u) => `<label for="mg-${k}">${l} = <b id="mg-${k}v">${s[k]}</b> ${u}</label><input type="range" id="mg-${k}" min="${mn}" max="${mx}" step="${st}" value="${s[k]}">`;
      const bind = (s, keys, after) => keys.forEach(k => $('mg-' + k).oninput = e => { s[k] = +e.target.value; $('mg-' + k + 'v').textContent = s[k]; after(); });
      const arrow = (x1, y1, x2, y2, c) => { const a = Math.atan2(y2 - y1, x2 - x1); return `<path d="M${x1} ${y1}L${x2} ${y2}M${x2 - 12 * Math.cos(a - .5)} ${y2 - 12 * Math.sin(a - .5)}L${x2} ${y2}L${x2 - 12 * Math.cos(a + .5)} ${y2 - 12 * Math.sin(a + .5)}" class="ar" style="stroke:${c}"/>`; };
      const bar = (x, y, w, h, leftN) => `<rect x="${x}" y="${y}" width="${w / 2}" height="${h}" style="fill:${leftN ? '#e4002b' : '#2f54eb'}"/><rect x="${x + w / 2}" y="${y}" width="${w / 2}" height="${h}" style="fill:${leftN ? '#2f54eb' : '#e4002b'}"/><text x="${x + w / 4}" y="${y + h / 2}" class="t">${leftN ? 'N' : 'S'}</text><text x="${x + 3 * w / 4}" y="${y + h / 2}" class="t">${leftN ? 'S' : 'N'}</text>`;

      const field = () => {
        const s = { a: true, b: true, gap: 120 };
        body.innerHTML = `<div class="split"><svg id="mg-s" class="mg-svg" viewBox="0 0 520 300" role="img" aria-label="Two bar magnets and their field lines"></svg>
          <div class="panel"><div class="row"><button id="mg-fa">Flip left magnet</button><button id="mg-fb">Flip right magnet</button></div>${sl(s, 'gap', 'Gap', 40, 200, 10, 'mm')}<ul class="facts" id="mg-w" aria-live="polite"></ul></div></div>`;
        const draw = () => {
          const w = 130, h = 34, y = 133, ax = 260 - s.gap / 2 - w, bx = 260 + s.gap / 2, ins = 10;
          const poles = [{ x: ax + ins, y: y + h / 2, q: s.a ? 1 : -1 }, { x: ax + w - ins, y: y + h / 2, q: s.a ? -1 : 1 }, { x: bx + ins, y: y + h / 2, q: s.b ? 1 : -1 }, { x: bx + w - ins, y: y + h / 2, q: s.b ? -1 : 1 }];
          let g = '';
          poles.filter(p => p.q > 0).forEach(p => { for (let k = 0; k < 14; k++) { const a = (k + .5) / 14 * 2 * Math.PI, pts = TT.fieldLine(poles, p.x + 12 * Math.cos(a), p.y + 12 * Math.sin(a), [-40, -40, 560, 340]); if (pts.length < 4) continue; g += `<path d="M${pts.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L')}" class="fl"/>`; const m = pts[Math.floor(pts.length / 2)], n = pts[Math.floor(pts.length / 2) + 1]; if (n) { const an = Math.atan2(n[1] - m[1], n[0] - m[0]); g += `<path d="M${m[0] - 7 * Math.cos(an - .5)} ${m[1] - 7 * Math.sin(an - .5)}L${m[0]} ${m[1]}L${m[0] - 7 * Math.cos(an + .5)} ${m[1] - 7 * Math.sin(an + .5)}" class="fl" style="opacity:.9;stroke-width:2"/>`; } } });
          g += bar(ax, y, w, h, s.a) + bar(bx, y, w, h, s.b);
          $('mg-s').innerHTML = g;
          const faceA = s.a ? 'S' : 'N', faceB = s.b ? 'N' : 'S', attract = faceA !== faceB;
          $('mg-w').innerHTML = [`Facing poles: ${faceA} and ${faceB}, so they <b class="${attract ? 'ok' : 'bad'}">${attract ? 'attract' : 'repel'}</b>. Like poles repel, unlike poles attract.`, 'Field lines go from N to S, never cross, and are closest together where the field is strongest (at the poles).',
            attract ? 'Between unlike poles the lines join across the gap.' : 'Between like poles the lines push away from each other, leaving a neutral point in the middle where the field is zero.'].map(x => `<li>${x}</li>`).join('');
        };
        $('mg-fa').onclick = () => { s.a = !s.a; draw(); }; $('mg-fb').onclick = () => { s.b = !s.b; draw(); };
        bind(s, ['gap'], draw); draw();
      };

      const sort = () => {
        const I = [['Iron nail', 1, 'Iron is magnetic.'], ['Steel paper clip', 1, 'Steel is mostly iron, so it is magnetic.'], ['Nickel', 1, 'Nickel is one of the magnetic metals.'], ['Cobalt', 1, 'Cobalt is one of the magnetic metals.'],
          ['Copper wire', 0, 'Copper is a metal but not magnetic.'], ['Aluminium can', 0, 'Aluminium is a metal but not magnetic.'], ['Gold ring', 0, 'Gold is not magnetic.'], ['Brass key', 0, 'Brass (copper and zinc) is not magnetic.'],
          ['Silver spoon', 0, 'Silver is not magnetic.'], ['Plastic ruler', 0, 'Plastic is not magnetic.'], ['Wooden pencil', 0, 'Wood is not magnetic.'], ['Glass marble', 0, 'Glass is not magnetic.'], ['Rubber eraser', 0, 'Rubber is not magnetic.'], ['Steel can (tin can)', 1, 'Food "tin" cans are steel coated with tin: magnetic.']];
        let order = TT.shuffle(I.map((_, i) => i)), i = 0, score = 0, done = 0;
        body.innerHTML = `<div class="panel wide"><p class="note">Only iron, steel, nickel and cobalt are magnetic. Not all metals are!</p><div class="mg-item" id="mg-it"></div>
          <div class="row"><button class="pri" data-g="1">🧲 Magnetic</button><button data-g="0">Not magnetic</button></div><p id="mg-r" aria-live="polite"></p><p id="mg-sc"></p><div class="row"><button id="mg-again">Start again</button></div></div>`;
        const show = () => { $('mg-it').textContent = i < order.length ? I[order[i]][0] : 'All sorted!'; $('mg-sc').textContent = `Score: ${score} / ${done}`; };
        el.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { if (i >= order.length) return; const it = I[order[i]], ok = +b.dataset.g === it[1]; score += ok; done++; $('mg-r').className = ok ? 'ok' : 'bad'; $('mg-r').textContent = (ok ? 'Correct! ' : 'Not quite. ') + it[2]; i++; show(); });
        $('mg-again').onclick = () => { order = TT.shuffle(order); i = score = done = 0; $('mg-r').textContent = ''; show(); };
        show();
      };

      const electro = () => {
        const s = { n: 40, I: 1.5, core: 'iron', on: true };
        body.innerHTML = `<div class="split"><svg id="mg-s" class="mg-svg" viewBox="0 0 520 300" role="img" aria-label="Electromagnet picking up paper clips"></svg>
          <div class="panel">${sl(s, 'n', 'Number of turns', 10, 100, 10, '')}${sl(s, 'I', 'Current', 0.5, 3, 0.5, 'A')}
          <div class="seg" role="group" aria-label="Core">${['air', 'iron', 'steel'].map(c => `<button data-c="${c}">${{ air: 'No core', iron: 'Soft iron', steel: 'Steel' }[c]}</button>`).join('')}</div>
          <div class="row"><button id="mg-sw" class="pri"></button></div><div class="big" id="mg-big"></div><ul class="facts" id="mg-w" aria-live="polite"></ul></div></div>`;
        const draw = () => {
          const c = TT.clips(s.n, s.I, s.core, s.on), turns = Math.round(s.n / 5);
          let g = `<rect x="110" y="70" width="300" height="40" rx="6" style="fill:${s.core === 'air' ? 'none' : s.core === 'iron' ? '#8a8f9c' : '#5c6370'};stroke:currentColor;stroke-dasharray:${s.core === 'air' ? '4 4' : '0'}"/>`;
          for (let k = 0; k < turns; k++) g += `<ellipse cx="${120 + k * 280 / turns}" cy="90" rx="5" ry="26" style="fill:none;stroke:#e8590c;stroke-width:3"/>`;
          g += `<path d="M120 116 V200 H180 M400 116 V200 H330" style="fill:none;stroke:currentColor;stroke-width:2"/><rect x="180" y="185" width="150" height="30" rx="4" style="fill:var(--bg);stroke:currentColor"/><text x="255" y="205" class="k">${s.I} A ${s.on ? '' : '(off)'}</text>`;
          for (let k = 0; k < c; k++) { const col = k % 10, row = Math.floor(k / 10); g += `<path d="M${165 + col * 20} ${116 + row * 16} v12 a4 4 0 0 0 8 0 v-10 a3 3 0 0 0 -6 0 v8" style="fill:none;stroke:var(--blue);stroke-width:2"/>`; }
          g += `<text x="260" y="270" class="k">${40 - c} clips left on the table</text>`;
          $('mg-s').innerHTML = g;
          el.querySelectorAll('[data-c]').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === s.core));
          $('mg-sw').textContent = s.on ? 'Switch off' : 'Switch on';
          $('mg-big').textContent = `${c} paper clips picked up`;
          $('mg-w').innerHTML = ['More turns or more current makes a stronger electromagnet.', 'An iron core makes it much stronger: the iron becomes magnetised and adds to the field.',
            !s.on ? (s.core === 'steel' ? 'Steel keeps its magnetism when the current stops (a permanent magnet), so some clips stay stuck.' : 'Soft iron loses its magnetism as soon as the current stops, so the clips drop. That is why scrapyard cranes use soft iron.') : 'Switch it off to compare soft iron and steel.',
            '(The clip counts are a simple model to compare strengths, not exact numbers.)'].map(x => `<li>${x}</li>`).join('');
        };
        bind(s, ['n', 'I'], draw);
        el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { s.core = b.dataset.c; draw(); });
        $('mg-sw').onclick = () => { s.on = !s.on; draw(); };
        draw();
      };

      const wire = () => {
        const s = { B: 0.5, I: 3, L: 0.1, into: true, flip: false };
        body.innerHTML = `<div class="split"><svg id="mg-s" class="mg-svg" viewBox="0 0 520 300" role="img" aria-label="Wire between magnet poles"></svg>
          <div class="panel">${sl(s, 'B', 'Field strength B', 0.1, 1, 0.1, 'T')}${sl(s, 'I', 'Current I', 0.5, 5, 0.5, 'A')}${sl(s, 'L', 'Length in field L', 0.05, 0.3, 0.05, 'm')}
          <div class="row"><button id="mg-ci">Reverse current</button><button id="mg-fm">Swap the magnet poles</button></div><div class="big" id="mg-big"></div><ul class="facts" id="mg-w" aria-live="polite"></ul>
          <div class="card"><b>Challenge</b><p id="mg-q">Press New challenge.</p><div class="row" id="mg-o"></div><div class="row"><button class="pri" id="mg-new">New challenge</button>${TT.levelSel('mg')}</div><p id="mg-r" aria-live="polite"></p></div></div></div>`;
        let ch = null;
        const dirOf = (into, flip) => TT.mgDir(into, flip).toLowerCase();
        const draw = (hide = false) => {
          const F = TT.wireForce(s.B, s.I, s.L), d = dirOf(s.into, s.flip), len = 30 + F * 40;
          let g = `<rect x="20" y="70" width="110" height="160" style="fill:${s.flip ? '#2f54eb' : '#e4002b'}"/><rect x="390" y="70" width="110" height="160" style="fill:${s.flip ? '#e4002b' : '#2f54eb'}"/><text x="75" y="150" class="t" style="font-size:40px">${s.flip ? 'S' : 'N'}</text><text x="445" y="150" class="t" style="font-size:40px">${s.flip ? 'N' : 'S'}</text>`;
          for (let k = 0; k < 4; k++) g += arrow(s.flip ? 380 : 140, 95 + k * 37, s.flip ? 140 : 380, 95 + k * 37, 'var(--line)').replace('stroke-width:5', '');
          g += `<circle cx="260" cy="150" r="22" style="fill:var(--bg);stroke:currentColor;stroke-width:3"/>` + (s.into ? '<path d="M246 136 L274 164 M274 136 L246 164" style="stroke:currentColor;stroke-width:3"/>' : '<circle cx="260" cy="150" r="5" style="fill:currentColor"/>');
          if (!hide) g += arrow(260, d === 'up' ? 124 : 176, 260, d === 'up' ? 124 - len : 176 + len, 'var(--ok)') + `<text x="300" y="${d === 'up' ? 70 : 240}" class="k" style="fill:var(--ok)">F = ${+F.toFixed(3)} N</text>`;
          $('mg-s').innerHTML = g;
          $('mg-big').textContent = hide ? 'Force: which way?' : `Force ${d}: F = BIL = ${s.B} × ${s.I} × ${s.L} = ${+F.toFixed(3)} N`;
          $('mg-w').innerHTML = [`Current ${s.into ? 'into the page (⊗, like the tail of an arrow)' : 'out of the page (⊙, like the tip of an arrow)'}; field from N to S (${s.flip ? 'right to left' : 'left to right'}).`,
            "Fleming's left-hand rule: First finger = Field, seCond finger = Current, thuMb = Motion (force). Hold them all at right angles.", 'Reverse either the current or the field and the force reverses. Reverse both and it stays the same.',
            'The force is biggest when the wire is at 90° to the field, and zero when it is parallel.'].map(x => `<li>${x}</li>`).join('');
        };
        bind(s, ['B', 'I', 'L'], draw);
        $('mg-ci').onclick = () => { s.into = !s.into; draw(); }; $('mg-fm').onclick = () => { s.flip = !s.flip; draw(); };
        $('mg-new').onclick = () => {
          ch = TT.mgQ(TT.level('mg')); if (ch.wire) { s.into = ch.wire.into; s.flip = ch.wire.flip; } draw(!!ch.wire); $('mg-q').textContent = ch.q; $('mg-r').textContent = '';
          $('mg-o').innerHTML = (ch.o.length > 2 ? TT.shuffle : x => x)([...new Set(ch.o)]).map(x => `<button data-a="${TT.esc(x)}">${TT.esc(x)}</button>`).join('');
          $('mg-o').querySelectorAll('[data-a]').forEach(b => b.onclick = () => { if (!ch) return; const ok = TT.mgQ.check(ch, b.dataset.a); $('mg-r').className = ok ? 'ok' : 'bad';
            $('mg-r').textContent = ok ? `Correct! ${ch.why}` : ch.wire ? `Not quite. First finger along the field (N → S), second finger along the current, then read your thumb. ${ch.why}` : `Not quite. ${ch.why}`; if (ok) { ch = null; draw(); } });
        };
        draw();
      };

      const motor = tok => {
        const s = { I: 2, flip: false }; let a = 0.3, play = !still;
        body.innerHTML = `<div class="split"><svg id="mg-s" class="mg-svg" viewBox="0 0 520 300" role="img" aria-label="Simple d.c. motor seen end-on"></svg>
          <div class="panel">${sl(s, 'I', 'Current', 0, 5, 0.5, 'A')}<div class="row"><button id="mg-fl">Reverse current</button><button id="mg-p" class="pri"></button>${TT.speedRow()}</div><label for="mg-scrub">Drag to any angle (°) = <b id="mg-scrubv">${Math.round(((a * 180 / Math.PI) % 360 + 360) % 360)}</b></label><input type="range" id="mg-scrub" min="0" max="360" step="1" value="${Math.round(((a * 180 / Math.PI) % 360 + 360) % 360)}"><ul class="facts" id="mg-w"></ul></div></div>`;
        const draw = () => {
          const r = 90, c = Math.cos(a), sn = Math.sin(a), x1 = 260 - r * c, y1 = 150 + r * sn, x2 = 260 + r * c, y2 = 150 - r * sn, sgn = s.flip ? -1 : 1;
          // Side 1 (current into page when sgn = 1) is pushed down, side 2 up: a turning effect. The commutator swaps the current every half turn.
          const side1Into = (Math.cos(a) > 0) === (sgn > 0), L = 20 + s.I * 10;
          let g = `<rect x="20" y="60" width="70" height="180" style="fill:#e4002b"/><rect x="430" y="60" width="70" height="180" style="fill:#2f54eb"/><text x="55" y="150" class="t" style="font-size:34px">N</text><text x="465" y="150" class="t" style="font-size:34px">S</text>`;
          g += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="stroke:#e8590c;stroke-width:6"/><circle cx="260" cy="150" r="6" style="fill:currentColor"/>`;
          [[x1, y1, side1Into], [x2, y2, !side1Into]].forEach(([x, y, into]) => { g += `<circle cx="${x}" cy="${y}" r="16" style="fill:var(--bg);stroke:currentColor;stroke-width:3"/>` + (into ? `<path d="M${x - 9} ${y - 9}L${x + 9} ${y + 9}M${x + 9} ${y - 9}L${x - 9} ${y + 9}" style="stroke:currentColor;stroke-width:3"/>` : `<circle cx="${x}" cy="${y}" r="4" style="fill:currentColor"/>`); if (s.I) g += arrow(x, y + (into ? 20 : -20), x, y + (into ? 20 + L : -20 - L), 'var(--ok)'); });
          $('mg-s').innerHTML = g;
          $('mg-p').textContent = play ? '❚❚ Pause' : '▶ Play';
          $('mg-scrub').value = Math.round(((a * 180 / Math.PI) % 360 + 360) % 360);
          $('mg-w').innerHTML = ['Current flows in opposite directions along the two sides of the coil, so one side is pushed up and the other down: the coil turns.', 'The split-ring commutator reverses the current every half turn, so the coil keeps turning the same way.',
            'Faster motor: more current, more turns on the coil, a stronger magnet. Reverse the current or the magnet to spin it the other way.', s.I ? `Spinning ${(s.flip ? 'clockwise' : 'anticlockwise')}.` : 'No current, no force: the coil stops.'].map(x => `<li>${x}</li>`).join('');
        };
        bind(s, ['I'], draw);
        $('mg-fl').onclick = () => { s.flip = !s.flip; draw(); }; $('mg-p').onclick = () => { play = !play; draw(); };
        // Drag to hold the coil at any angle (this pauses it); Play starts it again.
        $('mg-scrub').oninput = e => { play = false; a = +e.target.value * Math.PI / 180; $('mg-scrubv').textContent = e.target.value; draw(); };
        const go = () => { if (!el.isConnected || tok !== run) return; if (play && s.I) { a += (s.flip ? -1 : 1) * s.I * 0.012 * (TT.speed || 1); draw(); } requestAnimationFrame(go); };
        requestAnimationFrame(go);
        draw();
      };

      const M = { field, sort, electro, wire, motor }, tabs = el.querySelectorAll('.seg[aria-label=Topic] button');
      const show = k => { run++; tabs.forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); M[k](run); };
      tabs.forEach(b => b.onclick = () => show(b.dataset.k));
      show('field');
    }
  };

  // Printable worksheet question (worksheet.js): multiple choice. Wire questions describe the hidden drawing in words (as the tool's caption does).
  const mgWire = w => `A wire between two magnet poles carries a current ${w.into ? 'into the page (⊗)' : 'out of the page (⊙)'}. The field goes from N to S, ${w.flip ? 'right to left' : 'left to right'}.`;
  TT.qmakers.magnets = { make: lv => { const c = TT.mgQ(lv);
    return { q: c.wire ? mgWire(c.wire) + ' ' + c.q.replace('The force arrow is hidden. ', '').replace('the wire shown', 'the wire') : c.q, a: String(c.a), choices: TT.shuffle([...new Set(c.o.map(String))]) }; } };
})(globalThis.TT = globalThis.TT || {});
