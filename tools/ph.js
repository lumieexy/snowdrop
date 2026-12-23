(TT => {
  // Universal indicator: red 0–2, orange 3–4, yellow 5–6, green 7, blue 8–10, violet 11–14.
  TT.phColour = pH => {
    const p = Math.round(Math.min(14, Math.max(0, pH)));
    return p <= 2 ? { name: 'red', hex: '#e8202a' } : p <= 4 ? { name: 'orange', hex: '#f7901e' } : p <= 6 ? { name: 'yellow', hex: '#f5d90a' }
      : p === 7 ? { name: 'green', hex: '#2fae4a' } : p <= 10 ? { name: 'blue', hex: '#2f6fe0' } : { name: 'violet', hex: '#7a3fb8' };
  };
  TT.phClass = pH => { const p = Math.round(pH); return p <= 2 ? 'strongly acidic' : p <= 6 ? 'weakly acidic' : p === 7 ? 'neutral' : p <= 11 ? 'weakly alkaline' : 'strongly alkaline'; };
  // Litmus: acids turn blue litmus red, alkalis turn red litmus blue, neutral changes neither.
  TT.phLitmus = pH => { const p = Math.round(pH); return { red: p > 7 ? 'blue' : 'red', blue: p < 7 ? 'red' : 'blue' }; };
  // Strong acid (25 cm³, 0.1 mol/dm³, h H⁺ per formula) titrated with 0.1 mol/dm³ strong alkali.
  TT.phTitrate = (vB, h = 1, vA = 25, cA = 0.1, cB = 0.1) => {
    const H = h * cA * vA / 1000, OH = cB * vB / 1000, V = (vA + vB) / 1000, d = H - OH;
    if (Math.abs(d) < 1e-9) return 7;
    const p = d > 0 ? -Math.log10(d / V) : 14 + Math.log10(-d / V);
    return +Math.min(14, Math.max(0, p)).toFixed(2);
  };
  TT.phEndpoint = (h = 1, vA = 25, cA = 0.1, cB = 0.1) => h * cA * vA / cB;

  const SUBS = [['Stomach acid', 1], ['Lemon juice', 2], ['Vinegar', 3], ['Milk', 6], ['Pure water', 7], ['Toothpaste', 8], ['Soap', 10], ['Ammonia solution', 11], ['Bleach', 13]];
  const ACIDS = { HCl: { h: 1, name: 'hydrochloric acid', an: 'Cl', salt: 'chloride' }, HNO3: { h: 1, name: 'nitric acid', an: 'NO3', salt: 'nitrate' }, H2SO4: { h: 2, name: 'sulfuric acid', an: 'SO4', salt: 'sulfate' } };
  const ALK = { Na: 'sodium', K: 'potassium' };

  // One challenge {q, a, o, why?} at level 1 Easy, 2 Medium (the original), 3 Hard. The right choice is the option equal to a.
  TT.phQ = lv => {
    if (lv === 1) {
      if (TT.rint(0, 1)) { const [n, p] = TT.pick(SUBS); return { q: `${n} has pH ${p}. Is it acidic, neutral or alkaline?`, a: p < 7 ? 'acidic' : p > 7 ? 'alkaline' : 'neutral', o: ['acidic', 'neutral', 'alkaline'] }; }
      const p = TT.rint(0, 14); return { q: `A solution has pH ${p}. Is it acidic, neutral or alkaline?`, a: p < 7 ? 'acidic' : p > 7 ? 'alkaline' : 'neutral', o: ['acidic', 'neutral', 'alkaline'] };
    }
    if (lv === 2) {
      const p = TT.rint(0, 14), c = TT.phColour(p).name, k = TT.rint(0, 1);
      return k ? { q: `A solution turns universal indicator ${c}. What is it?`, a: { red: 'strong acid', orange: 'weak acid', yellow: 'weak acid', green: 'neutral', blue: 'weak alkali', violet: 'strong alkali' }[c], o: ['strong acid', 'weak acid', 'neutral', 'weak alkali', 'strong alkali'] }
        : { q: `A solution has pH ${p}. What colour does blue litmus paper turn?`, a: TT.phLitmus(p).blue === 'red' ? 'red' : 'stays blue', o: ['red', 'stays blue'] };
    }
    const k = TT.pick(['end', 'mix', 'colour', 'salt', 'dilute', 'weak']), A = TT.pick(Object.keys(ACIDS)), ac = ACIDS[A], M = TT.pick(Object.keys(ALK));
    if (k === 'end') {
      const cA = TT.pick([0.1, 0.2]), cB = TT.pick([0.1, 0.2]), v = TT.phEndpoint(ac.h, 25, cA, cB), f = x => x + ' cm³';
      return { q: `25.0 cm³ of ${cA} mol/dm³ ${ac.name} is titrated with ${cB} mol/dm³ ${ALK[M]} hydroxide. What volume of alkali exactly neutralises it?`, a: f(v),
        o: [...new Set([v, 25 * cA / cB, v * 2, v / 2, v * 4].map(f))].slice(0, 4).sort((a, b) => parseFloat(a) - parseFloat(b)),
        why: `n(H⁺) = ${ac.h} × ${cA} × 25.0/1000; volume of alkali = that ÷ ${cB} × 1000 = ${v} cm³.` };
    }
    if (k === 'mix' || k === 'colour') {
      const e = TT.phEndpoint(ac.h), vB = TT.pick([e / 2, e - 5, e, e + 5, e + 15].filter(x => x > 0)), p = TT.phTitrate(vB, ac.h), state = p < 7 ? 'acidic' : p > 7 ? 'alkaline' : 'neutral';
      const lead = `${vB} cm³ of 0.1 mol/dm³ ${ALK[M]} hydroxide is added to 25.0 cm³ of 0.1 mol/dm³ ${ac.name}.`, why = `Neutral needs ${e} cm³ of alkali, so ${vB < e ? 'acid is left over' : vB > e ? 'alkali is left over' : 'it is exactly neutral'} (pH ${p}).`;
      return k === 'mix' ? { q: `${lead} Is the mixture acidic, neutral or alkaline?`, a: state, o: ['acidic', 'neutral', 'alkaline'], why }
        : { q: `${lead} Universal indicator is added. What colour is the mixture?`, a: TT.phColour(p).name, o: ['red', 'orange', 'yellow', 'green', 'blue', 'violet'], why };
    }
    if (k === 'salt') {
      const right = `${ALK[M]} ${ac.salt}`, other = ALK[M === 'Na' ? 'K' : 'Na'];
      return { q: `Which salt forms when ${ALK[M]} hydroxide neutralises ${ac.name}?`, a: right, o: TT.shuffle([right, ...Object.values(ACIDS).filter(x => x !== ac).map(x => `${ALK[M]} ${x.salt}`), `${other} ${ac.salt}`]), why: `The metal comes from the alkali and the ${ac.salt} part from ${ac.name}; water is the other product.` };
    }
    if (k === 'dilute') {
      const al = TT.rint(0, 1), p = al ? TT.rint(10, 13) : TT.rint(1, 4);
      return { q: `A solution of pH ${p} is diluted with a large volume of water. What happens to its pH?`, a: al ? 'falls towards 7' : 'rises towards 7', o: ['rises towards 7', 'falls towards 7', 'stays the same', `goes past 7 to the other side`],
        why: `Dilution lowers the concentration of ${al ? 'OH⁻' : 'H⁺'} ions, so the pH moves towards 7 but never passes it.` };
    }
    const w = TT.pick([{ q: 'Two acids are both 0.1 mol/dm³: hydrochloric acid and ethanoic acid. Which has the lower pH?', a: 'hydrochloric acid', o: ['hydrochloric acid', 'ethanoic acid', 'both the same'], why: 'HCl is a strong acid that ionises completely, so it has more H⁺ ions; ethanoic acid only partly ionises.' },
      { q: 'Two alkalis are both 0.1 mol/dm³: sodium hydroxide and aqueous ammonia. Which has the higher pH?', a: 'sodium hydroxide', o: ['sodium hydroxide', 'aqueous ammonia', 'both the same'], why: 'NaOH is a strong alkali, fully ionised; ammonia is a weak alkali, so it makes fewer OH⁻ ions.' },
      { q: 'Magnesium ribbon is added to 0.1 mol/dm³ hydrochloric acid and to 0.1 mol/dm³ ethanoic acid. Which fizzes faster?', a: 'hydrochloric acid', o: ['hydrochloric acid', 'ethanoic acid', 'both the same'], why: 'The strong acid has a higher concentration of H⁺ ions, so it reacts faster (both give the same volume of hydrogen in the end).' }]);
    return { ...w, o: TT.shuffle(w.o.slice()) }; // the buttons are not shuffled on screen, so mix them here
  };

  TT.tools.ph = {
    name: 'pH and indicators', subject: 'Chemistry', level: 'P5–Sec 4', blurb: 'Test everyday substances with universal indicator and litmus, then neutralise an acid drop by drop.',
    mount(el) {
      let mode = 'tubes', sel = 2, ind = 'ui', acid = 'HCl', M = 'Na', vB = 10, quiz = null;
      el.innerHTML = `<style>.ph-svg{width:100%;display:block;background:#fff;border:2px solid var(--line);border-radius:16px;color:#14161f;touch-action:manipulation}
        .ph-svg .ph-t{cursor:pointer}.ph-svg text{font:700 12px Nunito,sans-serif;text-anchor:middle;fill:#14161f}.ph-svg .ph-ax{stroke:#14161f;stroke-width:1.5;fill:none}</style>
      <div class="seg" role="group" aria-label="Activity"><button data-m="tubes">Test tubes</button><button data-m="neut">Neutralisation</button></div>
      <div class="split" style="margin-top:12px">
        <div><svg class="ph-svg" id="ph-svg" viewBox="0 0 520 330" role="img" aria-label="pH picture"></svg>
          <svg class="ph-svg" id="ph-scale" viewBox="0 0 520 64" role="img" aria-label="pH scale 0 to 14" style="margin-top:8px"></svg></div>
        <div class="panel" id="ph-panel"></div>
      </div>`;
      const $ = id => el.querySelector('#' + id);
      const scale = pH => {
        let s = ''; for (let p = 0; p <= 14; p++) s += `<rect x="${10 + p * 33.3}" y="8" width="33.3" height="24" fill="${TT.phColour(p).hex}"/><text x="${26.6 + p * 33.3}" y="46">${p}</text>`;
        s += `<text x="60" y="60">acid</text><text x="260" y="60">neutral</text><text x="460" y="60">alkali</text>`;
        if (pH != null) s += `<path d="M${26.6 + pH * 33.3} 34 l-8 -30 h16 z" fill="#14161f" stroke="#fff" stroke-width="2"/>`;
        $('ph-scale').innerHTML = s;
      };
      const tubes = () => {
        const w = 520 / SUBS.length;
        $('ph-svg').innerHTML = SUBS.map(([n, p], i) => {
          const x = i * w + w / 2, c = ind === 'ui' ? TT.phColour(p).hex : '#eef3f7', lit = TT.phLitmus(p);
          return `<g class="ph-t" data-i="${i}" role="button" aria-label="${n}"><rect x="${x - w / 2 + 2}" y="4" width="${w - 4}" height="322" rx="10" fill="${i === sel ? '#ffcc2955' : 'transparent'}"/>
            <path d="M${x - 16} 40 V230 a16 16 0 0 0 32 0 V40" fill="#fff" stroke="#14161f" stroke-width="2.5"/><path d="M${x - 14} 120 V230 a14 14 0 0 0 28 0 V120 Z" fill="${c}"/>
            ${ind === 'lit' ? `<rect x="${x - 12}" y="60" width="9" height="110" fill="${lit.red === 'red' ? '#e8505a' : '#3b6fe0'}" stroke="#14161f"/><rect x="${x + 3}" y="60" width="9" height="110" fill="${lit.blue === 'red' ? '#e8505a' : '#3b6fe0'}" stroke="#14161f"/>` : ''}
            ${n.split(' ').map((t, j) => `<text x="${x}" y="${276 + j * 14}">${t}</text>`).join('')}<text data-num x="${x}" y="${316}" style="font-size:13px">${ind === 'ui' || i === sel ? 'pH ' + p : ''}</text></g>`;
        }).join('');
        $('ph-svg').querySelectorAll('.ph-t').forEach(g => g.onclick = () => { sel = +g.dataset.i; draw(); });
      };
      const neutPic = () => {
        const h = ACIDS[acid].h, end = TT.phEndpoint(h), X = v => 60 + v * 7.5, Y = p => 290 - p * 19;
        let s = `<path class="ph-ax" d="M60 24 V290 H510"/>`;
        for (let p = 0; p <= 14; p += 2) s += `<text x="46" y="${Y(p) + 4}">${p}</text><line x1="56" x2="60" y1="${Y(p)}" y2="${Y(p)}" class="ph-ax"/>`;
        for (let v = 0; v <= 60; v += 10) s += `<text x="${X(v)}" y="306">${v}</text>`;
        s += `<text x="285" y="324">volume of ${ALK[M]} hydroxide added (cm³)</text><text x="20" y="160" transform="rotate(-90 20 160)">pH</text>`;
        s += `<line x1="60" x2="510" y1="${Y(7)}" y2="${Y(7)}" stroke="#2fae4a" stroke-dasharray="5 5"/><line x1="${X(end)}" x2="${X(end)}" y1="24" y2="290" stroke="#999" stroke-dasharray="4 6"/>`;
        let d = ''; for (let v = 0; v <= vB + 1e-9; v += 0.25) d += (d ? 'L' : 'M') + X(v).toFixed(1) + ' ' + Y(TT.phTitrate(v, h)).toFixed(1);
        const p = TT.phTitrate(vB, h);
        s += `<path d="${d}" fill="none" stroke="#2f54eb" stroke-width="3"/><circle cx="${X(vB)}" cy="${Y(p)}" r="7" fill="${TT.phColour(p).hex}" stroke="#14161f" stroke-width="2"/>`;
        // Beaker in the corner shows the indicator colour now.
        s += `<g transform="translate(400 40)"><path d="M0 0 V70 q0 10 10 10 H70 q10 0 10 -10 V0" fill="#fff" stroke="#14161f" stroke-width="2.5"/><path d="M2 ${70 - Math.min(60, 25 + vB * 0.6)} H78 V70 q0 8 -8 8 H10 q-8 0 -8 -8 Z" fill="${TT.phColour(p).hex}"/><text data-num x="40" y="98">pH ${p.toFixed(1)}</text></g>`;
        $('ph-svg').innerHTML = s; scale(p);
        return p;
      };
      const draw = () => {
        el.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === mode));
        if (mode === 'tubes') {
          tubes(); const [n, p] = SUBS[sel], c = TT.phColour(p), l = TT.phLitmus(p); scale(p);
          $('ph-res').innerHTML = `<b>${n}</b>: pH <span data-num>${p}</span>, ${TT.phClass(p)}`;
          $('ph-exp').innerHTML = [`Universal indicator turns <b>${c.name}</b>.`, `Blue litmus paper ${l.blue === 'red' ? '<b>turns red</b>' : 'stays blue'}; red litmus paper ${l.red === 'blue' ? '<b>turns blue</b>' : 'stays red'}.`,
            p < 7 ? 'It is an acid: it contains H⁺ ions. The lower the pH, the more acidic the solution. Strong and weak describe how fully an acid ionises, not its pH.' : p > 7 ? 'It is alkaline: it contains OH⁻ ions. The higher the pH, the more alkaline the solution. Strong and weak describe how fully an alkali ionises, not its pH.' : 'Neutral: neither acidic nor alkaline, so litmus does not change colour.',
            n === 'Bleach' ? 'Real bleach removes the colour from indicator paper, so a pH meter is used. The colour shows its pH.' : n === 'Stomach acid' ? 'Stomach acid is hydrochloric acid. Antacids (weak alkalis) neutralise extra acid to relieve indigestion.' : n === 'Toothpaste' ? 'Toothpaste is weakly alkaline, so it neutralises acid made by bacteria on your teeth.' : ''].filter(Boolean).map(s => `<li>${s}</li>`).join('');
          el.querySelectorAll('[data-n]').forEach(b => b.setAttribute('aria-pressed', b.dataset.n === ind));
        } else {
          const p = neutPic(), A = ACIDS[acid], end = TT.phEndpoint(A.h), salt = `${ALK[M]} ${A.salt}`;
          const eq = A.h === 2 ? `H2SO4 + 2${M}OH → ${M}2SO4 + 2H2O` : `${acid} + ${M}OH → ${M}${A.an} + H₂O`;
          $('ph-res').innerHTML = `${vB} cm³ added: pH <span data-num>${p.toFixed(1)}</span> (${TT.phClass(p)})`;
          $('ph-exp').innerHTML = [`25 cm³ of 0.1 mol/dm³ ${A.name} in the flask; 0.1 mol/dm³ ${ALK[M]} hydroxide from the burette.`,
            `Equation: <b>${eq.replace(/([A-Za-z)])(\d+)/g, '$1<sub>$2</sub>')}</b>. Ionic equation: H⁺ + OH⁻ → H₂O.`,
            vB < end ? `The acid is in excess, so the solution is still acidic. <span data-num>${+(end - vB).toFixed(2)}</span> cm³ more is needed.` : vB === end ? `Exactly neutralised at <span data-num>${end}</span> cm³: pH 7. The flask holds only ${salt} solution and water.` : `The alkali is now in excess, so the pH is above 7.`,
            `The salt formed is <b>${salt}</b>. Near <span data-num>${end}</span> cm³ the pH jumps sharply: one drop changes it a lot.`].map(s => `<li>${s}</li>`).join('');
          el.querySelectorAll('[data-a]').forEach(b => b.setAttribute('aria-pressed', b.dataset.a === acid));
          el.querySelectorAll('[data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === M));
        }
      };
      const setMode = m => {
        mode = m;
        $('ph-panel').innerHTML = (m === 'tubes'
          ? `<div class="seg" role="group" aria-label="Test with"><button data-n="ui">Universal indicator</button><button data-n="lit">Litmus paper</button></div><p class="note">Tap a test tube.</p>`
          : `<div class="seg" role="group" aria-label="Acid">${Object.keys(ACIDS).map(a => `<button data-a="${a}">${ACIDS[a].name}</button>`).join('')}</div>
             <div class="seg" role="group" aria-label="Alkali" style="margin-top:6px">${Object.keys(ALK).map(k => `<button data-k="${k}">${ALK[k]} hydroxide</button>`).join('')}</div>
             <div class="row"><button id="ph-d1">+ 1 drop (0.05 cm³)</button><button id="ph-d2">+ 1 cm³</button><button id="ph-d3">+ 5 cm³</button><button id="ph-z">Empty</button></div>`)
          + `<p class="big" id="ph-res" aria-live="polite"></p><ul class="facts" id="ph-exp"></ul>
          <div class="card"><b>Challenge</b><p id="ph-q">Press New question.</p><div class="row" id="ph-opts"></div><div class="row"><button class="pri" id="ph-new">New question</button>${TT.levelSel('ph')}</div><p id="ph-r" aria-live="polite"></p></div>`;
        el.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { ind = b.dataset.n; draw(); });
        el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { acid = b.dataset.a; vB = 0; draw(); });
        el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { M = b.dataset.k; draw(); });
        const add = d => { vB = Math.min(60, +(vB + d).toFixed(2)); draw(); };
        if (m === 'neut') { $('ph-d1').onclick = () => add(0.05); $('ph-d2').onclick = () => add(1); $('ph-d3').onclick = () => add(5); $('ph-z').onclick = () => { vB = 0; draw(); }; }
        $('ph-new').onclick = () => {
          quiz = TT.phQ(TT.level('ph'));
          $('ph-q').textContent = quiz.q; $('ph-r').textContent = '';
          $('ph-opts').innerHTML = quiz.o.map(o => `<button data-o="${TT.esc(o)}">${TT.esc(o)}</button>`).join('');
          $('ph-opts').querySelectorAll('button').forEach(b => b.onclick = () => { const ok = b.dataset.o === quiz.a; $('ph-r').textContent = (ok ? 'Correct!' : `No: it is ${quiz.a}.`) + (quiz.why ? ' ' + quiz.why : ''); $('ph-r').className = ok ? 'ok' : 'bad'; });
        };
        draw();
      };
      el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => setMode(b.dataset.m));
      setMode('tubes');
    }
  };

  // Printable worksheet question (worksheet.js): multiple choice.
  TT.qmakers.ph = { make: lv => { const c = TT.phQ(lv); return { q: c.q, a: String(c.a), choices: TT.shuffle([...new Set(c.o.map(String))]) }; } };
})(globalThis.TT = globalThis.TT || {});
