(TT => {
  // ---- Pure logic (TT.qm), SI units unless named eV. Constants from the H2 Physics (9478) data list. ----
  const qm = TT.qm = {
    h: 6.63e-34, c: 3.00e8, e: 1.60e-19,
    photonJ: lam => qm.h * qm.c / lam,                     // E = hf = hc/λ
    freq: lam => qm.c / lam,
    kmaxJ: (lam, phiEV) => qm.photonJ(lam) - phiEV * qm.e, // Einstein: hf = Φ + KEmax (negative means no emission)
    stopV: (lam, phiEV) => Math.max(0, qm.kmaxJ(lam, phiEV)) / qm.e,
    f0: phiEV => phiEV * qm.e / qm.h,
    lam0: phiEV => qm.h * qm.c / (phiEV * qm.e),
    // Sketch of photocurrent against p.d. V (collector relative to emitter): 0 below −Vs, rising to Isat.
    current: (V, Vs, Isat) => V <= -Vs ? 0 : Isat * (1 - Math.exp(-3 * (V + Vs) / (Vs + 0.5))),
    level: n => -13.6 / (n * n),                           // hydrogen, eV
    gapEV: (a, b) => Math.abs(qm.level(a) - qm.level(b)),
    lineNm: (a, b) => qm.h * qm.c / (qm.gapEV(a, b) * qm.e) * 1e9,
    region: nm => nm < 380 ? 'ultraviolet' : nm <= 750 ? 'visible' : 'infrared',
  };
  // Typical textbook work functions in eV (not on the data list; exam questions give their own).
  qm.METALS = [['Caesium', 2.1], ['Sodium', 2.3], ['Calcium', 2.9], ['Zinc', 4.3], ['Copper', 4.7]];
  qm.source = 'h = 6.63 × 10⁻³⁴ J s, c = 3.00 × 10⁸ m s⁻¹, e = 1.60 × 10⁻¹⁹ C (H2 Physics 9478 data list). Work functions are typical textbook values; exam questions give their own.';
  const n3 = v => { if (!isFinite(v)) return '—'; const x = +(+v).toPrecision(3); return (x < 0 ? '−' : '') + Math.abs(x); };
  const sci = v => { if (v === 0) return '0'; let p = Math.floor(Math.log10(Math.abs(v))), m = (v / 10 ** p).toFixed(2); if (Math.abs(+m) >= 10) m = (v / 10 ** ++p).toFixed(2); return `${m.replace('-', '−')} × 10${String(p).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])}`; };
  qm.sci = sci;
  // ---- Challenge question maker: lv 1 Easy (one step), 2 Medium, 3 Hard (reverse / multi-step, H2 exam style).
  // Returns {q, ans, unit, how, k, p}; p holds the givens so checks can re-work the answer.
  const HC = qm.h * qm.c / qm.e * 1e9;                     // E(eV) = HC / λ(nm)
  qm.ME = 9.11e-31;
  qm.makeQ = lv => {
    const P = TT.pick, R = TT.rint, k = P(lv === 1 ? ['eph', 'ke'] : lv === 2 ? ['vs', 'line', 'lam0'] : ['phi', 'speed', 'flux', 'ion', 'level', 'planck']);
    const metal = minK => { for (;;) { const [m, phi] = P(qm.METALS), l = R(20, 50) * 10; if (HC / l - phi > minK) return { m, phi, l }; } };
    let p, q, ans, unit, how;
    if (k === 'eph') { const l = P([200, 250, 300, 400, 500, 600]); p = { l }; ans = HC / l; unit = 'eV'; q = `Find the energy, in eV, of a photon of wavelength ${l} nm.`; how = `E = hc/λ = (6.63 × 10⁻³⁴)(3.00 × 10⁸)/(${l} × 10⁻⁹) = ${sci(ans * qm.e)} J = ${n3(ans)} eV.`; }
    else if (k === 'ke') { const E = R(30, 60) / 10, [m, phi] = P(qm.METALS.filter(x => x[1] < E - 0.2)); p = { E, phi }; ans = E - phi; unit = 'eV'; q = `Photons of energy ${E} eV fall on ${m} (work function ${phi} eV). Find the maximum kinetic energy of the emitted electrons, in eV.`; how = `hf = Φ + KEmax, so KEmax = ${E} − ${phi} = ${n3(ans)} eV.`; }
    else if (k === 'vs') { const { m, phi, l } = metal(0.1); p = { l, phi }; ans = qm.stopV(l * 1e-9, phi); unit = 'V'; q = `Light of wavelength ${l} nm falls on ${m} (work function ${phi} eV). Find the stopping potential, in V.`; how = `E = hc/λ = ${n3(HC / l)} eV; KEmax = ${n3(HC / l)} − ${phi} = ${n3(ans)} eV; eVs = KEmax so Vs = ${n3(ans)} V.`; }
    else if (k === 'line') { const a = R(2, 6), b = R(1, a - 1); p = { a, b }; ans = qm.lineNm(a, b); unit = 'nm'; q = `An electron in hydrogen falls from n = ${a} to n = ${b} (Eₙ = −13.6/n² eV). Find the wavelength of the photon emitted, in nm.`; how = `ΔE = 13.6(1/${b}² − 1/${a}²) = ${n3(qm.gapEV(a, b))} eV; λ = hc/ΔE = ${n3(ans)} nm.`; }
    else if (k === 'lam0') { const [m, phi] = P(qm.METALS); p = { phi }; ans = qm.lam0(phi) * 1e9; unit = 'nm'; q = `The work function of ${m} is ${phi} eV. Find its threshold wavelength, in nm.`; how = `λ₀ = hc/Φ = (6.63 × 10⁻³⁴)(3.00 × 10⁸)/(${phi} × 1.60 × 10⁻¹⁹) = ${n3(ans)} nm.`; }
    else if (k === 'phi') { const { l, phi } = metal(0.3), Vs = +n3(HC / l - phi); p = { l, Vs }; ans = HC / l - Vs; unit = 'eV'; q = `When light of wavelength ${l} nm shines on an unknown metal, the stopping potential is ${Vs} V. Find the work function of the metal, in eV.`; how = `Photon energy = hc/λ = ${n3(HC / l)} eV; KEmax = eVs = ${Vs} eV; Φ = ${n3(HC / l)} − ${Vs} = ${n3(ans)} eV.`; }
    else if (k === 'speed') { const { m, phi, l } = metal(0.2); p = { l, phi }; const K = qm.kmaxJ(l * 1e-9, phi); ans = Math.sqrt(2 * K / qm.ME) / 1e5; unit = '× 10⁵ m s⁻¹'; q = `Light of wavelength ${l} nm falls on ${m} (Φ = ${phi} eV). Find the maximum speed of the emitted electrons (mₑ = 9.11 × 10⁻³¹ kg), in units of 10⁵ m s⁻¹.`; how = `KEmax = hc/λ − Φ = ${n3(K / qm.e)} eV = ${sci(K)} J; v = √(2KE/m) = ${sci(ans * 1e5)} m s⁻¹.`; }
    else if (k === 'flux') { const Pw = P([1, 2, 5, 10]), l = P([450, 500, 550, 600, 650]); p = { Pw, l }; ans = Pw * 1e-3 / qm.photonJ(l * 1e-9) / 1e15; unit = '× 10¹⁵ s⁻¹'; q = `A ${Pw} mW laser emits light of wavelength ${l} nm. How many photons does it emit per second, in units of 10¹⁵?`; how = `Energy per photon = hc/λ = ${sci(qm.photonJ(l * 1e-9))} J; N = P/E = ${Pw} × 10⁻³ / ${sci(qm.photonJ(l * 1e-9))} = ${sci(ans * 1e15)} s⁻¹.`; }
    else if (k === 'ion') { const n = P([2, 3]); p = { n }; ans = 13.6 / (n * n) * qm.e / qm.h / 1e14; unit = '× 10¹⁴ Hz'; q = `Find the minimum frequency of radiation that can ionise a hydrogen atom whose electron is in the n = ${n} level (Eₙ = −13.6/n² eV), in units of 10¹⁴ Hz.`; how = `Energy needed = 0 − (−13.6/${n * n}) = ${n3(13.6 / n / n)} eV = ${sci(13.6 / n / n * qm.e)} J; f = E/h = ${sci(ans * 1e14)} Hz.`; }
    else if (k === 'level') { const n = R(2, 5), E = +(13.6 * (1 - 1 / n / n)).toFixed(2); p = { E }; ans = n; unit = 'n'; q = `An electron in the ground state of hydrogen (Eₙ = −13.6/n² eV) absorbs a photon of energy ${E} eV. Which level n does it reach?`; how = `Eₙ = −13.6 + ${E} = ${n3(E - 13.6)} eV = −13.6/n², so n² = ${n3(13.6 / (13.6 - E))} and n = ${n}.`; }
    else { const [l1, l2] = TT.shuffle([250, 300, 350, 400]), phi = P([2.1, 2.3]), V1 = +n3(HC / l1 - phi), V2 = +n3(HC / l2 - phi); p = { l1, l2, V1, V2 }; ans = qm.e * (V1 - V2) / (qm.c * (1 / l1 - 1 / l2) * 1e9) / 1e-34; unit = '× 10⁻³⁴ J s'; q = `On one metal, light of ${l1} nm gives a stopping potential of ${V1} V and light of ${l2} nm gives ${V2} V. Use these results to find the Planck constant, in units of 10⁻³⁴ J s.`; how = `e·Vs = hc/λ − Φ for both; subtract to remove Φ: h = e(V₁ − V₂)/(c(1/λ₁ − 1/λ₂)) = ${n3(ans)} × 10⁻³⁴ J s.`; }
    return { q, ans, unit, how, k, p };
  };
  // Accept within 1% (answers are 3 s.f.); a level number must be exact.
  qm.check = (Q, v) => { const x = parseFloat(String(v).replace('−', '-')); return Q.k === 'level' ? x === Q.ans : Math.abs(x - Q.ans) <= Math.abs(Q.ans) * 0.01; };
  // Rough colour of visible light, for drawing.
  const rgb = nm => {
    const s = [[380, [130, 0, 200]], [440, [0, 0, 255]], [490, [0, 255, 255]], [510, [0, 255, 0]], [580, [255, 255, 0]], [645, [255, 0, 0]], [750, [160, 0, 0]]];
    if (nm < 380 || nm > 750) return '#aab';
    let i = 1; while (s[i][0] < nm) i++;
    const [a, A] = s[i - 1], [b, B] = s[i], t = (nm - a) / (b - a);
    return `rgb(${A.map((v, k) => Math.round(v + (B[k] - v) * t)).join(',')})`;
  };

  TT.tools.quantum = {
    name: 'Quantum physics', subject: 'Physics', level: 'JC1–2',
    blurb: 'The photoelectric effect (threshold, maximum kinetic energy, stopping potential and the current–voltage graph) and hydrogen energy levels with emission and absorption lines.',
    mount(el) {
      const s = { view: 'pe', metal: 1, nm: 400, I: 60, from: 3, to: 2 };
      el.innerHTML = `<style>
        .qm-svg{width:100%;display:block;border:2px solid var(--line);border-radius:16px;background:var(--bg);color:var(--ink);margin-bottom:8px}
        .qm-svg .ax{stroke:currentColor;stroke-width:1.5;opacity:.6}.qm-svg .lv{cursor:pointer}
      </style>
      <div class="split"><div><svg id="qm-a" class="qm-svg" viewBox="0 0 400 200" role="img" aria-label="Diagram"></svg><svg id="qm-b" class="qm-svg" viewBox="0 0 400 200" role="img" aria-label="Graph"></svg></div>
      <div class="panel">
        <div class="seg" role="group" aria-label="Topic">${[['pe', 'Photoelectric effect'], ['lv', 'Energy levels']].map(([k, t]) => `<button data-v="${k}">${t}</button>`).join('')}</div>
        <div id="qm-ctl"></div><p class="big" id="qm-big" aria-live="polite"></p><ol class="steps" id="qm-w"></ol>
        <div class="card"><b>Challenge</b><p id="qm-q">Press New challenge.</p><label for="qm-ans" id="qm-u">Answer</label><input id="qm-ans" inputmode="decimal" autocomplete="off">
        <div class="row"><button class="pri" id="qm-new">New challenge</button>${TT.levelSel('qm')}<button id="qm-chk">Check</button></div><p id="qm-r" aria-live="polite"></p></div>
      </div></div><p class="note">${qm.source}</p>`;
      const $ = id => el.querySelector('#' + id);
      const chips = (key, label, items) => `<p style="margin:8px 0 2px;font-weight:800">${label}</p><div class="seg" role="group" aria-label="${label}">${items.map(([v, t]) => `<button data-${key}="${v}" aria-pressed="${s[key] === v}">${t}</button>`).join('')}</div>`;
      const sl = (k, l, mn, mx, st, u) => `<label for="qm-${k}">${l} = <b id="qm-${k}v">${s[k]}</b> ${u}</label><input type="range" id="qm-${k}" min="${mn}" max="${mx}" step="${st}" value="${s[k]}">`;
      const ctl = () => {
        el.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === s.view));
        const lv = [1, 2, 3, 4, 5, 6].map(n => [n, 'n = ' + n]);
        $('qm-ctl').innerHTML = s.view === 'pe' ? chips('metal', 'Metal (work function)', qm.METALS.map(([m, p], i) => [i, `${m} ${p} eV`])) + sl('nm', 'Wavelength λ', 100, 800, 5, 'nm') + sl('I', 'Intensity', 10, 100, 10, '%')
          : chips('from', 'Electron starts at', lv) + chips('to', 'Electron ends at', lv) + '<p class="note">Or tap two levels on the diagram.</p>';
        ['nm', 'I'].forEach(k => { const i = $('qm-' + k); if (i) i.oninput = () => { s[k] = +i.value; $(`qm-${k}v`).textContent = s[k]; info(); }; });
        ['metal', 'from', 'to'].forEach(k => el.querySelectorAll(`[data-${k}]`).forEach(b => b.onclick = () => { s[k] = +b.dataset[k]; ctl(); info(); }));
      };
      const photo = () => {
        const [metal, phi] = qm.METALS[s.metal], lam = s.nm * 1e-9, E = qm.photonJ(lam), K = qm.kmaxJ(lam, phi), emits = K > 0, Vs = qm.stopV(lam, phi), st = [];
        st.push(['Photon energy', `E = hc/λ = (6.63 × 10⁻³⁴)(3.00 × 10⁸)/(${s.nm} × 10⁻⁹) = ${sci(E)} J = ${n3(E / qm.e)} eV`], ['Frequency', `f = c/λ = ${sci(qm.freq(lam))} Hz`]);
        st.push([`Threshold for ${metal} (Φ = ${phi} eV)`, `f₀ = Φ/h = ${sci(qm.f0(phi))} Hz,  λ₀ = hc/Φ = ${n3(qm.lam0(phi) * 1e9)} nm`]);
        if (emits) st.push(['Einstein’s equation: hf = Φ + KEmax', `KEmax = ${n3(E / qm.e)} − ${phi} = ${n3(K / qm.e)} eV = ${sci(K)} J`], ['Stopping potential: eVs = KEmax', `Vs = ${n3(Vs)} V`]);
        else st.push(['The photon energy is less than the work function (f < f₀), so no electrons are emitted, however bright the light is.', '']);
        st.push([emits ? 'Brighter light means more photons per second, so more electrons per second and a larger saturation current. KEmax and Vs do not change.' : 'Making the light brighter only sends more photons, and each one still has too little energy.', '']);
        $('qm-big').textContent = emits ? `KEmax = ${n3(K / qm.e)} eV, Vs = ${n3(Vs)} V` : 'No emission';
        // Picture: photons hit the plate; electrons leave if they can.
        const col = rgb(s.nm), nPh = Math.round(s.I / 20) + 1;
        let g = `<rect x="40" y="60" width="18" height="120" rx="3" style="fill:#adb5bd;stroke:currentColor;stroke-width:1.5"/><text class="lbl" x="49" y="196" style="font-size:12px">${metal}</text>`;
        for (let i = 0; i < nPh; i++) { const y = 70 + i * 100 / nPh; let d = `M300 ${y - 30}`; for (let k = 1; k <= 24; k++) { const t = k / 24; d += `L${300 - 235 * t} ${y - 30 + 30 * t + Math.sin(k * 1.6) * 5}`; } g += `<path d="${d}" style="fill:none;stroke:${col};stroke-width:2.5"/>`; }
        g += `<text class="lbl" x="330" y="30" style="font-size:13px">light, ${s.nm} nm (${qm.region(s.nm)})</text>`;
        if (emits) for (let i = 0; i < nPh; i++) { const y = 80 + i * 100 / nPh, L = 30 + 90 * Math.min(1, K / qm.e / 4); g += `<line x1="62" y1="${y}" x2="${62 + L}" y2="${y + 18}" style="stroke:var(--blue);stroke-width:2"/><circle cx="${62 + L}" cy="${y + 18}" r="5" style="fill:var(--blue)"/>`; }
        else g += `<text class="lbl" x="200" y="190" style="font-size:13px;fill:var(--red)">no electrons emitted</text>`;
        $('qm-a').innerHTML = g;
        // I–V sketch
        const X = v => 200 + v * 40, Y = i => 170 - i * 1.3, path = (I) => { let d = ''; for (let k = 0; k <= 120; k++) { const v = -4.5 + 9 * k / 120; d += (k ? 'L' : 'M') + X(v).toFixed(1) + ' ' + Y(emits ? qm.current(v, Vs, I) : 0).toFixed(1); } return d; };
        let G = `<line class="ax" x1="15" x2="390" y1="170" y2="170"/><line class="ax" x1="200" x2="200" y1="20" y2="185"/><text class="lbl" x="380" y="188" style="font-size:12px">V</text><text class="lbl" x="214" y="30" style="font-size:12px">I</text>`;
        G += `<text class="lbl" x="110" y="15" style="font-size:12px">Current against p.d.</text>`;
        if (emits) G += `<path d="${path(s.I / 2)}" style="fill:none;stroke:currentColor;opacity:.45;stroke-width:2;stroke-dasharray:6 5"/><text class="lbl" x="330" y="${Y(s.I / 2) - 6}" style="font-size:11px">half the intensity</text>`;
        G += `<path d="${path(s.I)}" style="fill:none;stroke:var(--blue);stroke-width:3"/>`;
        if (emits && Vs < 4.5) G += `<line x1="${X(-Vs)}" x2="${X(-Vs)}" y1="160" y2="180" style="stroke:var(--red);stroke-width:2"/><text class="lbl" x="${X(-Vs)}" y="196" style="font-size:12px;fill:var(--red)">−Vs</text>`;
        $('qm-b').innerHTML = G;
        return st;
      };
      const levels = () => {
        const { from, to } = s, st = [], Y = n => [30, 185, 135, 105, 83, 67, 55][n];   // not to scale: gaps shrink upwards like the real ones; index 0 is n = ∞
        let g = '';
        for (let n = 1; n <= 6; n++) { const y = Y(n), on = n === from || n === to; g += `<g class="lv" data-n="${n}"><rect x="20" y="${y - 7}" width="250" height="14" style="fill:transparent"/><line x1="40" x2="250" y1="${y}" y2="${y}" style="stroke:${on ? 'var(--sun)' : 'currentColor'};stroke-width:${on ? 4 : 2}"/></g><text class="lbl" x="22" y="${y + 4}" style="font-size:11px">${n}</text><text class="lbl" x="300" y="${y + 4}" style="font-size:11px">${n3(qm.level(n))} eV</text>`; }
        g += `<line x1="40" x2="250" y1="${Y(0)}" y2="${Y(0)}" style="stroke:currentColor;stroke-dasharray:4 4;opacity:.5"/><text class="lbl" x="22" y="${Y(0) + 4}" style="font-size:11px">∞</text><text class="lbl" x="300" y="${Y(0) + 4}" style="font-size:11px">0 eV</text><text class="lbl" x="360" y="196" style="font-size:10px;opacity:.7">not to scale</text>`;
        if (from === to) { $('qm-a').innerHTML = g; $('qm-b').innerHTML = ''; $('qm-big').textContent = 'Pick two different levels'; wireLevels(); return [['The electron must move between two different levels.', '']]; }
        const emit = from > to, dE = qm.gapEV(from, to), nm = qm.lineNm(from, to), col = rgb(nm), reg = qm.region(nm);
        g += `<defs><marker id="qm-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker></defs>`;
        g += `<line x1="160" x2="160" y1="${Y(from)}" y2="${Y(to)}" style="stroke:${emit ? 'var(--red)' : 'var(--blue)'};stroke-width:3" marker-end="url(#qm-ah)"/>`;
        $('qm-a').innerHTML = g; wireLevels();
        st.push(['Energy of level n: Eₙ = −13.6/n² eV', `E${from} = ${n3(qm.level(from))} eV,  E${to} = ${n3(qm.level(to))} eV`]);
        st.push([emit ? 'Falling to a lower level gives out a photon (emission)' : 'Rising to a higher level takes in a photon of exactly this energy (absorption)', `ΔE = ${n3(dE)} eV = ${sci(dE * qm.e)} J`]);
        st.push(['λ = hc/ΔE', `λ = (6.63 × 10⁻³⁴)(3.00 × 10⁸)/(${sci(dE * qm.e)}) = ${n3(nm)} nm: ${reg}`]);
        st.push([{ 1: 'Lines ending or starting at n = 1 are the Lyman series (ultraviolet)', 2: 'Lines ending or starting at n = 2 are the Balmer series (mostly visible)', 3: 'Lines ending or starting at n = 3 are the Paschen series (infrared)' }[Math.min(from, to)] || 'Lines between high levels are in the infrared', '']);
        $('qm-big').textContent = `${emit ? 'Emission' : 'Absorption'}: ${n3(nm)} nm`;
        // Spectrum strip: UV stub (80–380 nm, log), visible (380–750, linear), IR stub (750–8000 nm, log).
        const SX = w => w < 380 ? 20 + 50 * Math.log(Math.max(w, 80) / 80) / Math.log(380 / 80) : w <= 750 ? 70 + 260 * (w - 380) / 370 : 330 + 50 * Math.log(Math.min(w, 8000) / 750) / Math.log(8000 / 750);
        let S = `<defs><linearGradient id="qm-rb">${[380, 440, 490, 510, 580, 645, 750].map(w => `<stop offset="${(w - 380) / 370}" stop-color="${rgb(w)}"/>`).join('')}</linearGradient></defs>`;
        S += `<text class="lbl" x="200" y="30" style="font-size:13px">${emit ? 'Emission spectrum: a bright line on a dark background' : 'Absorption spectrum: a dark line in the continuous spectrum'}</text>`;
        S += `<rect x="20" y="50" width="50" height="80" style="fill:${emit ? '#111' : '#666'}"/><rect x="330" y="50" width="50" height="80" style="fill:${emit ? '#111' : '#666'}"/>`;
        S += emit ? `<rect x="70" y="50" width="260" height="80" style="fill:#111"/>` : `<rect x="70" y="50" width="260" height="80" style="fill:url(#qm-rb)"/>`;
        S += `<rect x="${SX(nm) - 2}" y="50" width="4" height="80" style="fill:${emit ? (reg === 'visible' ? col : '#fff') : '#000'}"/>`;
        S += `<text class="lbl" x="45" y="150" style="font-size:12px">UV</text><text class="lbl" x="200" y="150" style="font-size:12px">visible</text><text class="lbl" x="355" y="150" style="font-size:12px">IR</text>`;
        S += `<text class="lbl" x="70" y="168" style="font-size:11px">380</text><text class="lbl" x="330" y="168" style="font-size:11px">750 nm</text><text class="lbl" x="${Math.max(40, Math.min(360, SX(nm)))}" y="190" style="font-size:12px;fill:var(--red)">${n3(nm)} nm</text>`;
        $('qm-b').innerHTML = S;
        return st;
      };
      const wireLevels = () => el.querySelectorAll('.lv').forEach(b => b.onclick = () => { const n = +b.getAttribute('data-n'); if (n !== s.to) { s.from = s.to; s.to = n; } ctl(); info(); });
      const info = () => {
        const st = s.view === 'pe' ? photo() : levels();
        $('qm-w').innerHTML = st.map(([t, x]) => `<li>${TT.esc(t)}${x ? `<code>${TT.esc(x)}</code>` : ''}</li>`).join('');
      };
      el.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { s.view = b.dataset.v; ctl(); info(); });
      let cq = null;
      $('qm-new').onclick = () => { cq = qm.makeQ(TT.level('qm')); $('qm-q').textContent = cq.q; $('qm-u').textContent = `Answer (${cq.unit})`; $('qm-ans').value = ''; $('qm-r').textContent = ''; };
      $('qm-chk').onclick = () => { if (!cq) return; const ok = qm.check(cq, $('qm-ans').value); $('qm-r').className = ok ? 'ok' : 'bad'; $('qm-r').textContent = (ok ? 'Correct. ' : `Not yet. The answer is ${n3(cq.ans)} ${cq.unit}. `) + cq.how; };
      ctl(); info();
    }
  };

  // Printable worksheet question (worksheet.js): the key shows the result, then the working.
  TT.qmakers.quantum = { make: lv => { const c = TT.qm.makeQ(lv), t = c.how.split(' = ').pop().replace(/\.$/, ''); return { q: c.q, a: t !== c.how && t.length < 30 ? `${t} — ${c.how}` : c.how }; } };
})(globalThis.TT = globalThis.TT || {});
