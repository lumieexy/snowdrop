(TT => {
  // ---- Pure logic ----
  TT.SP_C = 3.0e8; // speed of every EM wave in a vacuum, m/s
  // Long to short wavelength. min/max wavelength in metres (radio has no upper end, gamma no lower end).
  TT.SP_BANDS = [
    { name: 'Radio waves', short: 'Radio', min: 1e-1, max: Infinity, c: ['#f9c6d3', '#e07a98'], size: 'buildings',
      use: 'Radio and television broadcasting, communication with ships, aircraft and spacecraft', danger: 'Very large doses can heat body tissue; ordinary levels are considered safe' },
    { name: 'Microwaves', short: 'Micro', min: 1e-3, max: 1e-1, c: ['#fde2a0', '#f2a900'], size: 'butterflies',
      use: 'Microwave ovens, mobile phones, satellite television, Wi-Fi', danger: 'Internal heating of body tissue' },
    { name: 'Infrared', short: 'Infrared', min: 7e-7, max: 1e-3, c: ['#fbc3a6', '#e8590c'], size: 'a needle point',
      use: 'TV remote controls, intruder alarms, thermal imaging, infrared thermometers, cooking', danger: 'Skin burns from too much heat' },
    { name: 'Visible light', short: 'Visible', min: 4e-7, max: 7e-7, c: ['#ffffff', '#ffffff'], size: 'bacteria',
      use: 'Seeing, photography, optical fibres, lasers', danger: 'Very bright light, such as lasers or looking at the Sun, damages the retina' },
    { name: 'Ultraviolet', short: 'UV', min: 1e-8, max: 4e-7, c: ['#d9ccff', '#7b5ce0'], size: 'molecules',
      use: 'Sterilising water and equipment, sunbeds, fluorescent lamps, detecting forged banknotes', danger: 'Sunburn, skin cancer and eye damage (it is ionising at high frequencies)' },
    { name: 'X-rays', short: 'X-rays', min: 1e-11, max: 1e-8, c: ['#c3cdfb', '#3653d4'], size: 'atoms',
      use: 'Medical X-ray images of bones, airport security scanners, checking welds', danger: 'Ionising: damages or kills cells and can cause cancer' },
    { name: 'Gamma rays', short: 'Gamma', min: 0, max: 1e-11, c: ['#b9a6ee', '#4b2ea8'], size: 'atomic nuclei',
      use: 'Radiotherapy to kill cancer cells, sterilising food and medical equipment', danger: 'Most ionising: cell damage, mutations and cancer' }
  ];
  TT.spFreq = lambda => TT.SP_C / lambda;
  TT.spWavelength = f => TT.SP_C / f;
  TT.spRegion = lambda => lambda > 0 ? TT.SP_BANDS.find(b => lambda >= b.min && lambda < b.max) || null : null;
  const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  // 6e14 -> "6.0 × 10¹⁴"
  TT.spSci = (x, dp = 1) => {
    if (!isFinite(x) || x === 0) return String(x);
    let e = Math.floor(Math.log10(Math.abs(x))), m = +(x / 10 ** e).toFixed(dp);
    if (Math.abs(m) >= 10) { m = +(m / 10).toFixed(dp); e++; }
    return `${m.toFixed(dp)} × 10${String(e).replace('-', '⁻').replace(/\d/g, d => SUP[d])}`;
  };
  // Reads "5e-7", "5 × 10^-7", "5x10^-7", "5*10^-7", "5 × 10⁻⁷" or "0.0005". NaN if not a number.
  TT.spParse = s => {
    s = String(s).trim().replace(/10([⁻⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+)/, (_, p) => '10^' + p.replace('⁻', '-').replace('⁺', '').replace(/./g, c => SUP.includes(c) ? SUP.indexOf(c) : c));
    const m = s.match(/^([+-]?(?:\d+\.?\d*|\.\d+))\s*(?:[×xX*·]\s*10\s*\^\s*([+-]?\d+))?$/);
    if (m) return +m[1] * (m[2] != null ? 10 ** +m[2] : 1);
    return /^[+-]?(?:\d+\.?\d*|\.\d+)e[+-]?\d+$/i.test(s) ? +s : NaN;
  };
  // A tidy wavelength inside band i: mantissa 1–9 times a power of ten, kept clear of the band edges.
  TT.spTidy = i => {
    const b = TT.SP_BANDS[i], lo = Math.log10(b.min || 1e-14), hi = Math.log10(b.max === Infinity ? 1e3 : b.max);
    let lam; do { const e = TT.rint(Math.floor(lo), Math.ceil(hi)); lam = TT.rint(1, 9) * 10 ** e; lam = +lam.toPrecision(1); } while (TT.spRegion(lam) !== b || TT.spRegion(lam * 1.25) !== b || TT.spRegion(lam / 1.25) !== b);
    return lam;
  };
  // ---- Challenge: lv 1 Easy (uses, order, plain numbers), 2 Medium (unchanged), 3 Hard (multi-step / in glass / concepts).
  // Returns {q, ans, ok, hint, k, p} plus choices (ans = index) or ask (ans = number, 2% tolerance).
  TT.spMakeQ = lv => {
    const B = TT.SP_BANDS, S = TT.spSci, c = TT.SP_C, P = TT.pick, R = TT.rint, region = B.map(x => x.short);
    const num = (k, q, ask, ans, unit, how, p) => ({ k, q, ask, ans, p, ok: `Correct: ${ask} = ${S(ans, 2)} ${unit}. ${how}`, hint: `Not yet. ${how} Write powers of ten like 10^-7.` });
    if (lv === 1) {
      const k = P(['use', 'order', 'radio']);
      if (k === 'use') { const i = R(0, 6), use = B[i].use.split(',')[0]; return { k, q: `Which region of the EM spectrum is used for: ${use.toLowerCase()}?`, choices: region, ans: i, ok: `Correct: ${B[i].name}.`, hint: 'Not yet. Look at the uses listed for each region above.' }; }
      if (k === 'order') { const [i, j] = TT.shuffle([0, 1, 2, 3, 4, 5, 6]), hiF = Math.max(i, j); return { k, q: `Which has the higher frequency: ${B[i].name.toLowerCase()} or ${B[j].name.toLowerCase()}?`, choices: [B[i].short, B[j].short], ans: hiF === i ? 0 : 1, ok: `Correct: ${B[hiF].name} is further towards gamma, so it has the shorter wavelength and higher frequency.`, hint: 'Not yet. The order is radio, microwaves, infrared, visible, UV, X-rays, gamma: frequency rises along it.' }; }
      const lam = P([1, 2, 3, 5, 10, 100]);
      return num(k, `A radio wave has wavelength ${lam} m. Find its frequency in Hz (c = 3.0 × 10⁸ m/s).`, 'f', c / lam, 'Hz', `f = c ÷ λ = 3.0 × 10⁸ ÷ ${lam}.`, { lam });
    }
    if (lv === 2) {
      const i = R(0, 6), b = B[i], k = R(0, 2), lam = TT.spTidy(i);
      if (k === 2) return { k: 'region', q: `An EM wave has frequency ${S(TT.spFreq(lam), 1)} Hz. Which region is it in?`, choices: region, ans: i, ok: `Correct: λ = c ÷ f = ${S(lam)} m, which is ${b.name}.`, hint: 'Not yet. Find λ = c ÷ f first, then place it on the scale.' };
      const ask = k ? 'λ' : 'f', given = k ? TT.spFreq(lam) : lam, ans = k ? lam : TT.spFreq(lam);
      return { k: ask, ask, ans, q: k ? `${b.name} with frequency ${S(given)} Hz. Find its wavelength in m.` : `${b.name} with wavelength ${S(given)} m. Find its frequency in Hz.`, ok: `Correct: ${ask} = ${S(ans)} ${k ? 'm' : 'Hz'}.`, hint: `Not yet. Use ${k ? 'λ = c ÷ f' : 'f = c ÷ λ'} with c = 3.0 × 10⁸ m/s. Write powers of ten like 10^-7.` };
    }
    const k = P(['time', 'glass', 'ratio', 'period', 'concept']);
    if (k === 'time') { const [what, d] = P([['a geostationary satellite 3.6 × 10⁷ m above the ground', 3.6e7], ['the Moon, 3.84 × 10⁸ m away', 3.84e8], ['the Sun, 1.5 × 10¹¹ m away', 1.5e11], ['a GPS satellite 2.0 × 10⁷ m away', 2.0e7]]); return num(k, `A signal is sent to ${what}, which reflects it straight back. How long, in s, after sending is the echo received?`, 't', 2 * d / c, 's', `The signal goes there and back: t = 2d ÷ c = 2 × ${S(d, 2)} ÷ 3.0 × 10⁸.`, { d }); }
    if (k === 'glass') { const [m, v] = P([['glass', 2.0e8], ['water', 2.25e8]]), f = R(4, 7) * 1e14; return num(k, `Light of frequency ${S(f)} Hz passes from air into ${m}, where it travels at ${S(v, 2)} m/s. Find its wavelength in the ${m}, in m.`, 'λ', v / f, 'm', `The frequency does not change, only the speed: λ = v ÷ f = ${S(v, 2)} ÷ ${S(f)}.`, { f, v }); }
    if (k === 'ratio') { const a = R(0, 1), b = R(3, 5), la = TT.spTidy(a), lb = TT.spTidy(b), fa = TT.spParse(S(c / la)), fb = TT.spParse(S(c / lb)); return num(k, `${B[a].name} have frequency ${S(fa)} Hz and ${B[b].name.toLowerCase()} have frequency ${S(fb)} Hz. How many times longer is the wavelength of the ${B[a].name.toLowerCase()}?`, 'ratio', fb / fa, '', `λ = c ÷ f, so the ratio of wavelengths is the inverse ratio of frequencies: ${S(fb)} ÷ ${S(fa)}.`, { fa, fb }); }
    if (k === 'period') { const i = R(1, 5), lam = TT.spTidy(i), T = TT.spParse(S(lam / c, 1)); return { k, p: { T }, q: `An EM wave has a period of ${S(T, 1)} s. Which region is it in?`, choices: region, ans: i, ok: `Correct: f = 1/T = ${S(1 / T)} Hz and λ = c ÷ f = ${S(c * T)} m, which is ${B[i].name}.`, hint: 'Not yet. Find f = 1/T, then λ = c ÷ f, then place it on the scale.' }; }
    const [q, choices, ans, why] = P([
      ['Which of these is the same for every EM wave in a vacuum?', ['Speed', 'Frequency', 'Wavelength', 'Energy'], 0, 'All EM waves travel at 3.0 × 10⁸ m/s in a vacuum.'],
      ['Light passes from air into glass. Which quantity stays the same?', ['Frequency', 'Speed', 'Wavelength', 'Direction'], 0, 'The source sets the frequency; the speed and wavelength both fall in glass.'],
      ['Which region has the lowest frequency that can still ionise atoms?', ['Ultraviolet', 'Visible', 'Infrared', 'Gamma'], 0, 'Ultraviolet (at high frequencies), X-rays and gamma are ionising; UV has the lowest frequency of the three.'],
      ['Why are X-rays, not visible light, used to image bones?', ['They pass through soft tissue but are absorbed by bone', 'They travel faster than light', 'They have a longer wavelength', 'They are not ionising'], 0, 'X-rays pass through flesh but bone absorbs more of them, leaving a shadow.']]);
    const order = TT.shuffle(choices.map((_, j) => j));
    return { k, q, choices: order.map(j => choices[j]), ans: order.indexOf(ans), ok: 'Correct. ' + why, hint: 'Not yet. Try another option.' };
  };
  TT.spCheck = (Q, v) => Q.choices ? +v === Q.ans : Math.abs(TT.spParse(v) / Q.ans - 1) < 0.02;
  // Approximate colour of visible light (380–750 nm) for the animated wave.
  TT.spHue = nm => {
    const h = nm < 440 ? 270 - (nm - 380) / 60 * 30 : nm < 490 ? 240 - (nm - 440) / 50 * 50 : nm < 510 ? 190 - (nm - 490) / 20 * 50 : nm < 580 ? 140 - (nm - 510) / 70 * 85 : nm < 645 ? 55 - (nm - 580) / 65 * 50 : 0;
    return `hsl(${Math.max(0, h).toFixed(0)} 85% 48%)`;
  };

  TT.tools.spectrum = {
    name: 'Electromagnetic spectrum', subject: 'Physics', level: 'Sec 3–4',
    blurb: 'Slide along the seven EM regions, watch the wave shorten as frequency rises, see each region’s uses and dangers, and use v = fλ with c = 3.0 × 10⁸ m/s.',
    mount(el) {
      const still = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const L0 = 4, L1 = -14, X0 = 30, X1 = 690, X = lg => X0 + (L0 - lg) / (L0 - L1) * (X1 - X0), LG = x => L0 - (x - X0) / (X1 - X0) * (L0 - L1);
      const sup = e => '10' + String(e).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
      let lg = Math.log10(5e-7), mode = 'lam', phase = 0, drag = false;
      el.innerHTML = `<style>
        .sp-svg{width:100%;display:block;border:1px solid var(--line);border-radius:18px;background:linear-gradient(#fdfdff,#f2f4f9);touch-action:none;user-select:none}
        .sp-svg text{font:700 12px Nunito,system-ui,sans-serif;fill:#16181f}.sp-svg .sp-dim{opacity:.6;font-weight:600}
        .sp-svg .sp-hit{cursor:ew-resize}
        .sp-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.sp-sw{width:18px;height:18px;border-radius:6px;border:1px solid rgba(22,24,31,.25)}
        .sp-tag{font-size:13px;font-weight:800;border-radius:999px;padding:2px 10px;background:#fde8ef;color:#b8235a}.sp-tag.sp-safe{background:#e6f4ec;color:#0b7a4b}
        .sp-range{width:100%}
      </style>
      <div class="split">
        <div><svg id="sp-s" class="sp-svg" viewBox="0 0 720 330" role="img" aria-label="The electromagnetic spectrum with wavelength and frequency scales and an animated wave"></svg>
          <label for="sp-r">Move along the spectrum (wavelength)</label><input type="range" id="sp-r" class="sp-range" min="${-L0}" max="${-L1}" step="0.01">
          <div class="chips" role="group" aria-label="Jump to a region">${TT.SP_BANDS.map((b, i) => `<button class="chip" data-j="${i}">${b.short}</button>`).join('')}</div></div>
        <div class="panel">
          <div class="card" id="sp-c" aria-live="polite"></div>
          <div class="card"><b>v = fλ calculator</b> <span class="note">c = 3.0 × 10⁸ m/s for every EM wave</span>
            <div class="seg" role="group" aria-label="What you know">${[['lam', 'I know λ (m)'], ['f', 'I know f (Hz)']].map(([k, t]) => `<button data-m="${k}">${t}</button>`).join('')}</div>
            <label for="sp-in" id="sp-inl">Wavelength λ in m (e.g. 5 × 10^-7)</label><input id="sp-in" autocomplete="off" value="5 × 10^-7">
            <ol class="steps" id="sp-w"></ol></div>
          <div class="card"><b>Challenge</b><p id="sp-q">Press New challenge.</p><div id="sp-qa"></div>
            <div class="row"><button class="pri" id="sp-new">New challenge</button>${TT.levelSel('sp')}</div><p id="sp-res" aria-live="polite"></p></div>
          <ul class="facts"><li>All EM waves are transverse, need no medium and travel at 3.0 × 10⁸ m/s in a vacuum.</li><li>Going from radio to gamma: wavelength decreases, frequency and energy increase.</li><li>UV (high frequency), X-rays and gamma rays are ionising.</li></ul>
        </div></div>`;
      const $ = id => el.querySelector('#' + id), svg = $('sp-s');
      const colourAt = l => { const b = TT.spRegion(10 ** l); return b?.short === 'Visible' ? TT.spHue(10 ** l * 1e9) : b ? b.c[1] : '#16181f'; };
      // Static part: bands and both scales.
      let stat = `<defs><linearGradient id="sp-vis" x1="0" x2="1"><stop offset="0" stop-color="#e03131"/><stop offset=".3" stop-color="#f59f00"/><stop offset=".5" stop-color="#2f9e44"/><stop offset=".75" stop-color="#1c7ed6"/><stop offset="1" stop-color="#7048e8"/></linearGradient>
        ${TT.SP_BANDS.map((b, i) => `<linearGradient id="sp-b${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${b.c[0]}"/><stop offset="1" stop-color="${b.c[1]}"/></linearGradient>`).join('')}
        <filter id="sp-sh" x="-20%" y="-40%" width="140%" height="180%"><feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-color="#16181f" flood-opacity=".2"/></filter>
        <clipPath id="sp-clip"><rect x="30" y="176" width="660" height="118" rx="12"/></clipPath></defs>
        <text x="${X0}" y="20" class="sp-dim">Wavelength λ / m — longer</text><text x="${X1}" y="20" class="sp-dim" text-anchor="end">shorter</text>`;
      for (let e = L0; e >= L1; e -= 2) stat += `<line x1="${X(e)}" y1="44" x2="${X(e)}" y2="56" stroke="#16181f"/><text x="${X(e)}" y="38" text-anchor="middle">${e === 0 ? '1' : sup(e)}</text>`;
      stat += `<line x1="${X0}" y1="56" x2="${X1}" y2="56" stroke="#16181f" opacity=".4"/><g filter="url(#sp-sh)">`;
      TT.SP_BANDS.forEach((b, i) => {
        const xa = X(Math.min(L0, Math.log10(b.max === Infinity ? 1e9 : b.max))), xb = X(Math.max(L1, b.min ? Math.log10(b.min) : -99)), vis = b.short === 'Visible';
        stat += `<rect x="${xa}" y="62" width="${xb - xa}" height="52" fill="${vis ? 'url(#sp-vis)' : `url(#sp-b${i})`}" ${i === 0 ? 'rx="10"' : i === 6 ? 'rx="10"' : ''}/>`;
        if (!vis) stat += `<text x="${(xa + xb) / 2}" y="93" text-anchor="middle" style="fill:${i >= 4 ? '#fff' : '#16181f'}">${b.short}</text>`;
        else stat += `<path d="M${(xa + xb) / 2} 62 V52" stroke="#16181f"/>`;
      });
      stat += `</g><line x1="${X0}" y1="124" x2="${X1}" y2="124" stroke="#16181f" opacity=".4"/>`;
      // Frequency ticks: f = c/λ, so log f = log c − log λ.
      for (let n = 6; n <= 22; n += 2) { const x = X(Math.log10(TT.SP_C) - n); if (x >= X0 && x <= X1) stat += `<line x1="${x}" y1="124" x2="${x}" y2="134" stroke="#16181f"/><text x="${x}" y="148" text-anchor="middle">${sup(n)}</text>`; }
      stat += `<text x="${X0}" y="166" class="sp-dim">Frequency f / Hz — lower</text><text x="${X1}" y="166" class="sp-dim" text-anchor="end">higher (more energy)</text>
        <rect x="30" y="176" width="660" height="118" rx="12" fill="#fff" stroke="#d5d9e3"/>`;
      const draw = () => {
        const lam = 10 ** lg, b = TT.spRegion(lam), x = X(lg), col = colourAt(lg);
        // On-screen wavelength shrinks smoothly from 300 px (longest) to 7 px (shortest).
        const t = (L0 - lg) / (L0 - L1), pw = 300 * (7 / 300) ** t, amp = 34, mid = 235;
        let d = ''; for (let px = 30; px <= 690; px += Math.max(1, Math.min(4, pw / 10))) d += (d ? 'L' : 'M') + px.toFixed(1) + ' ' + (mid - amp * Math.sin(2 * Math.PI * (px - phase) / pw)).toFixed(1);
        svg.innerHTML = stat + `<g clip-path="url(#sp-clip)"><line x1="30" y1="${mid}" x2="690" y2="${mid}" stroke="#16181f" opacity=".12"/><path d="${d}" fill="none" stroke="${col}" stroke-width="3" stroke-linejoin="round"/></g>
          ${pw > 40 ? `<path d="M${120} 196 h${pw.toFixed(1)}" stroke="#16181f" stroke-width="1.5"/><path d="M120 191 v10 M${(120 + pw).toFixed(1)} 191 v10" stroke="#16181f" stroke-width="1.5"/><text x="${120 + pw / 2}" y="190" text-anchor="middle">λ</text>` : ''}
          <text x="44" y="286" class="sp-dim">wave drawn to a sliding scale; it moves at the same speed in every region</text>
          <line x1="${x}" y1="58" x2="${x}" y2="130" stroke="#16181f" stroke-width="2.5"/><circle cx="${x}" cy="62" r="9" fill="#fff" stroke="#16181f" stroke-width="2.5" filter="url(#sp-sh)"/>
          <rect class="sp-hit" x="${X0}" y="26" width="${X1 - X0}" height="128" fill="transparent"/>`;
        return b;
      };
      const info = () => {
        const lam = 10 ** lg, b = TT.spRegion(lam), i = TT.SP_BANDS.indexOf(b), ion = i >= 5 || (i === 4 && lam < 1e-7);
        $('sp-r').value = -lg; // slider runs left to right like the picture: long to short wavelength
        el.querySelectorAll('[data-j]').forEach(x => x.setAttribute('aria-pressed', +x.dataset.j === i));
        $('sp-c').innerHTML = `<div class="sp-head"><span class="sp-sw" style="background:${b.short === 'Visible' ? 'linear-gradient(90deg,#e03131,#f59f00,#2f9e44,#1c7ed6,#7048e8)' : b.c[1]}"></span><b style="font-size:22px">${b.name}</b><span class="sp-tag ${ion ? '' : 'sp-safe'}">${ion ? 'ionising' : 'non-ionising'}</span></div>
          <ul class="facts"><li>Here: λ = ${TT.spSci(lam)} m, f = c ÷ λ = ${TT.spSci(TT.spFreq(lam))} Hz</li>
          <li>Region: λ ${b.max === Infinity ? 'above ' + TT.spSci(b.min, 0) : b.min ? `from ${TT.spSci(b.min, 0)} to ${TT.spSci(b.max, 0)}` : 'below ' + TT.spSci(b.max, 0)} m (boundaries are approximate); waves about the size of ${b.size}</li>
          <li><b>Uses:</b> ${b.use}</li><li><b class="bad">Dangers:</b> ${b.danger}</li></ul>`;
      };
      const set = l => { lg = Math.max(L1, Math.min(L0, l)); info(); draw(); };
      $('sp-r').oninput = e => set(-e.target.value);
      el.querySelectorAll('[data-j]').forEach(x => x.onclick = () => { const b = TT.SP_BANDS[+x.dataset.j]; set(b.short === 'Radio' ? 1 : b.short === 'Gamma' ? -12 : (Math.log10(b.min) + Math.log10(b.max)) / 2); });
      const toLg = e => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return LG(p.matrixTransform(svg.getScreenCTM().inverse()).x); };
      svg.addEventListener('pointerdown', e => { if (!e.target.closest('.sp-hit')) return; drag = true; svg.setPointerCapture(e.pointerId); set(toLg(e)); });
      svg.addEventListener('pointermove', e => { if (drag) set(toLg(e)); });
      svg.addEventListener('pointerup', () => { drag = false; }); svg.addEventListener('pointercancel', () => { drag = false; });

      const calc = () => {
        const v = TT.spParse($('sp-in').value), w = $('sp-w');
        el.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === mode));
        $('sp-inl').textContent = mode === 'lam' ? 'Wavelength λ in m (e.g. 5 × 10^-7)' : 'Frequency f in Hz (e.g. 1 × 10^18)';
        if (!(v > 0)) { w.innerHTML = '<li>Type a positive number, such as 3 × 10^-2 or 3e-2.</li>'; return; }
        const lam = mode === 'lam' ? v : TT.spWavelength(v), f = mode === 'lam' ? TT.spFreq(v) : v, b = TT.spRegion(lam);
        w.innerHTML = (mode === 'lam' ? [`v = fλ, so f = c ÷ λ`, `f = 3.0 × 10⁸ ÷ ${TT.spSci(v, 2)}`, `<b>f = ${TT.spSci(f, 2)} Hz</b>`] : [`v = fλ, so λ = c ÷ f`, `λ = 3.0 × 10⁸ ÷ ${TT.spSci(v, 2)}`, `<b>λ = ${TT.spSci(lam, 2)} m</b>`]).map(x => `<li>${x}</li>`).join('') + `<li>That is in the <b>${b.name}</b> region. <button id="sp-go">Show it</button></li>`;
        $('sp-go').onclick = () => set(Math.log10(lam));
      };
      $('sp-in').oninput = calc;
      el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { if (b.dataset.m === mode) return; mode = b.dataset.m; const v = TT.spParse($('sp-in').value); if (v > 0) $('sp-in').value = TT.spSci(TT.SP_C / v, 2); calc(); });

      $('sp-new').onclick = () => {
        const Q = TT.spMakeQ(TT.level('sp')), res = $('sp-res');
        const mark = v => { const ok = TT.spCheck(Q, v); res.className = ok ? 'ok' : 'bad'; res.textContent = ok ? Q.ok : Q.hint; };
        $('sp-q').textContent = Q.q; res.textContent = '';
        if (Q.choices) {
          $('sp-qa').innerHTML = `<div class="row">${Q.choices.map((x, j) => `<button data-o="${j}">${TT.esc(x)}</button>`).join('')}</div>`;
          $('sp-qa').querySelectorAll('[data-o]').forEach(x => x.onclick = () => mark(x.dataset.o));
          return;
        }
        $('sp-qa').innerHTML = `<label for="sp-a">${TT.esc(Q.ask)} = (e.g. 2 × 10^5)</label><input id="sp-a" autocomplete="off"><div class="row"><button id="sp-chk">Check</button></div>`;
        $('sp-chk').onclick = () => mark($('sp-a').value);
      };

      info(); calc(); draw();
      if (!still) { let last = 0; const go = now => { if (!el.isConnected) return; phase += 60 * Math.min(0.05, (now - (last || now)) / 1000); last = now; draw(); requestAnimationFrame(go); }; requestAnimationFrame(go); }
    }
  };

  // Printable worksheet question (worksheet.js): choice questions keep their options; number answers take the result line, then the working.
  TT.qmakers.spectrum = { make: lv => { const c = TT.spMakeQ(lv); if (c.choices) return { q: c.q, a: c.choices[c.ans], choices: c.choices };
    const [r, ...w] = c.ok.replace(/^Correct[.:]?\s*/, '').split('. '); return { q: c.q, a: w.length ? `${r} — ${w.join('. ')}` : r }; } };
})(globalThis.TT = globalThis.TT || {});
