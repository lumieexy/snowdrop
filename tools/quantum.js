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
      ctl(); info();
    }
  };
})(globalThis.TT = globalThis.TT || {});
