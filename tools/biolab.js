(TT => {
  // ---------- Pure logic (tested in checks/biolab.js) ----------
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const BL = TT.bl = {};
  // Benedict's colour scale, from no reducing sugar (0) to a lot (4). It is only semi-quantitative.
  BL.BEN = [['blue', '#2f78d0', 'none'], ['green', '#5ea53a', 'a trace'], ['yellow', '#e2c32b', 'a small amount'], ['orange', '#e5832a', 'a moderate amount'], ['brick-red', '#a8331c', 'a large amount']];
  // s = starch, r = reducing sugar level 0–4, p = protein, f = fat. look = colour of the sample in water.
  BL.FOODS = {
    starch: { name: 'Starch suspension', look: '#f1f0e8', s: 1 },
    glucose: { name: 'Glucose solution (1%)', look: '#eef6fb', r: 4 },
    dglucose: { name: 'Dilute glucose (0.1%)', look: '#eef6fb', r: 2 },
    sucrose: { name: 'Sucrose solution', look: '#eef6fb' },
    albumen: { name: 'Egg white', look: '#efedd5', p: 1 },
    oil: { name: 'Cooking oil', look: '#f0d264', f: 1 },
    milk: { name: 'Milk', look: '#faf9f2', r: 3, p: 1, f: 1 },
    juice: { name: 'Apple juice', look: '#efd98d', r: 4 },
    bread: { name: 'Bread', look: '#ede1c3', s: 1, r: 1, p: 1 },
    potato: { name: 'Potato', look: '#eee7cc', s: 1 },
    peanut: { name: 'Peanut', look: '#e7d0a3', p: 1, f: 1 },
    water: { name: 'Distilled water (control)', look: '#eef6fb' },
  };
  BL.benedictColour = level => {
    const l = clamp(Math.round(+level || 0), 0, 4), [name, colour, amount] = BL.BEN[l];
    return { level: l, name, colour, amount, ppt: l > 0, obs: l ? `blue → ${name} precipitate` : 'remains blue, no precipitate' };
  };
  BL.foodTest = (sample, test) => {
    const f = typeof sample === 'string' ? BL.FOODS[sample] : sample;
    if (!f) throw new Error('unknown food ' + sample);
    if (test === 'iodine') return f.s ? { colour: '#1c1d3c', positive: true, obs: 'brown → blue-black', short: 'blue-black' } : { colour: '#b3661e', positive: false, obs: 'remains brown', short: 'brown' };
    if (test === 'benedict') { const b = BL.benedictColour(f.r); return { colour: b.colour, positive: b.ppt, obs: b.obs, short: b.ppt ? b.name + ' ppt' : 'blue', level: b.level }; }
    if (test === 'biuret') return f.p ? { colour: '#7a3f9d', positive: true, obs: 'blue → violet (purple)', short: 'violet' } : { colour: '#3f7fd2', positive: false, obs: 'remains blue', short: 'blue' };
    if (test === 'ethanol') return f.f ? { colour: '#f6f5ef', positive: true, obs: 'cloudy white emulsion forms', short: 'cloudy white emulsion', emul: 1 } : { colour: '#e9f3f8', positive: false, obs: 'remains clear', short: 'clear', emul: 0 };
    throw new Error('unknown test ' + test);
  };
  // Salivary amylase: activity doubles every 10 °C up to the optimum (40 °C), then falls steeply as it denatures.
  BL.AMY_OPT_T = 40; BL.AMY_OPT_PH = 7;
  BL.amylaseRate = (tempC, pH = 7) => (tempC <= 40 ? 2 ** ((tempC - 40) / 10) : Math.exp(-(((tempC - 40) / 9) ** 2))) * Math.exp(-(((pH - 7) / 1.6) ** 2));
  // Seconds until the iodine stays brown; Infinity when the starch is still there after 20 min (enzyme denatured or far too slow).
  BL.amylaseTime = (tempC, pH = 7) => { const s = 60 / BL.amylaseRate(tempC, pH); return s > 1200 ? Infinity : Math.round(s); };
  // % change in mass of a potato strip; positive gains water. Zero where the solution matches the cell sap.
  BL.osmosisChange = (conc, sapConc = 0.3) => 30 * Math.tanh(1.6 * (sapConc - conc));
  // Where a graph of [x, y] points crosses y = 0 (straight lines between points), or null.
  BL.noChange = pts => {
    const p = [...pts].sort((a, b) => a[0] - b[0]);
    for (let i = 0; i + 1 < p.length; i++) { const [x0, y0] = p[i], [x1, y1] = p[i + 1]; if (y0 === 0) return x0; if (y0 * y1 < 0) return x0 + (x1 - x0) * y0 / (y0 - y1); }
    return p.length && p[p.length - 1][1] === 0 ? p[p.length - 1][0] : null;
  };
  // Bubbles per minute from pondweed. Light intensity ∝ 1/d²; at close range something else (CO₂, temperature) limits.
  BL.bubbleRate = distanceCm => { if (!(distanceCm > 0)) return 0; const I = (10 / distanceCm) ** 2; return 48 * I / (I + 0.6); };
  // Water uptake in mm³ per minute: volume of the capillary the bubble moved along (π r² × distance) ÷ time.
  BL.potometerRate = (distance, minutes, radius) => minutes > 0 ? Math.PI * radius ** 2 * distance / minutes : 0;
  // Bubble movement in mm per minute for the bench potometer.
  BL.potoDistance = ({ wind = false, light = true, humid = false } = {}) => 4 * (wind ? 2 : 1) * (light ? 1.5 : 0.4) * (humid ? 0.35 : 1);
  // Hydrogencarbonate indicator: net CO₂ released (+) or taken in (−).
  BL.indicator = net => net > 0 ? { name: 'yellow', colour: '#e8c12c', co2: 'more CO₂ than air' } : net < 0 ? { name: 'purple', colour: '#7d2f8e', co2: 'less CO₂ than air' } : { name: 'red', colour: '#d4493a', co2: 'same as air' };
  BL.leafStarch = ({ chlorophyll, light }) => !!(chlorophyll && light);

  // ---------- Drawing helpers (SVG strings) ----------
  let uid = 0, kp = 'bl-k';
  const hx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const mix = (a, b, u) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * clamp(u, 0, 1)).toString(16).padStart(2, '0')).join(''); };
  const lerp = (a, b, u) => a + (b - a) * u;
  // Negative delay from the clock, so CSS loops (steam, flame) carry on smoothly when the SVG is redrawn every frame.
  const ph = (dur, off = 0) => `animation-delay:-${(((performance.now() / 1000 - off) % dur + dur) % dur).toFixed(3)}s`;
  const ease = u => u < .5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2;
  const benAt = u => { const i = Math.min(3, Math.floor(u)); return mix(BL.BEN[i][1], BL.BEN[i + 1][1], u - i); }; // u in 0–4
  const T = (x, y, s, o = '') => `<text class="bl-t" x="${x}" y="${y}" ${o}>${s}</text>`;
  const BENCH = `<rect width="560" height="300" fill="url(#bl-wall)"/><rect y="300" width="560" height="40" fill="url(#bl-top)"/><rect y="298" width="560" height="3" fill="#97a3b0"/>`;
  // A test tube: liquid clipped to the glass, optional precipitate, emulsion, and things inside (o.inside).
  const tube = (x, y, o = {}) => {
    const w = o.w || 32, h = o.h || 150, r = w / 2, k = kp + uid++, f = o.f || 0, ty = y + h - 3 - (h - 14) * f;
    x += o.dx || 0;
    const inner = `M${x + 2} ${y} V${y + h - r} A${r - 2} ${r - 2} 0 0 0 ${x + w - 2} ${y + h - r} V${y}Z`;
    let s = `<clipPath id="${k}"><path d="${inner}"/></clipPath><path d="${inner}" fill="url(#bl-glass)"/><g clip-path="url(#${k})">`;
    if (f > 0) {
      s += `<rect x="${x}" y="${ty}" width="${w}" height="${h}" fill="${o.c}" fill-opacity="${o.op ?? .93}"/>`;
      if (o.ppt) s += `<rect x="${x}" y="${y + h - (r + 8) * o.ppt}" width="${w}" height="${r + 10}" fill="${o.pc}"/><rect x="${x}" y="${y + h - (r + 8) * o.ppt}" width="${w}" height="${r + 10}" fill="url(#bl-grain)"/>`;
      if (o.emul) s += `<rect x="${x}" y="${ty}" width="${w}" height="${h}" fill="url(#bl-emul)" opacity="${o.emul}"/>`;
      s += `<ellipse cx="${x + r}" cy="${ty}" rx="${r - 2}" ry="2.2" fill="#fff" opacity=".5"/>`;
    }
    s += (o.inside || '') + `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#bl-shine)"/></g>`;
    s += `<path d="M${x} ${y} V${y + h - r} A${r} ${r} 0 0 0 ${x + w} ${y + h - r} V${y}" fill="none" stroke="#748191" stroke-width="1.6"/><rect x="${x - 3}" y="${y - 3}" width="${w + 6}" height="5" rx="2.5" fill="#eef2f6" stroke="#748191" stroke-width="1.2"/>`;
    if (o.bung) s += `<path d="M${x - 1} ${y - 14} h${w + 2} l-3 18 h${-w + 4}z" fill="#3a3f47"/>`;
    if (o.label) s += T(x + r, y - (o.bung ? 20 : 10), o.label, 'text-anchor="middle"');
    return s;
  };
  const beaker = (x, y, w, h, c, f, o = {}) => {
    const k = kp + uid++, ty = y + h - (h - 6) * f;
    let s = `<clipPath id="${k}"><rect x="${x + 2}" y="${y}" width="${w - 4}" height="${h - 2}" rx="5"/></clipPath><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="url(#bl-glass)"/>`;
    s += `<g clip-path="url(#${k})"><rect x="${x}" y="${ty}" width="${w}" height="${h}" fill="${c}" fill-opacity="${o.op ?? .75}"/><path d="M${x} ${ty} h${w}" stroke="#fff" stroke-width="2" opacity=".7"/>${o.inside || ''}<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#bl-shine)"/></g>`;
    for (let i = 1; i < 4; i++) s += `<path d="M${x + w - 14} ${y + h - i * h / 4} h9" stroke="#748191" stroke-width="1"/>`;
    s += `<path d="M${x - 4} ${y - 4} q4 0 4 6 V${y + h - 6} q0 6 6 6 H${x + w - 6} q6 0 6 -6 V${y}" fill="none" stroke="#748191" stroke-width="1.8"/>`;
    if (o.label) s += T(x + w / 2, y + h + 16, o.label, 'text-anchor="middle"');
    return s;
  };
  const bathBack = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="url(#bl-steel)" stroke="#5f6b78" stroke-width="1.5"/><rect x="${x + 7}" y="${y + 7}" width="${w - 14}" height="${h - 14}" rx="4" fill="#e1ebf2"/>`;
  const bathFront = (x, y, w, h, lcd, o = {}) => {
    const wy = y + 26;
    let s = `<rect x="${x + 7}" y="${wy}" width="${w - 14}" height="${h - 33}" fill="url(#bl-wat)" opacity=".78"/><path d="M${x + 7} ${wy} h${w - 14}" stroke="#fff" stroke-width="2" opacity=".85"/>`;
    if (o.boil) for (let i = 0; i < 7; i++) s += `<circle class="bl-boil" style="${ph(1.9, i * .29)}" cx="${(x + 16 + i * (w - 32) / 6).toFixed(1)}" cy="${y + h - 14}" r="2.6" fill="#fff"/>`;
    if (o.steam) for (let i = 0; i < 3; i++) s += `<path class="bl-steam" style="${ph(2.4, i * .8)}" d="M${x + w * (.25 + i * .25)} ${y + 2} c7 -7 -7 -13 0 -21" fill="none" stroke="#aebdcc" stroke-width="3" stroke-linecap="round"/>`;
    s += `<rect x="${x + w / 2 - 34}" y="${y + h - 3}" width="68" height="20" rx="4" fill="#1d2833"/><text class="bl-lcd" x="${x + w / 2}" y="${y + h + 11}" text-anchor="middle">${lcd}</text>`;
    if (o.label) s += T(x + w / 2, y - 8, o.label, 'text-anchor="middle"');
    return s;
  };
  const dropper = (x, y, c = '#b3661e') => `<g filter="url(#bl-sh)"><path d="M${x - 6} ${y - 62} v-14 a6 8 0 0 1 12 0 v14z" fill="#2c3038"/><rect x="${x - 4}" y="${y - 62}" width="8" height="54" rx="2" fill="url(#bl-glass)" stroke="#748191"/><rect x="${x - 3}" y="${y - 38}" width="6" height="30" fill="${c}" opacity=".85"/><path d="M${x - 4} ${y - 9} L${x - 1.4} ${y} H${x + 1.4} L${x + 4} ${y - 9}" fill="${c}" stroke="#748191"/></g>`;
  const drop = (x, y, c) => `<path d="M${x} ${y - 6} C${x + 4} ${y} ${x + 4} ${y + 4} ${x} ${y + 4} C${x - 4} ${y + 4} ${x - 4} ${y} ${x} ${y - 6}Z" fill="${c}"/>`;
  const bunsen = (x, on) => `<rect x="${x - 26}" y="290" width="52" height="10" rx="4" fill="url(#bl-steel)" stroke="#5f6b78"/><rect x="${x - 7}" y="232" width="14" height="60" fill="url(#bl-steel)" stroke="#5f6b78"/><rect x="${x - 9}" y="270" width="18" height="9" rx="2" fill="#4b5563"/><path d="M${x + 26} 294 h28" stroke="#e98b2a" stroke-width="5" stroke-linecap="round"/>`
    + (on ? `<g class="bl-flk" style="${ph(.32)}"><path d="M${x} 186 C${x + 13} 204 ${x + 11} 226 ${x} 232 C${x - 11} 226 ${x - 13} 204 ${x} 186Z" fill="url(#bl-flame)" opacity=".85"/><path d="M${x} 206 C${x + 6} 216 ${x + 5} 228 ${x} 232 C${x - 5} 228 ${x - 6} 216 ${x} 206Z" fill="#2f7bf0" opacity=".9"/></g>` : '');
  const clock = (x, y, txt) => `<g><rect x="${x}" y="${y}" width="96" height="34" rx="9" fill="#1d2833"/><circle cx="${x + 17}" cy="${y + 17}" r="9" fill="none" stroke="#7dffb0" stroke-width="2"/><path d="M${x + 17} ${y + 17} v-6" stroke="#7dffb0" stroke-width="2"/><text class="bl-lcd" x="${x + 58}" y="${y + 22}" text-anchor="middle" style="font-size:14px">${txt}</text></g>`;
  const mmss = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
  const sw = c => `<span class="bl-sw" style="background:${c}"></span>`;
  // Elodea: a stem with whorls of small leaves.
  const weed = (x, y0, y1) => { let s = `<path d="M${x} ${y0} C${x - 4} ${lerp(y0, y1, .4)} ${x + 4} ${lerp(y0, y1, .7)} ${x} ${y1}" stroke="#2f6b2a" stroke-width="2.5" fill="none"/>`; for (let y = y0 - 8; y > y1 + 4; y -= 11) s += [-1, 1].map(d => `<ellipse cx="${x + d * 6}" cy="${y}" rx="6.5" ry="2.4" transform="rotate(${d * -25} ${x + d * 6} ${y})" fill="#3f8f3a"/>`).join(''); return s; };

  const DEFS = `<defs>
    <linearGradient id="bl-wall" x2="0" y2="1"><stop offset="0" stop-color="#fdfeff"/><stop offset="1" stop-color="#edf1f5"/></linearGradient>
    <linearGradient id="bl-top" x2="0" y2="1"><stop offset="0" stop-color="#cbd3dc"/><stop offset="1" stop-color="#a9b4c0"/></linearGradient>
    <linearGradient id="bl-glass" x2="1"><stop offset="0" stop-color="#dfe9f1" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity=".15"/><stop offset="1" stop-color="#d4e0ea" stop-opacity=".6"/></linearGradient>
    <linearGradient id="bl-shine" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".14" stop-color="#fff" stop-opacity=".7"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".78" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".16"/></linearGradient>
    <linearGradient id="bl-wat" x2="0" y2="1"><stop offset="0" stop-color="#cfe7f7"/><stop offset="1" stop-color="#86bde3"/></linearGradient>
    <linearGradient id="bl-steel" x2="1"><stop offset="0" stop-color="#9aa6b2"/><stop offset=".35" stop-color="#eef2f5"/><stop offset=".6" stop-color="#c3ccd5"/><stop offset="1" stop-color="#8793a0"/></linearGradient>
    <linearGradient id="bl-wood" x2="0" y2="1"><stop offset="0" stop-color="#d9a868"/><stop offset="1" stop-color="#a9763d"/></linearGradient>
    <linearGradient id="bl-potato" x2="1"><stop offset="0" stop-color="#e9d58f"/><stop offset=".4" stop-color="#fbf0c4"/><stop offset="1" stop-color="#dcc57c"/></linearGradient>
    <radialGradient id="bl-flame" cy=".8"><stop offset="0" stop-color="#bfe0ff"/><stop offset=".6" stop-color="#5aa0ff"/><stop offset="1" stop-color="#2a5fd0"/></radialGradient>
    <radialGradient id="bl-glow"><stop offset="0" stop-color="#fff6c4"/><stop offset=".5" stop-color="#ffd84d" stop-opacity=".6"/><stop offset="1" stop-color="#ffcc29" stop-opacity="0"/></radialGradient>
    <pattern id="bl-emul" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.3" fill="#c9ccd2"/><circle cx="5.5" cy="5" r=".9" fill="#d8dade"/></pattern>
    <pattern id="bl-grain" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r=".9" fill="#000" opacity=".22"/><circle cx="4" cy="3.6" r=".7" fill="#fff" opacity=".25"/></pattern>
    <filter id="bl-sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="1" dy="2" stdDeviation="1.6" flood-color="#1b2633" flood-opacity=".3"/></filter>
  </defs>`;

  const CSS = `
    .bl-root .chip,.bl-root button{min-height:44px}
    .bl-svg{width:100%;height:auto;display:block;background:#fff;border:1px solid var(--line);border-radius:16px;touch-action:manipulation}
    .bl-pick{display:flex;flex-wrap:wrap;gap:8px 18px;margin-bottom:12px}
    .bl-grp{display:flex;flex-wrap:wrap;align-items:center;gap:6px}
    .bl-grp>b{font-size:13px;text-transform:uppercase;letter-spacing:.05em;opacity:.7}
    .bl-t{font:700 11px Nunito,system-ui,sans-serif;fill:#1f2633}
    .bl-lcd{font:700 12px ui-monospace,Consolas,monospace;fill:#7dffb0}
    .bl-say{min-height:2.8em;font-weight:700;margin:8px 0}
    .bl-sw{display:inline-block;width:14px;height:14px;border-radius:4px;border:1px solid #0004;vertical-align:-2px;margin-right:6px}
    .bl-card p{margin:.35em 0}.bl-card summary{cursor:pointer;min-height:44px;display:flex;align-items:center}
    .bl-safe{border-left:4px solid var(--bad);padding-left:8px}
    .bl-mc{display:grid;gap:6px}.bl-mc button{text-align:left}
    .bl-scale{display:flex;flex-wrap:wrap;gap:4px;font-size:12px;margin:4px 0 8px}.bl-scale span{display:flex;align-items:center}
    .bl-flk{transform-box:fill-box;transform-origin:50% 100%;animation:bl-flk .16s infinite alternate}
    @keyframes bl-flk{to{transform:scaleY(.9) scaleX(1.06)}}
    .bl-steam{animation:bl-st 2.4s linear infinite;opacity:0}
    @keyframes bl-st{0%{opacity:0;transform:translateY(0)}30%{opacity:.7}100%{opacity:0;transform:translateY(-26px)}}
    .bl-boil{animation:bl-bo 1.9s ease-in infinite;opacity:0}
    @keyframes bl-bo{0%{opacity:.9;transform:translateY(0)}100%{opacity:0;transform:translateY(-70px)}}
    .bl-spin{transform-box:fill-box;transform-origin:center;animation:bl-spin .45s linear infinite}
    @keyframes bl-spin{to{transform:rotate(360deg)}}
    @media (prefers-reduced-motion:reduce){.bl-flk,.bl-steam,.bl-boil,.bl-spin{animation:none}.bl-steam{opacity:.45}}`;

  // Challenge questions: the first answer is the right one (they are shuffled on screen).
  const Q = {
    temp: [
      ['Why are the starch and amylase put in the water bath for 5 min before they are mixed?', ['So both are at the set temperature when the reaction starts', 'To denature the amylase', 'To dissolve the iodine', 'To make more maltose'], 'Otherwise the reaction would begin at room temperature and the time would not belong to the set temperature.'],
      ['Predict: at 70 °C, what happens to the drops on the spotting tile?', ['They stay blue-black: amylase is denatured', 'They turn brown faster than at 40 °C', 'They turn brick-red', 'They turn brown after about 60 s'], 'Above about 50 °C the active site loses its shape, so starch is never digested.'],
      ['Why is the reaction slow at 10 °C?', ['Molecules have less kinetic energy, so there are fewer effective collisions', 'Amylase is denatured by cold', 'Starch is a reducing sugar', 'Iodine does not work in cold water'], 'Cold slows the enzyme but does not denature it: warm it up and it works again.'],
      ['Why is the rate worked out as 1 ÷ time?', ['A shorter time means a faster reaction', 'Rate and time mean the same thing', 'To make the numbers bigger', 'Because the enzyme is used up'], 'Rate is inversely proportional to the time taken.'],
      ['Which is the best control for this experiment?', ['Boiled (denatured) amylase with starch', 'Amylase with no iodine', 'Starch at 40 °C with extra amylase', 'Iodine with water'], 'With boiled amylase the blue-black colour never disappears, showing it is the enzyme that digests the starch.'],
    ],
    ph: [
      ['Why is a buffer solution added to the mixture?', ['To keep the pH at the chosen value', 'To speed up the reaction', 'To supply the starch', 'To stop the reaction at the end'], 'A buffer resists changes in pH.'],
      ['Predict: at pH 2 (like the stomach), what happens?', ['The blue-black colour stays: amylase is denatured by the acid', 'The iodine turns brown at once', 'The reaction is fastest', 'Benedict’s solution turns brick-red'], 'This is why starch digestion by salivary amylase stops in the stomach.'],
      ['Which variable must be kept the same in every tube?', ['The temperature of the water bath', 'The pH', 'The time for the blue-black colour to disappear', 'The number of wells used'], 'pH is the variable you change; the time is what you measure.'],
      ['Why does a very high or very low pH slow amylase?', ['It changes the shape of the active site, so starch no longer fits', 'It kills the starch', 'It uses up the iodine', 'It lowers the temperature'], 'Extreme pH denatures the enzyme.'],
    ],
    potato: [
      ['Why is % change in mass used rather than the change in mass?', ['The strips start with different masses, so % change allows a fair comparison', 'It is easier to measure', 'Mass cannot be negative', 'Balances only show percentages'], '% change = (final − initial) ÷ initial × 100.'],
      ['Why does the strip in distilled water gain mass?', ['Water enters the cells by osmosis, from a dilute solution to a more concentrated one, through the partially permeable membrane', 'Sucrose enters the cells', 'The cells grow', 'Water is pulled in by the cell wall'], 'The water potential of pure water is higher than that of the cell sap.'],
      ['Why are the strips blotted dry before weighing?', ['To remove surface solution, which would add extra mass', 'To kill the cells', 'To stop osmosis', 'To make them lighter'], 'Only water inside the cells should be weighed.'],
      ['What happens to the cells in 1.0 mol/dm³ sucrose?', ['They lose water and become flaccid; the cytoplasm shrinks from the wall (plasmolysis)', 'They become turgid', 'They burst', 'Nothing happens'], 'Plant cells do not burst in water because the cell wall resists expansion.'],
    ],
    visking: [
      ['Why does glucose appear outside the tubing, but starch does not?', ['Glucose molecules are small enough to pass through the pores; starch molecules are too large', 'Starch is used up', 'Glucose is pumped out', 'Iodine destroys starch'], 'The tubing is partially permeable, like the cell membrane.'],
      ['Visking tubing is a model of…', ['a partially permeable membrane, such as the wall of the small intestine', 'a cell wall', 'a blood vessel valve', 'a stoma'], 'Only small, soluble molecules pass through: that is why food must be digested.'],
      ['Why is the water outside tested at the start?', ['To show there was no starch or glucose outside at the beginning', 'To warm it up', 'To make the tubing leak', 'To add glucose'], 'A positive result later must then come from the tubing.'],
      ['Why does glucose move out of the tubing?', ['By diffusion, down its concentration gradient', 'By osmosis', 'By active transport', 'Because it is heavier than water'], 'Glucose moves from high concentration (inside) to low concentration (outside).'],
    ],
    pondweed: [
      ['Why is light intensity proportional to 1/d²?', ['The light spreads over an area that grows with the square of the distance', 'The lamp gets dimmer with time', 'Water absorbs light', 'The bubbles block light'], 'Doubling the distance gives a quarter of the light.'],
      ['Why is the tube of pondweed placed in a beaker of water?', ['To keep the temperature constant, as the water absorbs heat from the lamp', 'To give the plant more water', 'To make bubbles bigger', 'To add CO₂'], 'Temperature must be a constant variable.'],
      ['Why is sodium hydrogencarbonate added to the water?', ['To supply carbon dioxide so it does not limit the rate', 'To feed the plant sugar', 'To kill bacteria', 'To change the light'], 'CO₂ is a raw material for photosynthesis.'],
      ['Why wait 5 min after moving the lamp before counting?', ['So the pondweed adjusts to the new light intensity', 'So the lamp cools down', 'To let the bubbles stop', 'To destarch the plant'], 'Counting straight away mixes the old and new rates.'],
      ['Very close to the lamp, the rate stops rising. Why?', ['Another factor, such as CO₂ concentration or temperature, becomes limiting', 'The plant is destarched', 'Light is no longer needed', 'The bubbles are too small'], 'This is a limiting factor.'],
    ],
    leaf: [
      ['Why is the leaf boiled in water first?', ['To kill the cells, stop enzyme action and make the membranes permeable to iodine', 'To remove chlorophyll', 'To make starch', 'To soften the iodine'], 'Boiling also stops starch being changed to sugar during the test.'],
      ['Why must the Bunsen burner be turned off before using ethanol?', ['Ethanol is highly flammable: it is heated in the hot water bath, never over a naked flame', 'Ethanol freezes near a flame', 'The flame turns the leaf blue', 'Ethanol puts out the flame'], 'Ethanol boils at about 78 °C, so hot water is enough.'],
      ['Why is the leaf placed in hot ethanol?', ['To remove the chlorophyll so the colour change with iodine is easy to see', 'To kill the cells', 'To add starch', 'To soften the leaf'], 'The ethanol turns green as chlorophyll dissolves.'],
      ['Why is the plant destarched (kept in darkness for 48 h) before the experiment?', ['So any starch found must have been made during the experiment', 'To kill the leaf', 'To remove chlorophyll', 'To make the leaf soft'], 'In the dark, the plant uses up its stored starch.'],
      ['Why is the leaf dipped in hot water after the ethanol?', ['Ethanol makes the leaf brittle; hot water softens it so it can be spread flat', 'To make it green again', 'To add starch', 'To wash off the iodine'], 'Softening stops the leaf cracking on the tile.'],
    ],
    poto: [
      ['What does a potometer actually measure?', ['The rate of water uptake by the shoot, which is about the rate of transpiration', 'The rate of photosynthesis', 'The mass of the plant', 'The rate of respiration'], 'A little water is used in photosynthesis and to keep cells turgid, so uptake ≈ transpiration.'],
      ['Why does wind increase the rate?', ['It carries water vapour away from the leaf, keeping the concentration gradient steep', 'It cools the leaf', 'It closes the stomata', 'It adds water to the air'], 'Water vapour diffuses out of the stomata faster.'],
      ['Why does a plastic bag over the shoot slow the rate?', ['The air around the leaves becomes humid, so the water vapour gradient is less steep', 'The bag blocks the light completely', 'The bag adds CO₂', 'The bag stops the bubble moving'], 'Less water vapour diffuses out of the leaf.'],
      ['Why is the shoot cut and fitted under water?', ['To stop air entering the xylem and blocking the water column', 'To keep it cool', 'To wash it', 'To destarch it'], 'An air lock would stop water moving up the stem.'],
      ['Why does dim light slow the rate?', ['Stomata close in dim light, so less water vapour diffuses out', 'The plant photosynthesises faster', 'The bubble is harder to see', 'Water evaporates faster'], 'Stomata open in light.'],
    ],
    co2: [
      ['Why does the indicator turn yellow with germinating seeds?', ['They respire, releasing CO₂, which makes the indicator more acidic', 'They photosynthesise', 'They release oxygen', 'They absorb the indicator'], 'Germinating seeds respire quickly.'],
      ['Why is a tube of boiled seeds set up?', ['As a control: dead seeds do not respire, so a colour change must be due to respiration', 'To speed up germination', 'To supply heat', 'To add CO₂'], 'Boiled seeds are also rinsed in disinfectant so microorganisms do not respire.'],
      ['Pondweed in bright light turns the indicator purple because…', ['photosynthesis takes in CO₂ faster than respiration releases it', 'it stops respiring', 'it releases CO₂', 'light bleaches the indicator'], 'Plants respire all the time, light or dark.'],
      ['Limewater turns milky because…', ['CO₂ reacts with it to form a white precipitate of calcium carbonate', 'oxygen dissolves in it', 'it is heated', 'water vapour condenses'], 'Exhaled air has about 4% CO₂, far more than the 0.04% in inhaled air.'],
      ['Pondweed covered with foil turns the indicator yellow because…', ['in the dark it only respires, so CO₂ builds up', 'foil releases CO₂', 'it photosynthesises faster', 'the foil heats the water'], 'No light means no photosynthesis.'],
    ],
  };

  // ---------- The practicals ----------
  const K = ['iodine', 'benedict', 'biuret', 'ethanol'];
  const TESTS = { iodine: 'Iodine', benedict: 'Benedict’s', biuret: 'Biuret', ethanol: 'Ethanol' };
  const NUT = { iodine: 'starch', benedict: 'reducing sugar', biuret: 'protein', ethanol: 'fat' };
  const NK = { iodine: 's', benedict: 'r', biuret: 'p', ethanol: 'f' };

  const PRACS = [
    {
      id: 'food', g: 'Food tests', name: 'Food tests',
      aim: 'Test foods for starch, reducing sugar, protein and fat, then identify an unknown food.',
      method: ['Grind or mix a small amount of food with distilled water. Put 2 cm³ into each of four test tubes.', 'Starch: add a few drops of iodine solution.', 'Reducing sugar: add an equal volume (2 cm³) of Benedict’s solution and heat in a boiling water bath for 2–3 min.', 'Protein: add an equal volume of biuret solution and shake.', 'Fat: add 2 cm³ ethanol and shake well, then pour into a test tube of water.', 'Record the colour of each tube and state whether the nutrient is present.'],
      safety: 'Wear goggles. Heat Benedict’s in a water bath, tube pointing away from people. Biuret solution contains sodium hydroxide, which is corrosive. Ethanol is highly flammable: no naked flames nearby. Iodine stains skin.',
      control: 'Repeat each test with distilled water instead of food: it shows the colour of a negative result. Use the same volumes in every tube. Benedict’s is semi-quantitative: green → yellow → orange → brick-red means more reducing sugar.',
      start: food,
    },
    {
      id: 'temp', g: 'Enzymes', name: 'Amylase & temperature',
      aim: 'Investigate how temperature affects the rate at which amylase digests starch.',
      method: ['Put one drop of iodine solution in each well of a spotting tile.', 'Put 5 cm³ starch suspension and 1 cm³ amylase in separate tubes in the water bath for 5 min.', 'Mix them and start the stopwatch.', 'Every 30 s, put one drop of the mixture into a new well of iodine.', 'Record the time when the iodine stays brown (all the starch has been digested).', 'Repeat at 10, 20, 30, 40, 50 and 60 °C. Rate = 1 ÷ time.'],
      safety: 'Wear goggles: iodine and amylase irritate eyes. Take care with hot water baths and glass.',
      control: 'Change: temperature. Measure: time for the blue-black colour to disappear. Keep the same: volumes and concentrations of starch and amylase, pH (use a buffer), and the 30 s sampling interval. Control: boiled amylase, which never digests the starch.',
      start: B => amylase(B, true),
    },
    {
      id: 'ph', g: 'Enzymes', name: 'Amylase & pH',
      aim: 'Investigate how pH affects the rate at which amylase digests starch.',
      method: ['Put one drop of iodine solution in each well of a spotting tile.', 'Mix 2 cm³ of a pH buffer with 5 cm³ starch suspension in a water bath at 35 °C.', 'Add 1 cm³ amylase and start the stopwatch.', 'Every 30 s, put one drop of the mixture into a new well of iodine.', 'Record the time when the iodine stays brown.', 'Repeat with buffers from pH 4 to pH 9.'],
      safety: 'Wear goggles. Acidic and alkaline buffers can irritate skin and eyes.',
      control: 'Change: pH. Measure: time for the blue-black colour to disappear. Keep the same: temperature (water bath), volumes and concentrations, sampling interval. Control: boiled amylase.',
      start: B => amylase(B, false),
    },
    {
      id: 'potato', g: 'Osmosis', name: 'Potato strips',
      aim: 'Find the sucrose concentration with the same water potential as potato cell sap.',
      method: ['Cut six potato strips the same size, with no skin.', 'Blot each strip dry and record its mass.', 'Put one strip in each sucrose solution: 0.0 to 1.0 mol/dm³.', 'Leave for 30 min.', 'Remove, blot dry and reweigh.', 'Work out % change = (final − initial) ÷ initial × 100 and plot it against concentration.'],
      safety: 'Cut away from your body on a tile. Wipe up spills, as sucrose makes floors slippery.',
      control: 'Change: sucrose concentration. Measure: % change in mass. Keep the same: size of strips, same potato, volume of solution, time and temperature. Where the line crosses 0% there is no net movement of water.',
      start: potato,
    },
    {
      id: 'visking', g: 'Osmosis', name: 'Visking tubing',
      aim: 'Show that small molecules (glucose) pass through a partially permeable membrane but large ones (starch) do not.',
      method: ['Tie one end of a length of Visking tubing. Fill it with a mixture of starch suspension and glucose solution, then tie the other end.', 'Rinse the outside, then put it in a boiling tube or beaker of distilled water.', 'Test a sample of the water outside with iodine and with Benedict’s solution at the start.', 'Leave for 30 min, then test the water outside again.', 'Test the liquid inside the tubing too.'],
      safety: 'Wear goggles. Heat Benedict’s in a water bath.',
      control: 'The test at 0 min is the control: it shows that neither starch nor glucose was outside at the start.',
      start: visking,
    },
    {
      id: 'pondweed', g: 'Plants', name: 'Pondweed bubbles',
      aim: 'Investigate how light intensity affects the rate of photosynthesis.',
      method: ['Put a piece of pondweed (Elodea), cut end up, in a boiling tube of water with a little sodium hydrogencarbonate.', 'Stand the tube in a beaker of water and place a lamp 10 cm away.', 'Leave for 5 min, then count the bubbles given off in 1 min.', 'Repeat at 15, 20, 30, 40 and 50 cm.', 'Light intensity ∝ 1/d².'],
      safety: 'Keep water away from the lamp and its plug. The lamp gets hot.',
      control: 'Change: distance (light intensity). Measure: bubbles per minute. Keep the same: temperature (beaker of water as a heat filter), CO₂ (sodium hydrogencarbonate), same piece of pondweed. Bubbles are mostly oxygen: collect them and test with a glowing splint.',
      start: pondweed,
    },
    {
      id: 'leaf', g: 'Plants', name: 'Leaf starch test',
      aim: 'Show that chlorophyll and light are needed for photosynthesis by testing a leaf for starch.',
      method: ['Destarch the plant by keeping it in darkness for 48 h. Then cover part of a leaf with foil (or use a variegated leaf) and put the plant in light for 6 h.', 'Boil the leaf in water for 1 min.', 'Turn off the Bunsen burner.', 'Put the leaf in a boiling tube of ethanol and stand it in the hot water.', 'Dip the leaf in hot water to soften it.', 'Spread it on a white tile and add iodine solution.'],
      safety: 'Ethanol is highly flammable: turn the Bunsen off before ethanol is out of its bottle and heat it only in the hot water bath. Wear goggles. Handle the leaf with forceps.',
      control: 'A leaf from a plant kept in the dark shows the plant was destarched. On the same leaf, the white or covered part is the control for the green or uncovered part.',
      start: leaf,
    },
    {
      id: 'poto', g: 'Plants', name: 'Potometer',
      aim: 'Measure the rate of water uptake by a leafy shoot and see how wind, light and humidity affect it.',
      method: ['Cut a leafy shoot under water and fit it into the potometer under water so no air gets in. Seal joints with petroleum jelly.', 'Let one air bubble into the capillary tube.', 'Leave for 5 min to settle, then measure how far the bubble moves in 5 min.', 'Reset the bubble with water from the reservoir.', 'Repeat with a fan, in dim light, or with a plastic bag over the shoot.', 'Volume of water taken up = π r² × distance.'],
      safety: 'Take care cutting the shoot. Keep water away from the fan and lamp sockets.',
      control: 'Change one condition at a time. Keep the same: the shoot, the temperature and the other conditions. Repeat each condition and find the mean.',
      start: poto,
    },
    {
      id: 'co2', g: 'Respiration', name: 'CO₂ from respiration',
      aim: 'Show that living things release carbon dioxide during respiration.',
      method: ['Put 2 cm³ hydrogencarbonate indicator (red) in each of four tubes.', 'A: germinating peas on gauze. B: boiled, cooled peas (control). C: pondweed in light. D: pondweed covered in foil.', 'Seal with bungs and leave for 1 h.', 'Breathe out gently through a straw into limewater (E).', 'Record the colours.'],
      safety: 'Never suck on the straw. Wash hands after handling seeds and indicator.',
      control: 'Tube B (boiled peas) is the control. The indicator is red at the CO₂ level of air, yellow with more CO₂ and purple with less.',
      start: co2,
    },
  ];

  // ---------- 1. Food tests ----------
  function food(B) {
    const F = BL.FOODS, st = { food: 'starch', test: 'iodine', tubes: {}, rows: [], unk: null, dr: null, tick: {} };
    const UNK = ['milk', 'bread', 'peanut', 'juice', 'albumen', 'potato', 'oil', 'sucrose'];
    const newUnk = () => {
      if (Math.random() < .5) return { ...F[TT.pick(UNK)] };
      const parts = TT.shuffle(['starch', 'glucose', 'albumen', 'oil']).slice(0, TT.rint(1, 3)), m = { name: parts.map(p => F[p].name.toLowerCase()).join(' + '), look: '#f1ece0', s: 0, r: 0, p: 0, f: 0 };
      parts.forEach(p => ['s', 'r', 'p', 'f'].forEach(n => m[n] = Math.max(m[n], F[p][n] || 0)));
      if (m.r) m.r = TT.rint(1, 4);
      return m;
    };
    st.unk = newUnk();
    const sample = () => st.food === 'X' ? st.unk : F[st.food];
    const sname = () => st.food === 'X' ? 'Unknown X' : F[st.food].name;
    const fresh = () => { const s = sample(); K.forEach((k, i) => st.tubes[k] = { x: 56 + i * 72, y: 100, c: s.look, f: .22, step: 0, ppt: 0, pc: null, emul: 0, dx: 0, done: false }); };
    const paint = () => {
      let s = BENCH + `<rect x="36" y="176" width="300" height="12" rx="3" fill="url(#bl-wood)"/><rect x="36" y="262" width="300" height="10" rx="3" fill="url(#bl-wood)"/><rect x="40" y="176" width="8" height="122" fill="#a0713f"/><rect x="324" y="176" width="8" height="122" fill="#a0713f"/>`;
      s += bathBack(372, 150, 160, 128);
      K.forEach(k => { const t = st.tubes[k]; if (k === st.test && !t.done) s += `<rect x="${t.x - 9}" y="${t.y - 26}" width="50" height="184" rx="12" fill="#ffcc29" opacity=".25"/>`; s += tube(t.x, t.y, { c: t.c, f: t.f, ppt: t.ppt, pc: t.pc, emul: t.emul, dx: t.dx, label: TESTS[k] }); });
      s += bathFront(372, 150, 160, 128, '100 °C', { boil: true, steam: true, label: 'Boiling water bath' });
      s += T(186, 292, TT.esc(sname()), 'text-anchor="middle" style="font-size:13px"');
      if (st.dr) s += dropper(st.dr.x, st.dr.y, st.dr.c) + (st.dr.d != null ? drop(st.dr.x, st.dr.d, st.dr.c) : '');
      B.paint(s);
    };
    const res = k => {
      const t = st.tubes[k], r = BL.foodTest(sample(), k); t.done = true; t.step = 9;
      let row = st.rows.find(x => x.key === st.food);
      if (!row) st.rows.push(row = { key: st.food, name: sname(), cells: {} });
      row.cells[k] = r;
      const concl = st.food === 'X' ? 'What does this tell you about Unknown X?' : `${NUT[k][0].toUpperCase() + NUT[k].slice(1)} is <b>${r.positive ? 'present' : 'absent'}</b>${k === 'benedict' && r.positive ? ` (${BL.BEN[r.level][2]})` : ''}.`;
      B.say(`${TESTS[k]} test on ${TT.esc(sname())}: ${r.obs}. ${concl}`, r.positive ? 'ok' : '');
      upd();
    };
    // Add a reagent from a dropper: the liquid rises and turns colour c.
    const add = (k, c, f2, rc) => {
      const t = st.tubes[k], c0 = t.c, f0 = t.f, x = t.x + 16;
      B.run(1100, u => {
        st.dr = { x, y: t.y - 6 - (1 - Math.min(1, u * 3)) * 40, c: rc, d: u > .3 && u < .9 ? lerp(t.y - 2, t.y + 120, (u * 4) % 1) : null };
        if (u > .35) { const v = (u - .35) / .65; t.c = mix(c0, c, v); t.f = lerp(f0, f2, v); }
        if (u >= 1) st.dr = null;
        paint();
      }, () => { t.step++; if (k === 'iodine') res(k); else upd(); });
    };
    const STEPS = {
      iodine: [['Add 3 drops of iodine solution', () => add('iodine', BL.foodTest(sample(), 'iodine').colour, .26, '#b3661e')]],
      benedict: [['Add 2 cm³ Benedict’s solution', () => add('benedict', mix(sample().look, BL.BEN[0][1], .85), .45, BL.BEN[0][1])],
        ['Heat in the boiling water bath (3 min)', () => {
          const t = st.tubes.benedict, L = BL.foodTest(sample(), 'benedict').level, x0 = t.x, y0 = t.y;
          B.run(3400, u => {
            const m = Math.min(1, u / .25), v = clamp((u - .3) / .7, 0, 1);
            t.x = lerp(x0, 436, ease(m)); t.y = lerp(y0, 112, ease(m)) - Math.sin(Math.PI * m) * 40;
            if (L) { t.c = mix(benAt(L * v), '#ffffff', .1); t.ppt = v * .9; t.pc = benAt(L * v); } else t.c = BL.BEN[0][1];
            paint();
          }, () => { t.step++; res('benedict'); });
        }]],
      biuret: [['Add 2 cm³ biuret solution', () => add('biuret', mix(sample().look, '#3f7fd2', .85), .45, '#3f7fd2')],
        ['Shake gently and wait 2 min', () => {
          const t = st.tubes.biuret, c0 = t.c, c1 = BL.foodTest(sample(), 'biuret').colour;
          B.run(1400, u => { t.dx = Math.sin(u * 28) * 5 * (1 - u); t.c = mix(c0, c1, u); paint(); }, () => { t.dx = 0; t.step++; res('biuret'); });
        }]],
      ethanol: [['Add 2 cm³ ethanol and shake', () => add('ethanol', sample().f ? '#f3efd6' : '#edf5f9', .36, '#edf5f9')],
        ['Pour into 2 cm³ water', () => {
          const t = st.tubes.ethanol, r = BL.foodTest(sample(), 'ethanol'), c0 = t.c;
          B.run(1500, u => { t.f = lerp(.36, .6, u); t.c = mix(c0, r.colour, u); t.emul = r.emul * u; t.op = .93; paint(); }, () => { t.step++; res('ethanol'); });
        }]],
    };
    const tick = () => {
      const has = n => !!st.unk[NK[n]], miss = K.filter(k => !st.rows.find(r => r.key === 'X')?.cells[k]);
      const wrong = K.filter(k => !!st.tick[k] !== has(k));
      const fb = $q('#bl-fb');
      if (!wrong.length) { fb.className = 'ok'; fb.innerHTML = `Correct! Unknown X contains ${K.filter(has).map(k => NUT[k]).join(', ') || 'none of the four nutrients'}. It was <b>${TT.esc(st.unk.name)}</b>.`; }
      else { fb.className = 'bad'; fb.textContent = `Not yet: check ${wrong.map(k => NUT[k]).join(' and ')}. ` + (miss.length ? `You have not done the ${miss.map(k => TESTS[k]).join(', ')} test${miss.length > 1 ? 's' : ''} on Unknown X yet.` : 'Look at your results table again.'); }
    };
    let $q = s => null;
    const challenge = () => {
      B.custom(`<b>Challenge: identify Unknown X</b><p>Choose <b>Unknown X</b> as the sample, do all four tests, then choose the nutrients it contains.</p>
        <div class="seg" role="group" aria-label="Nutrients in Unknown X">${K.map(k => `<button data-n="${k}" aria-pressed="${!!st.tick[k]}">${NUT[k]}</button>`).join('')}</div>
        <div class="row"><button class="pri" id="bl-check">Check</button><button id="bl-useX">Test Unknown X</button><button id="bl-nq">New unknown</button></div>
        <p id="bl-fb" aria-live="polite"></p><p class="note tt-teacher">Teacher: Unknown X is ${TT.esc(st.unk.name)}.</p>`, box => {
        $q = s => box.querySelector(s);
        box.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { st.tick[b.dataset.n] = !st.tick[b.dataset.n]; b.setAttribute('aria-pressed', !!st.tick[b.dataset.n]); });
        $q('#bl-check').onclick = tick;
        $q('#bl-useX').onclick = () => { st.food = 'X'; fresh(); B.say('Unknown X is in all four tubes. Do each test in turn.'); upd(); };
        $q('#bl-nq').onclick = () => { st.unk = newUnk(); st.tick = {}; st.rows = st.rows.filter(r => r.key !== 'X'); if (st.food === 'X') fresh(); upd(); challenge(); };
      });
    };
    const upd = () => {
      paint();
      const t = st.tubes[st.test], S = STEPS[st.test];
      B.opts(`<div class="row"><span>Sample</span><div class="chips">${Object.keys(F).map(k => `<button class="chip" data-f="${k}" aria-pressed="${st.food === k}">${F[k].name}</button>`).join('')}<button class="chip" data-f="X" aria-pressed="${st.food === 'X'}"><b>Unknown X</b></button></div></div>
        <div class="row"><span>Test</span><div class="seg" role="group" aria-label="Food test">${K.map(k => `<button data-t="${k}" aria-pressed="${st.test === k}">${TESTS[k]}${st.tubes[k].done ? ' ✓' : ''}</button>`).join('')}</div></div>`, box => {
        box.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { st.food = b.dataset.f; fresh(); B.say(`${TT.esc(sname())} is in all four tubes. Choose a test and do its steps.`); upd(); });
        box.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { st.test = b.dataset.t; upd(); });
      });
      B.acts([t.step < S.length ? [`Step ${t.step + 1}: ${S[t.step][0]}`, S[t.step][1], { pri: true }] : [`${TESTS[st.test]} test done ✓ — choose another test`, null, { dis: true }], ['Fresh tubes', () => { fresh(); B.say('Fresh tubes of ' + TT.esc(sname()) + '.'); upd(); }]]);
      B.table(['Food', ...K.map(k => TESTS[k])], st.rows.map(r => [r.key === 'X' ? `<b>Unknown X</b> <span class="tt-teacher">(${TT.esc(st.unk.name)})</span>` : TT.esc(r.name), ...K.map(k => r.cells[k] ? sw(r.cells[k].colour) + r.cells[k].short : '–')]),
        `<div class="bl-scale" aria-label="Benedict's colour scale">${BL.BEN.map(b => `<span>${sw(b[1])}${b[0]}</span>`).join(' → ')}</div><p class="note">Benedict’s scale: more reducing sugar gives a colour further to the right.</p>`);
    };
    fresh(); B.graph(null); challenge();
    B.now(() => STEPS.iodine[0][1]());
    st.test = 'benedict';
    upd();
  }

  // ---------- 2 & 3. Amylase: temperature or pH ----------
  function amylase(B, isT) {
    const vals = isT ? [10, 20, 30, 40, 50, 60] : [4, 5, 6, 7, 8, 9], N = 24, IOD = '#c47a2c', BB = '#1b1c3d';
    const st = { v: isT ? 40 : 7, wells: Array(N).fill(IOD), n: 0, res: {}, dr: null, clock: 0, mixd: false };
    const time = v => isT ? BL.amylaseTime(v) : BL.amylaseTime(35, v);
    const well = i => ({ x: 296 + (i % 6) * 42, y: 150 + Math.floor(i / 6) * 38 });
    const paint = () => {
      let s = BENCH + bathBack(26, 140, 190, 140);
      s += tube(104, 70, { w: 36, h: 190, c: st.mixd ? '#eceadf' : '#f1f0e8', f: .5, label: isT ? 'starch + amylase' : `starch + amylase + pH ${st.v} buffer` });
      s += `<rect x="186" y="96" width="8" height="160" rx="4" fill="#fff" stroke="#748191"/><rect x="188.5" y="${250 - (isT ? st.v : 35) * 1.9}" width="3" height="${(isT ? st.v : 35) * 1.9 + 6}" fill="#e23b2e"/><circle cx="190" cy="258" r="7" fill="#e23b2e" stroke="#748191"/>`;
      s += bathFront(26, 140, 190, 140, `${isT ? st.v : 35} °C`, { label: 'Water bath' });
      s += `<rect x="272" y="128" width="268" height="166" rx="14" fill="#fff" stroke="#b8c2cc" stroke-width="1.5" filter="url(#bl-sh)"/>`;
      st.wells.forEach((c, i) => { const w = well(i); s += `<circle cx="${w.x}" cy="${w.y}" r="15" fill="#e9edf1"/><circle cx="${w.x}" cy="${w.y + 1}" r="11" fill="${c}"/><ellipse cx="${w.x - 4}" cy="${w.y - 3}" rx="4" ry="2" fill="#fff" opacity=".55"/>`; });
      s += T(406, 120, 'Spotting tile: 1 drop of iodine per well, 1 well every 30 s', 'text-anchor="middle"');
      s += clock(300, 30, mmss(st.clock));
      if (st.dr) s += dropper(st.dr.x, st.dr.y, '#eceadf');
      B.paint(s);
    };
    const runAt = (v, done) => {
      const T0 = time(v);
      st.v = v; st.wells = Array(N).fill(IOD); st.n = 0; st.clock = 0; st.mixd = true;
      const next = () => {
        if (st.n >= N || (st.n && st.wells[st.n - 1] === IOD)) {
          st.dr = null; const found = st.wells[st.n - 1] === IOD;
          st.res[v] = found ? st.n * 30 : Infinity; finish(v, T0); done && done(); return;
        }
        const i = st.n, w = well(i), ts = (i + 1) * 30;
        B.run(st.n ? 240 : 600, u => {
          const a = u < .5 ? u * 2 : 2 - u * 2; // out to the well and back
          st.dr = { x: lerp(122, w.x, a), y: lerp(58, w.y - 14, a) - Math.sin(Math.PI * a) * 30 };
          st.clock = (i + u) * 30; paint();
        }, () => {
          st.wells[i] = ts >= T0 ? IOD : mix(BB, '#4a3f66', (ts / T0) ** 2); st.n++; st.clock = ts; next();
        });
      };
      next();
    };
    const finish = (v, T0) => {
      const lab = isT ? `${v} °C` : `pH ${v}`;
      let msg;
      if (T0 === Infinity) msg = `${lab}: the drops stayed blue-black for 12 min. Starch was not digested: ${isT ? 'at this high temperature amylase is <b>denatured</b> — its active site has changed shape, so starch can no longer fit. This cannot be reversed.' : 'this pH has <b>denatured</b> amylase — its active site has changed shape.'}`;
      else msg = `${lab}: the iodine stayed brown after <b>${st.res[v]} s</b>, so rate = 1000 ÷ ${st.res[v]} = <b>${(1000 / st.res[v]).toFixed(1)}</b> (arbitrary units). ` + (isT
        ? v < 40 ? 'Below the optimum, molecules have less kinetic energy, so there are fewer effective collisions between enzyme and starch. The enzyme is not denatured.' : v === 40 ? 'Fastest: about 37–40 °C is the optimum temperature for human amylase.' : 'Above the optimum the enzyme begins to denature: fewer active sites keep their shape, so digestion is slower.'
        : v === 7 ? 'Fastest: salivary amylase works best at about pH 7, its optimum pH.' : 'Away from pH 7 the charges in the active site change, so it changes shape and fewer starch molecules fit.');
      B.say(msg, T0 === Infinity ? 'bad' : 'ok');
      upd();
    };
    const upd = () => {
      paint();
      B.opts(`<div class="row"><span>${isT ? 'Temperature' : 'pH of buffer'}</span><div class="seg" role="group" aria-label="${isT ? 'Temperature' : 'pH'}">${vals.map(v => `<button data-v="${v}" aria-pressed="${st.v === v}">${isT ? v + ' °C' : 'pH ' + v}${v in st.res ? ' ✓' : ''}</button>`).join('')}</div></div>`, box =>
        box.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { st.v = +b.dataset.v; st.wells = Array(N).fill(IOD); st.clock = 0; st.mixd = false; B.say('Fresh iodine on the tile. Press Start.'); upd(); }));
      B.acts([[`Mix starch + amylase and start the stopwatch`, () => runAt(st.v), { pri: true }], ['Run all ' + (isT ? 'temperatures' : 'pH values'), () => { const go = i => i < vals.length && runAt(vals[i], () => go(i + 1)); go(0); }], ['Clear results', () => { st.res = {}; upd(); }]]);
      const ks = vals.filter(v => v in st.res);
      B.table([isT ? 'Temperature / °C' : 'pH', 'Time for blue-black to disappear / s', 'Rate = 1000 ÷ time / arbitrary units'], ks.map(v => [v, st.res[v] === Infinity ? '> 720 (stays blue-black)' : st.res[v], st.res[v] === Infinity ? '0' : (1000 / st.res[v]).toFixed(1)]));
      B.graph({ xl: isT ? 'temperature / °C' : 'pH', yl: 'rate (1000 ÷ time) / a.u.', xs: vals, pts: ks.map(v => [v, st.res[v] === Infinity ? 0 : 1000 / st.res[v]]), x0: isT ? 0 : 3, x1: isT ? 70 : 10, y1: 20 });
    };
    B.mcq(Q[isT ? 'temp' : 'ph']);
    B.now(() => runAt(isT ? 30 : 5));
    B.now(() => runAt(isT ? 40 : 7));
    upd();
  }

  // ---------- 4. Potato strips ----------
  function potato(B) {
    const C = [0, .2, .4, .6, .8, 1], M0 = [2.52, 2.47, 2.55, 2.49, 2.51, 2.46];
    const st = { sap: .3, stage: 0, u: 0, show: false };
    const pct = i => BL.osmosisChange(C[i], st.sap), m1 = i => +(M0[i] * (1 + pct(i) / 100)).toFixed(2), pc = i => (m1(i) - M0[i]) / M0[i] * 100;
    const paint = () => {
      let s = BENCH;
      C.forEach((c, i) => {
        const x = 18 + i * 90, p = st.stage >= 2 ? pct(i) * st.u : 0, L = 78 * (1 + p / 100 * .8), W = 13 * (1 + p / 100 * .4), cx = x + 37;
        const strip = `<rect x="${cx - W / 2}" y="${236 - L}" width="${W}" height="${L}" rx="2" fill="url(#bl-potato)" stroke="${mix('#c7ad5b', '#9a8448', p < 0 ? -p / 25 : 0)}"/>`;
        s += beaker(x, 120, 74, 124, mix('#d9ecf7', '#f3e7c9', c), .72, { inside: strip, op: .55, label: `${c.toFixed(1)} mol/dm³` });
        if (st.stage >= 1) s += T(cx, 108, `${M0[i].toFixed(2)} g`, 'text-anchor="middle"');
        if (st.stage >= 3) s += T(cx, 94, `→ ${m1(i).toFixed(2)} g`, `text-anchor="middle" style="fill:${pc(i) >= 0 ? '#0a7a4b' : '#c0392b'}"`);
      });
      s += T(18, 30, 'Sucrose solutions', 'style="font-size:13px"') + clock(444, 14, st.stage >= 2 ? `${Math.round(st.u * 30)} min` : '0 min');
      B.paint(s);
    };
    const upd = () => {
      paint();
      B.opts('');
      B.acts([
        ['Step 1: Blot and weigh each strip', () => { st.stage = 1; B.say('Initial masses recorded. Each strip goes into its sucrose solution.'); upd(); }, { pri: st.stage === 0, dis: st.stage !== 0 }],
        ['Step 2: Leave for 30 min', () => { st.stage = 2; B.run(2600, u => { st.u = ease(u); paint(); }, () => { B.say('Strips in dilute solutions look longer and firm (turgid); strips in strong solutions look shorter and floppy (flaccid).'); upd(); }); }, { pri: st.stage === 1, dis: st.stage !== 1 }],
        ['Step 3: Blot dry and reweigh', () => { st.stage = 3; B.say('Final masses recorded. Read the graph: where does the line cross 0%?'); upd(); }, { pri: st.stage === 2, dis: st.stage !== 2 }],
        ['New potato', () => { st.sap = TT.pick([.2, .25, .3, .35, .4]); st.stage = 0; st.u = 0; st.show = false; B.say('A new potato: cut six fresh strips.'); upd(); ch(); }],
      ]);
      const rows = C.map((c, i) => [c.toFixed(1), st.stage >= 1 ? M0[i].toFixed(2) : '', st.stage >= 3 ? m1(i).toFixed(2) : '', st.stage >= 3 ? (m1(i) - M0[i]).toFixed(2) : '', st.stage >= 3 ? `<b class="${pc(i) >= 0 ? 'ok' : 'bad'}">${pc(i) >= 0 ? '+' : ''}${pc(i).toFixed(1)}</b>` : '']);
      B.table(['Sucrose / mol/dm³', 'Initial mass / g', 'Final mass / g', 'Change / g', '% change'], rows);
      const pts = st.stage >= 3 ? C.map((c, i) => [c, pc(i)]) : [];
      B.graph({ xl: 'sucrose concentration / mol/dm³', yl: '% change in mass', xs: C, pts, x0: 0, x1: 1, y0: -30, y1: 20, line: true, mark: st.show && pts.length ? BL.noChange(pts) : null });
    };
    const ch = () => B.custom(`<b>Challenge</b><p>From your graph, at what sucrose concentration is there <b>no change</b> in mass? (mol/dm³)</p>
      <div class="row"><label for="bl-ans" style="margin-top:0;flex:1">Concentration<input id="bl-ans" inputmode="decimal" autocomplete="off"></label><button class="pri" id="bl-check">Check</button></div>
      <p id="bl-fb" aria-live="polite"></p><p class="note tt-teacher">Teacher: this potato's sap matches about ${st.sap.toFixed(2)} mol/dm³.</p>`, box => {
      const go = () => {
        const fb = box.querySelector('#bl-fb'), v = parseFloat(box.querySelector('#bl-ans').value);
        if (st.stage < 3) { fb.className = 'bad'; fb.textContent = 'Finish the experiment first: weigh, leave for 30 min, then reweigh.'; return; }
        const a = BL.noChange(C.map((c, i) => [c, pc(i)]));
        if (Number.isNaN(v)) { fb.className = 'bad'; fb.textContent = 'Type a number such as 0.3.'; return; }
        const ok = Math.abs(v - a) <= .05; st.show = true; upd();
        fb.className = ok ? 'ok' : 'bad';
        fb.textContent = (ok ? 'Correct: ' : `Not quite: the line crosses 0% at about ${a.toFixed(2)} mol/dm³. `) + `At about ${a.toFixed(2)} mol/dm³ there is no net movement of water by osmosis, so the cell sap has the same water potential as this solution.`;
      };
      box.querySelector('#bl-check').onclick = go; box.querySelector('#bl-ans').onkeydown = e => { if (e.key === 'Enter') go(); };
    });
    ch();
    B.now(() => { st.stage = 3; st.u = 1; });
    B.say('A finished run is shown. Press <b>New potato</b> to do it yourself.');
    upd();
  }

  // ---------- 5. Visking tubing ----------
  function visking(B) {
    let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const big = [...Array(9)].map(() => ({ x: 232 + R() * 36, y: 140 + R() * 120 }));
    const small = [...Array(22)].map((_, i) => ({ x: 232 + R() * 36, y: 130 + R() * 135, ox: R() < .5 ? 150 + R() * 64 : 290 + R() * 66, oy: 140 + R() * 130, go: i % 2 === 0 }));
    const st = { u: 0, rows: [], t: { iod: null, ben: null } };
    const paint = () => {
      let s = BENCH + `<rect x="196" y="102" width="110" height="5" rx="2" fill="#c8d2dc" stroke="#748191"/><path d="M250 107 v16" stroke="#6b5a3e" stroke-width="2"/>`;
      const bag = `<path d="M233 123 Q226 120 228 140 L228 262 Q229 280 250 280 Q271 280 272 262 L272 140 Q274 120 267 123 Z" fill="#f4f1e6" fill-opacity=".85" stroke="#b7ad8a" stroke-width="2"/>`
        + big.map(b => `<circle cx="${b.x}" cy="${b.y}" r="4.6" fill="#8a7ab8" opacity=".85"/>`).join('')
        + small.map(p => { const k = p.go ? ease(st.u) : 0; return `<circle cx="${lerp(p.x, p.ox, k)}" cy="${lerp(p.y, p.oy, k)}" r="2" fill="#e0861f"/>`; }).join('');
      s += beaker(142, 110, 220, 186, '#d6ebf8', .86, { inside: bag, op: .6, label: 'Distilled water' });
      s += `<path d="M236 122 l28 0" stroke="#6b5a3e" stroke-width="3"/>`;
      s += `<circle cx="160" cy="34" r="5" fill="#8a7ab8"/>` + T(170, 38, 'starch (large molecule)') + `<circle cx="160" cy="52" r="2.5" fill="#e0861f"/>` + T(170, 56, 'glucose (small molecule)');
      s += tube(420, 110, { c: st.t.iod || '#eef6fb', f: st.t.iod ? .4 : 0, label: 'Iodine' }) + tube(480, 110, { c: st.t.ben ? st.t.ben.c : '#eef6fb', f: st.t.ben ? .45 : 0, ppt: st.t.ben?.ppt, pc: st.t.ben?.pc, label: 'Benedict’s' });
      s += clock(400, 30, `${Math.round(st.u * 30)} min`);
      B.paint(s);
    };
    const test = (name, starch, sugar) => {
      const io = BL.foodTest({ s: starch }, 'iodine'), be = BL.foodTest({ r: sugar }, 'benedict');
      B.run(900, u => { st.t.iod = mix('#eef6fb', io.colour, u); st.t.ben = { c: mix('#eef6fb', be.colour, u), ppt: be.level ? u * .8 : 0, pc: be.colour }; paint(); }, () => {
        st.rows = st.rows.filter(r => r[0] !== name).concat([[name, sw(io.colour) + io.short, sw(be.colour) + be.short]]);
        B.say(`${name}: iodine ${io.obs}; Benedict’s ${be.obs}. ` + (starch ? 'Starch and glucose are both inside the tubing.' : sugar ? '<b>Glucose</b> has passed out through the tubing, but <b>starch</b> has not: its molecules are too large to pass through the pores.' : 'No starch or glucose outside yet.'), sugar && !starch ? 'ok' : '');
        upd();
      });
    };
    const upd = () => {
      paint(); B.opts('');
      B.acts([
        ['Test the water outside', () => test(st.u ? 'Water outside, 30 min' : 'Water outside, 0 min', 0, st.u ? 3 : 0), { pri: true }],
        ['Leave for 30 min', () => B.run(3000, u => { st.u = u; paint(); }, () => { B.say('30 minutes later. Test the water outside again.'); upd(); }), { dis: st.u > 0 }],
        ['Test the liquid inside the tubing', () => test('Inside the tubing', 1, 4)],
        ['Start again', () => { st.u = 0; st.rows = []; st.t = { iod: null, ben: null }; B.say(''); upd(); }],
      ]);
      B.table(['Sample', 'Iodine test', 'Benedict’s test'], st.rows);
    };
    B.graph(null); B.mcq(Q.visking);
    B.now(() => test('Water outside, 0 min', 0, 0));
    upd();
  }

  // ---------- 6. Pondweed ----------
  function pondweed(B, el, gen) {
    const D = [10, 15, 20, 30, 40, 50];
    const st = { d: 20, acc: true, counting: false, cnt: 0, rows: {}, bub: [] };
    const lampX = () => 440 - st.d * 7;
    const paint = () => {
      const I = (10 / st.d) ** 2, lx = lampX();
      let s = BENCH;
      s += `<polygon points="${lx + 26},176 418,120 418,270 ${lx + 26},196" fill="#ffe680" opacity="${(.12 + .5 * Math.min(1, I)).toFixed(2)}"/>`;
      s += `<circle cx="${lx + 20}" cy="186" r="${30 + 20 * Math.min(1, I)}" fill="url(#bl-glow)"/>`;
      s += `<rect x="${lx - 14}" y="290" width="46" height="10" rx="3" fill="#39414c"/><path d="M${lx} 290 L${lx - 6} 214 L${lx + 4} 196" stroke="#39414c" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M${lx - 8} 166 L${lx + 22} 172 L${lx + 22} 200 L${lx - 8} 206 Z" fill="#2f5d9e"/><circle cx="${lx + 22}" cy="186" r="9" fill="#fff6c4"/>`;
      s += beaker(398, 150, 112, 146, '#d6ebf8', .8, { label: 'beaker of water' });
      s += tube(434, 60, { w: 40, h: 222, c: '#d4ecf6', f: .86, inside: weed(454, 266, 128) });
      s += `<g id="bl-bub"></g>`;
      // ruler
      s += `<rect x="${lx + 22}" y="306" width="${454 - lx - 22}" height="16" fill="#f5e6a8" stroke="#b49a3c"/>` + [...Array(st.d + 1).keys()].filter(i => i % 5 === 0).map(i => `<path d="M${454 - i * 7} 306 v${i % 10 ? 5 : 9}" stroke="#6b5a1e"/>`).join('') + T((lx + 476) / 2, 334, `${st.d} cm`, 'text-anchor="middle" style="font-size:13px"');
      s += clock(30, 24, st.counting ? 'counting' : st.acc ? 'ready' : 'wait 5 min') + `<rect x="140" y="24" width="96" height="34" rx="9" fill="#1d2833"/><text id="bl-cnt" class="bl-lcd" x="188" y="46" text-anchor="middle" style="font-size:14px">${st.cnt} bubbles</text>`;
      B.paint(s);
    };
    // Bubbles rise from the cut stem in real time (10× faster while counting).
    const loop = () => {
      if (B.still) return;
      let last = performance.now(), acc = 0;
      const step = now => {
        if (!el.isConnected || gen !== B.gen()) return;
        const dt = Math.min(.1, (now - last) / 1000); last = now;
        acc += dt * (st.counting ? 10 : 1) * BL.bubbleRate(st.d) / 60;
        while (acc >= 1) { acc--; st.bub.push(0); }
        st.bub = st.bub.map(b => b + dt * (st.counting ? 2.4 : 1.1)).filter(b => b < 1);
        const g = el.querySelector('#bl-bub');
        if (g) g.innerHTML = st.bub.map(b => `<circle cx="${(454 + Math.sin(b * 14) * 2).toFixed(1)}" cy="${(126 - b * 26).toFixed(1)}" r="${(2.2 + b * 1.4).toFixed(1)}" fill="#fff" stroke="#7fb3d6"/>`).join('');
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const count = () => {
      const r = BL.bubbleRate(st.d);
      st.counting = true; paint();
      B.run(6000, u => { st.cnt = Math.floor(u * r); const c = el.querySelector('#bl-cnt'); if (c) c.textContent = st.cnt + ' bubbles'; }, () => {
        st.counting = false; st.cnt = Math.round(r); st.rows[st.d] = st.cnt;
        B.say(`At ${st.d} cm: <b>${st.cnt} bubbles per minute</b>. ` + (st.d <= 10 ? 'Close to the lamp the rate levels off: another factor (CO₂ or temperature) is now limiting.' : 'Moving the lamp further away lowers the light intensity (∝ 1/d²), so photosynthesis is slower and fewer bubbles of oxygen are given off.'), 'ok');
        upd();
      });
    };
    const upd = () => {
      paint();
      B.opts(`<div class="row"><span>Lamp distance</span><div class="seg" role="group" aria-label="Lamp distance">${D.map(d => `<button data-d="${d}" aria-pressed="${st.d === d}">${d} cm${d in st.rows ? ' ✓' : ''}</button>`).join('')}</div></div>`, box =>
        box.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { st.d = +b.dataset.d; st.acc = false; st.cnt = 0; B.say('Lamp moved. Wait 5 min for the pondweed to adjust before counting.'); upd(); }));
      B.acts([
        ['Wait 5 min to adjust', () => B.run(1200, () => {}, () => { st.acc = true; B.say('Ready: count the bubbles for 1 minute.'); upd(); }), { pri: !st.acc, dis: st.acc }],
        ['Count bubbles for 1 min', count, { pri: st.acc, dis: !st.acc }],
      ]);
      const ks = D.filter(d => d in st.rows);
      B.table(['Distance / cm', 'Light intensity ∝ 1/d² / cm⁻²', 'Bubbles per min'], ks.map(d => [d, (1 / d ** 2).toFixed(4), st.rows[d]]));
      B.graph({ xl: 'distance from lamp / cm', yl: 'bubbles per minute', xs: D, pts: ks.map(d => [d, st.rows[d]]), x0: 0, x1: 55, y1: 35 });
    };
    B.mcq(Q.pondweed);
    B.now(count);
    upd(); loop();
  }

  // ---------- 7. Leaf starch test ----------
  function leaf(B) {
    const LEAF = 'M0 -62 C34 -48 44 10 0 62 C-44 10 -34 -48 0 -62Z', INNER = 'M0 -44 C22 -32 26 6 0 42 C-26 6 -22 -32 0 -44Z';
    const KINDS = { varieg: 'Variegated leaf', foil: 'Leaf with a foil strip', dark: 'Leaf from plant kept in the dark' };
    const st = { kind: 'varieg', stage: 0, flame: false, hot: false, eth: '#eef5f9', pos: null, rows: {} };
    const POS = [[470, 218, 1, 0], [100, 168, .42, 30], [123, 140, .26, 0], [100, 172, .42, -20], [470, 218, 1, 0]];
    // Regions: [path or band, chlorophyll, light]
    const regions = () => st.kind === 'varieg' ? [['outer', false, true, 'white part'], ['inner', true, true, 'green part']] : st.kind === 'foil' ? [['outer', true, true, 'uncovered part'], ['band', true, false, 'part under foil']] : [['outer', true, false, 'whole leaf']];
    const leafSvg = (x, y, sc, rot) => {
      const k = kp + 'l' + uid++, col = ([, chl, light]) => st.stage >= 4 ? (BL.leafStarch({ chlorophyll: chl, light }) ? '#1d1e3c' : '#b8742b') : st.stage >= 2 ? '#ece5c2' : chl ? (st.stage ? '#4f7d36' : '#3d8b3a') : '#eef0d6';
      const R = regions();
      let s = `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sc})"><clipPath id="${k}"><path d="${LEAF}"/></clipPath><g clip-path="url(#${k})"><path d="${LEAF}" fill="${col(R[0])}"/>`;
      if (R[1]) s += R[1][0] === 'inner' ? `<path d="${INNER}" fill="${col(R[1])}"/>` : `<rect x="-50" y="-14" width="100" height="26" fill="${col(R[1])}"/>${st.stage < 4 ? '<rect x="-50" y="-14" width="100" height="26" fill="none" stroke="#7a8696" stroke-dasharray="4 3" stroke-width="1.5"/>' : ''}`;
      s += `</g><path d="M0 -60 V58 M0 -30 l18 -12 M0 -30 l-18 -12 M0 0 l22 -12 M0 0 l-22 -12 M0 28 l18 -10 M0 28 l-18 -10" stroke="#000" stroke-opacity=".18" stroke-width="1.5" fill="none"/><path d="${LEAF}" fill="none" stroke="#2c4a22" stroke-opacity=".45" stroke-width="1.2"/></g>`;
      return s;
    };
    const paint = () => {
      const [x, y, sc, rot] = st.pos || POS[st.stage];
      let s = BENCH + bunsen(100, st.flame);
      s += `<path d="M48 300 L64 196 M152 300 L136 196" stroke="#4b5563" stroke-width="5"/><rect x="40" y="190" width="120" height="7" rx="2" fill="#8d96a3"/><path d="M44 193 h112" stroke="#c9ced6" stroke-dasharray="3 3" stroke-width="3"/>`;
      const ethTube = st.stage >= 2 ? tube(110, 60, { w: 26, h: 128, c: st.eth, f: .62 }) : '';
      s += beaker(50, 112, 100, 78, '#d6ebf8', .78, { label: '' }) + ethTube;
      s += `<rect x="200" y="200" width="56" height="8" rx="2" fill="url(#bl-wood)"/><rect x="202" y="208" width="5" height="92" fill="#a0713f"/><rect x="249" y="208" width="5" height="92" fill="#a0713f"/>`;
      if (st.stage < 2) s += tube(214, 120, { w: 26, h: 128, c: st.eth, f: .62, label: 'Ethanol' });
      if (st.hot) for (let i = 0; i < 3; i++) s += `<path class="bl-steam" style="${ph(2.4, i * .8)}" d="M${70 + i * 24} 108 c7 -7 -7 -13 0 -21" fill="none" stroke="#aebdcc" stroke-width="3" stroke-linecap="round"/>`;
      s += `<rect x="388" y="146" width="164" height="150" rx="8" fill="#fff" stroke="#c3ccd5" filter="url(#bl-sh)"/>` + T(470, 140, 'White tile', 'text-anchor="middle"');
      s += T(100, 104, st.flame ? 'Boiling water' : st.hot ? 'Hot water (Bunsen off)' : 'Water', 'text-anchor="middle"');
      s += leafSvg(x, y, sc, rot);
      B.paint(s);
    };
    const move = (to, ms, done, extra) => {
      const a = POS[st.stage], b = POS[to];
      B.run(ms, u => { const e = ease(u); st.pos = a.map((v, i) => lerp(v, b[i], e)); st.pos[1] -= Math.sin(Math.PI * u) * 40; extra && extra(u); paint(); }, () => { st.pos = null; st.stage = to; done(); });
    };
    const STEPS = [
      ['Boil the leaf in water for 1 min', () => {
        if (!st.flame) return B.say('The water must be boiling. Light the Bunsen burner first.', 'bad');
        move(1, 1400, () => { B.say('Boiling kills the cells, stops enzymes and breaks the membranes so iodine can get in later.'); upd(); });
      }],
      ['Put the leaf in ethanol in the hot water', () => {
        if (st.flame) return B.say('<b>Stop!</b> Ethanol is highly flammable. Turn off the Bunsen burner first: the hot water alone heats the ethanol (it boils at about 78 °C).', 'bad');
        move(2, 2600, () => { B.say('Chlorophyll dissolves in the ethanol, which turns green. The leaf is now pale and brittle.'); upd(); }, u => { st.eth = mix('#eef5f9', '#7fb23f', clamp((u - .4) / .6, 0, 1)); });
      }],
      ['Dip the leaf in hot water to soften it', () => move(3, 1200, () => { B.say('The hot water softens the brittle leaf so it can be spread flat.'); upd(); })],
      ['Spread on the white tile and add iodine', () => move(4, 1500, () => {
        const R = regions(); st.rows[st.kind] = R.map(([, chl, light, nm]) => [KINDS[st.kind], nm, BL.leafStarch({ chlorophyll: chl, light })]);
        B.say(st.kind === 'varieg' ? 'Green part: <b>blue-black</b>, starch present. White part: <b>brown</b>, no starch. <b>Chlorophyll</b> is needed for photosynthesis.' : st.kind === 'foil' ? 'Uncovered part: <b>blue-black</b>. Part under foil: <b>brown</b>, no starch. <b>Light</b> is needed for photosynthesis.' : 'The whole leaf stays <b>brown</b>: the plant was destarched, so any starch in the other leaves was made during the experiment.', 'ok');
        upd();
      })],
    ];
    const upd = () => {
      paint();
      B.opts(`<div class="row"><span>Leaf</span><div class="seg" role="group" aria-label="Leaf">${Object.entries(KINDS).map(([k, t]) => `<button data-k="${k}" aria-pressed="${st.kind === k}">${t}</button>`).join('')}</div></div>`, box =>
        box.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { st.kind = b.dataset.k; st.stage = 0; st.eth = '#eef5f9'; B.say(KINDS[st.kind] + ' on the tile. ' + (st.kind === 'dark' ? 'This plant was kept in darkness for 48 h.' : 'The plant was destarched, then left in light for 6 h.')); upd(); }));
      const s = st.stage;
      B.acts([
        [st.flame ? 'Turn off the Bunsen burner' : 'Light the Bunsen burner', () => { st.flame = !st.flame; if (st.flame) st.hot = true; B.say(st.flame ? 'Bunsen lit: the water boils.' : 'Bunsen off. The water stays hot enough to heat ethanol safely.'); upd(); }],
        s < 4 ? [`Step ${s + 1}: ${STEPS[s][0]}`, STEPS[s][1], { pri: true }] : ['Test another leaf', () => { st.stage = 0; st.eth = '#eef5f9'; upd(); }, { pri: true }],
      ]);
      B.table(['Leaf', 'Part', 'Colour with iodine', 'Starch?'], Object.values(st.rows).flat().map(([l, p, y]) => [l, p, sw(y ? '#1d1e3c' : '#b8742b') + (y ? 'blue-black' : 'brown'), y ? 'present' : 'absent']));
    };
    B.graph(null); B.mcq(Q.leaf);
    B.now(() => { st.stage = 4; st.rows.varieg = regions().map(([, chl, light, nm]) => [KINDS.varieg, nm, BL.leafStarch({ chlorophyll: chl, light })]); });
    B.say('A variegated leaf after the test is shown. Press <b>Test another leaf</b> and do the steps yourself.');
    upd();
  }

  // ---------- 8. Potometer ----------
  function poto(B) {
    const st = { wind: false, light: true, humid: false, pos: 4, clock: 0, rows: [] }, MIN = 5, RAD = .5, X0 = 150, PX = 3.6;
    const label = () => [st.wind ? 'fan' : 'still air', st.light ? 'bright light' : 'dim light', st.humid ? 'plastic bag' : 'open air'].join(', ');
    const paint = () => {
      let s = BENCH;
      // shoot
      s += `<path d="M90 160 C88 120 94 90 90 46" stroke="#4a6b2a" stroke-width="5" fill="none"/>` + [[62, 70, -30], [118, 64, 30], [64, 104, -25], [116, 100, 28], [70, 134, -20], [112, 132, 22], [90, 40, 0]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="24" ry="10" transform="rotate(${r} ${x} ${y})" fill="#3d8b3a" stroke="#2c6a2a"/>`).join('');
      if (st.humid) s += `<path d="M34 170 C20 90 40 20 90 16 C140 20 160 90 146 170 Z" fill="#dff1fb" fill-opacity=".45" stroke="#9cc3da" stroke-width="2"/>` + [[56, 60], [130, 84], [64, 128], [120, 140]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.5" fill="#9cc3da"/>`).join('');
      // tube, bung and capillary
      s += `<rect x="78" y="158" width="24" height="18" fill="#3a3f47"/><rect x="80" y="176" width="20" height="90" fill="#d6ebf8" stroke="#748191"/><rect x="80" y="258" width="${X0 + 100 * PX - 64}" height="12" fill="#d6ebf8" stroke="#748191"/>`;
      s += `<rect x="118" y="180" width="30" height="50" rx="4" fill="#d6ebf8" stroke="#748191"/><path d="M133 230 v28" stroke="#748191" stroke-width="5"/><rect x="125" y="236" width="16" height="7" rx="2" fill="#e98b2a"/>` + T(133, 174, 'reservoir', 'text-anchor="middle"');
      s += `<rect x="${X0 + (100 - st.pos) * PX - 5}" y="259" width="10" height="10" rx="5" fill="#fff" stroke="#5b6774"/>`;
      for (let i = 0; i <= 100; i += 10) s += `<path d="M${X0 + (100 - i) * PX} 274 v${i % 50 ? 6 : 10}" stroke="#2b3440"/>` + (i % 20 ? '' : T(X0 + (100 - i) * PX, 294, i, 'text-anchor="middle"'));
      s += T(X0 + 50 * PX, 250, 'scale / mm: the bubble moves ← towards the shoot', 'text-anchor="middle"');
      // fan and lamp
      if (st.wind) s += `<g transform="translate(250 92)"><circle r="34" fill="none" stroke="#8d96a3" stroke-width="3"/><g class="bl-spin" style="${ph(.45)}">${[0, 120, 240].map(a => `<ellipse rx="8" ry="26" transform="rotate(${a}) translate(0 -14)" fill="#9aa6b2"/>`).join('')}</g><circle r="5" fill="#4b5563"/><rect x="-4" y="34" width="8" height="40" fill="#8d96a3"/></g>` + [70, 92, 114].map(y => `<path d="M206 ${y} h-40" stroke="#9cc3da" stroke-width="2" stroke-dasharray="6 5"/>`).join('');
      s += `<circle cx="470" cy="70" r="${st.light ? 46 : 18}" fill="url(#bl-glow)" opacity="${st.light ? 1 : .3}"/><path d="M450 40 L490 40 L500 70 L440 70 Z" fill="#2f5d9e"/><circle cx="470" cy="72" r="8" fill="${st.light ? '#fff6c4' : '#a7adb5'}"/>`;
      s += clock(330, 120, mmss(st.clock * 60));
      B.paint(s);
    };
    const time = () => {
      const d = BL.potoDistance(st) * MIN;
      if (st.pos + d > 100) return B.say('The bubble would run off the scale. Reset it first.', 'bad');
      const p0 = st.pos;
      B.run(3000, u => { st.pos = p0 + d * u; st.clock = MIN * u; paint(); }, () => {
        const dist = +d.toFixed(1), rate = dist / MIN, vol = BL.potometerRate(dist, MIN, RAD);
        st.rows = st.rows.filter(r => r[0] !== label()).concat([[label(), dist, rate.toFixed(1), vol.toFixed(2)]]);
        B.say(`${label()}: the bubble moved <b>${dist} mm</b> in ${MIN} min = ${rate.toFixed(1)} mm/min. Water uptake = π × ${RAD}² × ${dist} ÷ ${MIN} = <b>${vol.toFixed(2)} mm³/min</b>.`, 'ok');
        upd();
      });
    };
    const upd = () => {
      paint();
      const tg = (k, on, off) => `<button data-k="${k}" aria-pressed="${st[k]}">${st[k] ? on : off}</button>`;
      B.opts(`<div class="row"><span>Conditions</span><div class="seg" role="group" aria-label="Conditions">${tg('wind', 'Fan on', 'Fan off')}${tg('light', 'Bright light', 'Dim light')}${tg('humid', 'Plastic bag on', 'No bag')}</div></div>`, box =>
        box.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { st[b.dataset.k] = !st[b.dataset.k]; B.say('Conditions changed: ' + label() + '. Leave 5 min to settle, then reset and time.'); upd(); }));
      B.acts([['Time the bubble for 5 min', time, { pri: true }], ['Reset the bubble (open the tap)', () => { const p0 = st.pos; B.run(700, u => { st.pos = lerp(p0, 4, u); st.clock = 0; paint(); }, upd); }]]);
      B.table(['Conditions', 'Distance in 5 min / mm', 'Rate / mm per min', 'Water uptake / mm³ per min'], st.rows);
    };
    B.graph(null); B.mcq(Q.poto);
    B.now(time);
    B.now(() => { st.pos = 4; st.clock = 0; });
    upd();
  }

  // ---------- 9. CO₂ from respiration ----------
  function co2(B) {
    const TUBES = [['A', 'germinating peas', 1, 'peas'], ['B', 'boiled peas (control)', 0, 'peas'], ['C', 'pondweed in light', -1, 'weed'], ['D', 'pondweed in foil (dark)', 1, 'weed']];
    const RED = BL.indicator(0).colour, st = { u: 0, lime: 0, rows: {} };
    const paint = () => {
      let s = BENCH + `<rect x="26" y="236" width="500" height="10" rx="3" fill="url(#bl-wood)"/>`;
      TUBES.forEach(([id, nm, net, what], i) => {
        const x = 40 + i * 100, c = mix(RED, BL.indicator(net).colour, ease(st.u)), weedy = what === 'weed';
        const inside = weedy ? weed(x + 20, 260, 140) : `<path d="M${x} 200 h40" stroke="#8d96a3" stroke-width="3" stroke-dasharray="3 2"/>` + [0, 1, 2, 3, 4].map(j => `<circle cx="${x + 7 + j * 6.5}" cy="${194 - (j % 2) * 5}" r="5" fill="${i === 1 ? '#b8b07a' : '#9cc25a'}" stroke="#6b7a3a"/>`).join('');
        s += tube(x, 110, { w: 40, h: 160, c, f: weedy ? .8 : .32, inside, bung: true, label: id });
        s += T(x + 20, 76, ['peas', 'boiled peas', 'pondweed', 'pondweed + foil'][i], 'text-anchor="middle"');
        if (id === 'D') s += `<rect x="${x - 3}" y="110" width="46" height="150" rx="8" fill="#c9cfd6" opacity=".55"/><path d="M${x} 130 l40 10 M${x} 170 l40 -8 M${x} 210 l40 12" stroke="#fff" stroke-opacity=".7"/>`;
      });
      s += `<circle cx="530" cy="34" r="${14 + 12 * st.u}" fill="url(#bl-glow)"/>` + T(500, 38, 'light', 'text-anchor="end"');
      const lx = 440, bub = st.lime > 0 && st.lime < 1 ? [0, 1, 2, 3].map(j => `<circle cx="${lx + 20 + Math.sin(j * 2 + st.lime * 20) * 4}" cy="${255 - ((st.lime * 4 + j / 4) % 1) * 60}" r="3" fill="#fff" stroke="#9cc3da"/>`).join('') : '';
      s += tube(lx, 110, { w: 40, h: 160, c: mix('#eef6fa', '#f4f3ee', st.lime), f: .5, emul: st.lime, inside: `<path d="M${lx + 20} 60 V250" stroke="#e98b2a" stroke-width="5"/>` + bub, label: 'E' }) + `<path d="M${lx + 20} 60 V112" stroke="#e98b2a" stroke-width="5"/>` + T(lx + 20, 52, 'limewater', 'text-anchor="middle"');
      B.paint(s);
    };
    const upd = () => {
      paint(); B.opts('');
      B.acts([
        ['Seal the tubes and leave for 1 h in light', () => B.run(2600, u => { st.u = u; paint(); }, () => {
          TUBES.forEach(([id, nm, net]) => st.rows[id] = [id, nm, sw(BL.indicator(net).colour) + BL.indicator(net).name, BL.indicator(net).co2]);
          B.say('A: <b>yellow</b> — peas respire and release CO₂. B: stays <b>red</b> — dead peas do not respire. C: <b>purple</b> — photosynthesis uses more CO₂ than respiration makes. D: <b>yellow</b> — in the dark pondweed only respires.', 'ok'); upd();
        }), { pri: st.u === 0, dis: st.u > 0 }],
        ['Breathe out gently through the limewater', () => B.run(2400, u => { st.lime = u; paint(); }, () => {
          st.rows.E = ['E', 'limewater + exhaled air', sw('#f4f3ee') + 'cloudy (milky)', 'CO₂ present: white precipitate'];
          B.say('The limewater turns <b>cloudy (milky)</b>: exhaled air contains carbon dioxide from respiration.', 'ok'); upd();
        }), { dis: st.lime >= 1 }],
        ['Start again', () => { st.u = 0; st.lime = 0; st.rows = {}; B.say(''); upd(); }],
      ]);
      B.table(['Tube', 'Contents', 'Colour after', 'CO₂ level'], Object.values(st.rows));
    };
    B.graph(null); B.mcq(Q.co2);
    B.say('Hydrogencarbonate indicator is <b>red</b> at the CO₂ level of air. It turns yellow with more CO₂ and purple with less.');
    upd();
  }

  TT.tools.biolab = {
    name: 'Biology lab', subject: 'Biology', level: 'Sec 1–4',
    blurb: 'Do the practical experiments on a virtual bench: food tests, amylase with temperature and pH, osmosis, pondweed bubbles, the leaf starch test, a potometer and CO₂ from respiration. Add reagents, heat, record results and solve a challenge.',
    mount(el) {
      const still = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const pre = 'bl-' + Math.random().toString(36).slice(2, 7) + '-';
      let gen = 0, busy = false, inst = 0, lastActs = [];
      el.classList.add('bl-root');
      const groups = [...new Set(PRACS.map(p => p.g))];
      el.innerHTML = `<style>${CSS}</style>
        <div class="bl-pick" id="bl-pick">${groups.map(g => `<div class="bl-grp chips"><b>${g}</b>${PRACS.filter(p => p.g === g).map(p => `<button class="chip" data-p="${p.id}">${p.name}</button>`).join('')}</div>`).join('')}</div>
        <div class="split">
          <div>
            <svg id="bl-svg" class="bl-svg" viewBox="0 0 560 340" role="img" aria-label="Laboratory bench">${DEFS}<g id="bl-g"></g></svg>
            <div id="bl-opts"></div>
            <div class="row" id="bl-acts"></div>
            <p id="bl-say" class="bl-say" aria-live="polite"></p>
          </div>
          <div>
            <h2 id="bl-title" style="margin:0 0 4px"></h2>
            <div class="card bl-card" id="bl-card" style="margin-top:6px"></div>
            <div class="scroll" id="bl-res"></div>
            <svg id="bl-gr" class="bl-svg" viewBox="0 0 400 230" role="img" aria-label="Graph of results" style="display:none;margin-top:8px"></svg>
            <div class="card" id="bl-ch"></div>
          </div>
        </div>`;
      const $ = id => el.querySelector('#' + id);
      // While an animation runs, lock every button so a half-finished step cannot be filed under a new setting.
      const reActs = () => { B.acts(lastActs); el.querySelectorAll('#bl-opts button, #bl-ch button').forEach(b => { b.disabled = busy; }); };
      const B = {
        still, gen: () => gen,
        paint: html => { uid = 0; kp = pre + 'k'; $('bl-g').innerHTML = html; },
        opts: (html, bind) => { $('bl-opts').innerHTML = html; bind && bind($('bl-opts')); },
        acts: list => {
          lastActs = list; const box = $('bl-acts'); box.innerHTML = '';
          list.forEach(([t, fn, o = {}]) => { const b = document.createElement('button'); b.textContent = t; if (o.pri) b.className = 'pri'; b.disabled = busy || !!o.dis || !fn; b.onclick = () => { if (!busy && fn) fn(); }; box.append(b); });
        },
        say: (h, cls = '') => { $('bl-say').innerHTML = h; $('bl-say').className = 'bl-say ' + cls; },
        table: (head, rows, after = '') => {
          $('bl-res').innerHTML = `<table><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.length ? rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('') : `<tr><td colspan="${head.length}"><i>No results yet.</i></td></tr>`}</tbody></table>${after}`;
        },
        // Animate f(u) for u in 0–1 over ms, then done(). Instant when motion is reduced or while setting up the opening example.
        run: (ms, f, done) => {
          const my = gen; busy = true; if (!inst) reActs();
          const fin = () => { busy = false; f(1); done && done(); if (!busy) reActs(); };
          if (still || inst) return fin();
          const t0 = performance.now();
          const step = now => { if (!el.isConnected || my !== gen) return; const u = Math.min(1, (now - t0) / ms); if (u < 1) { f(u); requestAnimationFrame(step); } else fin(); };
          requestAnimationFrame(step);
        },
        now: fn => { inst++; try { fn(); } finally { inst--; } },
        graph: o => {
          const g = $('bl-gr');
          if (!o) { g.style.display = 'none'; return; }
          g.style.display = '';
          const X = x => 52 + (x - o.x0) / (o.x1 - o.x0) * 330, ys = o.pts.map(p => p[1]), y0 = o.y0 ?? 0, y1 = Math.max(o.y1 ?? 1, ...ys.map(v => Math.ceil(v / 5) * 5)), Y = y => 190 - (y - y0) / (y1 - y0) * 170;
          let s = `<line x1="52" y1="${Y(Math.max(0, y0))}" x2="388" y2="${Y(Math.max(0, y0))}" stroke="#5b6774" stroke-width="1.5"/><line x1="52" y1="20" x2="52" y2="190" stroke="#5b6774" stroke-width="1.5"/>`;
          const step = (y1 - y0) / 5;
          for (let i = 0; i <= 5; i++) { const v = y0 + i * step; s += `<path d="M48 ${Y(v)} H388" stroke="#e3e8ee"/><text class="bl-t" x="44" y="${Y(v) + 4}" text-anchor="end">${+v.toFixed(1)}</text>`; }
          o.xs.forEach(x => { s += `<text class="bl-t" x="${X(x)}" y="206" text-anchor="middle">${x}</text>`; });
          s += `<text class="bl-t" x="220" y="224" text-anchor="middle" style="font-size:12px">${o.xl}</text><text class="bl-t" x="14" y="105" text-anchor="middle" transform="rotate(-90 14 105)" style="font-size:12px">${o.yl}</text>`;
          const p = [...o.pts].sort((a, b) => a[0] - b[0]);
          if (p.length > 1) s += `<polyline points="${p.map(([x, y]) => `${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join(' ')}" fill="none" stroke="#2f54eb" stroke-width="2.5" stroke-linejoin="round"/>`;
          s += p.map(([x, y]) => `<circle cx="${X(x).toFixed(1)}" cy="${Y(y).toFixed(1)}" r="4.5" fill="#2f54eb" stroke="#fff" stroke-width="1.5"/>`).join('');
          if (o.mark != null) s += `<path d="M${X(o.mark)} 20 V190" stroke="#0a8754" stroke-width="2" stroke-dasharray="5 4"/><text class="bl-t" x="${X(o.mark) + 4}" y="32" style="fill:#0a8754">no change ≈ ${o.mark.toFixed(2)}</text>`;
          if (!p.length) s += `<text class="bl-t" x="220" y="110" text-anchor="middle" style="font-size:13px;opacity:.6">Results will be plotted here</text>`;
          g.innerHTML = s;
        },
        custom: (html, bind) => { const box = $('bl-ch'); box.innerHTML = html; bind(box); },
        mcq: qs => {
          const box = $('bl-ch');
          const nq = () => {
            const [q, a, why] = TT.pick(qs), order = TT.shuffle(a.map((_, i) => i));
            box.innerHTML = `<b>Challenge</b><p>${q}</p><div class="bl-mc">${order.map(i => `<button data-i="${i}">${a[i]}</button>`).join('')}</div><p id="bl-fb" aria-live="polite"></p><div class="row"><button id="bl-nq">New question</button></div>`;
            box.querySelectorAll('[data-i]').forEach(b => b.onclick = () => {
              const ok = b.dataset.i === '0', fb = box.querySelector('#bl-fb');
              fb.className = ok ? 'ok' : 'bad'; fb.textContent = ok ? 'Correct. ' + why : `Not quite. The answer is: ${a[0]}. ${why}`;
              box.querySelectorAll('[data-i]').forEach(x => x.setAttribute('aria-pressed', x === b));
            });
            box.querySelector('#bl-nq').onclick = nq;
          };
          nq();
        },
      };
      const open = id => {
        const P = PRACS.find(p => p.id === id); gen++; busy = false;
        el.querySelectorAll('#bl-pick [data-p]').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === id));
        $('bl-title').textContent = P.name;
        $('bl-svg').setAttribute('aria-label', P.name + ' apparatus on the bench');
        $('bl-card').innerHTML = `<p><b>Aim:</b> ${P.aim}</p><details><summary><b>Method</b></summary><ol class="steps">${P.method.map(m => `<li>${m}</li>`).join('')}</ol></details><p class="bl-safe"><b>Safety:</b> ${P.safety}</p><p><b>Variables and control:</b> ${P.control}</p>`;
        B.say(''); B.opts(''); B.graph(null);
        P.start(B, el, gen);
      };
      el.querySelectorAll('#bl-pick [data-p]').forEach(b => b.onclick = () => open(b.dataset.p));
      open('food');
    },
  };
})(globalThis.TT = globalThis.TT || {});
