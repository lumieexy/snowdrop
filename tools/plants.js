(TT => {
  // Relative transpiration rate, 0–100, from light, wind and humidity (0–100 %) and temperature (10–40 °C).
  // A teaching model, not measured data: each factor scales the rate, so the rate rises with light, wind and temperature and falls with humidity.
  const cl = (v, a, b) => Math.min(b, Math.max(a, +v || 0));
  TT.plFactors = ({ light = 50, wind = 0, humidity = 50, temp = 25 } = {}) => {
    const l = cl(light, 0, 100) / 100, w = cl(wind, 0, 100) / 100, h = cl(humidity, 0, 100) / 100, t = (cl(temp, 10, 40) - 10) / 30;
    return {
      light: 0.15 + 0.85 * l, // stomata close in the dark; a little water still escapes through the cuticle
      wind: 0.5 + 0.5 * (1 - Math.exp(-w / 0.35)) / (1 - Math.exp(-1 / 0.35)), // wind blows away the humid air round the leaf; levels off in strong wind
      humidity: 1 - 0.8 * h, // humid air: smaller water vapour concentration gradient
      temp: 0.35 + 0.65 * t // warmer: faster evaporation and diffusion
    };
  };
  TT.plRate = c => { const f = TT.plFactors(c); return +(100 * f.light * f.wind * f.humidity * f.temp).toFixed(1); };

  const PARTS = {
    flower: ['Flower', 'The reproductive part. After pollination and fertilisation, the ovary becomes the fruit and the ovules become seeds. Phloem brings it sugar for energy.'],
    leaf: ['Leaf', 'Makes food (glucose) by photosynthesis, using light, carbon dioxide and water. Most water is lost from the leaves by transpiration.'],
    stomata: ['Stomata', 'Tiny pores, mostly on the underside of the leaf. Each is opened and closed by two guard cells. Water vapour diffuses out through them (transpiration); carbon dioxide diffuses in for photosynthesis. They open in light and close in the dark.'],
    stem: ['Stem', 'Holds the leaves up to the light and the flowers up for pollination. It contains the transport tubes: xylem and phloem, together in vascular bundles.'],
    xylem: ['Xylem', 'Carries water and mineral salts UP from the roots to the leaves, in one direction only. The cells are dead, hollow and joined end to end, with walls strengthened by lignin, which also supports the plant.'],
    phloem: ['Phloem', 'Carries food (sugars, as sucrose) from the leaves to all other parts of the plant, up and down. This is called translocation. Phloem cells are living.'],
    roots: ['Roots', 'Hold the plant firmly in the soil and absorb water and mineral salts. Water then moves across the root into the xylem.'],
    roothair: ['Root hairs', 'Long, thin extensions of root cells that give a large surface area. Water enters by osmosis; mineral salts are taken in by active transport.']
  };

  // Challenge questions: {text, inc (true = rate increases), why}. Level 2 (Medium) is the original question set, unchanged.
  const NAMES = { light: 'light intensity', wind: 'wind speed', humidity: 'humidity', temp: 'temperature' };
  const WHYQ = { light: ['more light opens the stomata wider', 'less light makes the stomata close'], wind: ['wind carries the water vapour away from the leaf, keeping the gradient steep', 'in stiller air water vapour builds up round the leaf, so the gradient is smaller'], humidity: ['more humid air makes the water vapour gradient between leaf and air smaller', 'drier air makes the water vapour gradient between leaf and air steeper'], temp: ['warmth speeds up evaporation and diffusion', 'cooler air slows down evaporation and diffusion'] };
  const CLUE = { light: 'Clue: stomata open in the light and close in the dark.', wind: 'Clue: wind blows the water vapour away from around the leaf.', humidity: 'Clue: water vapour diffuses out of the leaf only while the air outside is drier.', temp: 'Clue: warmth speeds up evaporation.' };
  const SCEN = [
    ['Petroleum jelly is spread over the underside of every leaf of a plant. What happens to the rate of transpiration?', false, 'most stomata are on the lower surface; the jelly blocks them, so very little water vapour can diffuse out.'],
    ['A clear plastic bag is tied over a leafy shoot left in the light. After an hour, what happens to the rate of transpiration?', false, 'water vapour builds up inside the bag, so the air round the leaves becomes humid and the water vapour gradient becomes smaller.'],
    ['A potted plant is moved from a still, humid greenhouse to a sunny, windy, dry balcony at the same temperature. What happens to the rate of transpiration?', true, 'more light opens the stomata, and dry, moving air keeps the water vapour gradient steep.'],
    ['Half the leaves are cut off a leafy shoot set up in a potometer. What happens to the rate of water uptake?', false, 'fewer leaves means fewer stomata and less surface for evaporation, so less water is lost and less is pulled up the xylem.'],
    ['A fan is switched on next to a leafy shoot in a potometer. What happens to the speed at which the air bubble moves along the tube?', true, 'moving air carries water vapour away from the leaves, so transpiration and water uptake both speed up.'],
    ['On a hot afternoon a plant loses water faster than its roots can take it in, and its guard cells become flaccid. What happens to the rate of transpiration?', false, 'flaccid guard cells close the stomata, which cuts water loss (the plant may also wilt).'],
    ['Heavy rain on a warm, still afternoon makes the air almost saturated with water vapour. What happens to the rate of transpiration?', false, 'saturated air leaves almost no water vapour gradient between the inside of the leaf and the air.'],
    ['A leafy shoot in a potometer is moved from a cool, dim room into a warm, brightly lit one. What happens to the rate of water uptake?', true, 'light opens the stomata and warmth speeds up evaporation, so more water is lost and more is drawn up.']
  ];
  TT.plMakeQ = (lv = 2, rng = Math.random) => {
    const pick = a => a[Math.floor(rng() * a.length)], rint = (a, b) => a + Math.floor(rng() * (b - a + 1));
    if (lv === 3) {
      if (rint(0, 1)) { const [text, inc, why] = pick(SCEN); return { text, inc, why }; }
      // Two factors change at once, chosen so both push the rate the same way.
      const ks = Object.keys(NAMES), k1 = pick(ks), k2 = pick(ks.filter(k => k !== k1)), D = rint(0, 1) === 1;
      const before = { light: 60, wind: 40, humidity: 50, temp: 25 }, after = { ...before };
      const part = k => {
        const up = k === 'humidity' ? !D : D, [lo, hi] = k === 'temp' ? [18, 32] : k === 'humidity' ? [30, 85] : [20, 80];
        before[k] = up ? lo : hi; after[k] = up ? hi : lo;
        return [`the ${NAMES[k]} ${up ? 'rises' : 'falls'}${k === 'temp' ? ` from ${before[k]} °C to ${after[k]} °C` : k === 'humidity' ? ` from ${before[k]}% to ${after[k]}%` : ''}`, WHYQ[k][up ? 0 : 1]];
      };
      const [t1, w1] = part(k1), [t2, w2] = part(k2);
      return { text: `In one afternoon ${t1} and ${t2}. Nothing else changes. What happens to the rate of transpiration?`, inc: TT.plRate(after) > TT.plRate(before), why: `both changes push the same way: ${w1}, and ${w2}.`, before, after };
    }
    const k = pick(Object.keys(NAMES)), up = rint(0, 1) === 1, base = { light: 60, wind: 40, humidity: 50, temp: 25 };
    const hi = { ...base, [k]: k === 'temp' ? 35 : 90 }, lo = { ...base, [k]: k === 'temp' ? 15 : 10 };
    const inc = up ? TT.plRate(hi) > TT.plRate(lo) : TT.plRate(lo) > TT.plRate(hi);
    const text = `The ${NAMES[k]} ${up ? 'increases' : 'decreases'} and nothing else changes. What happens to the rate of transpiration?`;
    return { text: lv === 1 ? `${text} ${CLUE[k]}` : text, inc, why: `${WHYQ[k][up ? 0 : 1]}. Try it with the ${NAMES[k]} slider.` };
  };

  TT.tools.plants = {
    name: 'Plant parts & transport', subject: 'Science', level: 'P3–Sec 4',
    blurb: 'Explore a flowering plant, watch water rise in the xylem and sugar move in the phloem, and change light, wind, humidity and temperature to see the transpiration rate change.',
    mount(el) {
      const still = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const s = { light: 70, wind: 30, humidity: 60, temp: 30, sel: 'xylem', playing: !still, t: 0, ans: null };
      el.classList.add('pl-root');
      // Water: from a root hair, along a root, up the xylem, into a leaf vein. Sugar: from a leaf into the phloem, then to roots or flower.
      const WATER = ['M146 472 L209 406 L207 404 L207 300 Q160 282 114 264', 'M278 480 L211 421 L207 419 L207 252 L214 250 Q260 228 306 214', 'M168 502 L209 451 L207 449 L207 202 Q170 184 130 172', 'M254 508 L211 466 L207 464 L207 132'];
      const SUGAR = ['M124 266 Q166 284 204 300 L213 303 L213 419 L276 478', 'M300 216 Q258 232 218 250 L213 250 L213 132', 'M136 174 Q172 190 204 201 L213 204 L213 450 L170 500'];
      const LEAVES = [['M204 300 C180 268 140 256 108 262 C128 292 168 308 204 300Z', 'M204 300 Q160 281 110 262', [[176, 284], [150, 274], [128, 266]]],
        ['M216 250 C240 218 280 206 312 212 C292 242 250 258 216 250Z', 'M216 250 Q262 228 310 212', [[240, 240], [266, 230], [290, 220]]],
        ['M204 200 C184 174 150 164 124 170 C140 196 174 208 204 200Z', 'M204 200 Q170 184 126 170', [[180, 192], [156, 182], [136, 176]]]];
      const hairs = [[209, 406, 146, 472], [211, 421, 278, 480], [209, 451, 168, 502], [211, 466, 254, 508]].map(([x1, y1, x2, y2]) => {
        let d = ''; const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
        for (let k = 0; k < 9; k++) { const u = 0.5 + k * 0.055, x = x1 + dx * u, y = y1 + dy * u, sg = k % 2 ? 1 : -1; d += `M${x.toFixed(1)} ${y.toFixed(1)} l${(nx * 7 * sg).toFixed(1)} ${(ny * 7 * sg).toFixed(1)} `; }
        return d;
      }).join('');
      const lab = (o, t, x, y, tx, ty) => { const L = tx < 210; return `<g class="pl-lab" data-o="${o}"><line x1="${x}" y1="${y}" x2="${tx + (L ? 4 : -4)}" y2="${ty}"/><circle cx="${x}" cy="${y}" r="2.4"/><text x="${tx}" y="${ty + 4}" text-anchor="${L ? 'end' : 'start'}">${t}</text></g>`; };
      const petals = [0, 72, 144, 216, 288].map(a => `<ellipse cx="210" cy="100" rx="13" ry="24" transform="rotate(${a} 210 122)" style="fill:url(#pl-pet);stroke:#b0407a;stroke-width:1.2"/>`).join('');
      const stamens = [-40, -15, 15, 40].map(a => { const r = a * Math.PI / 180, x = 210 + Math.sin(r) * 20, y = 122 - Math.cos(r) * 20; return `<line x1="210" y1="122" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" style="stroke:#e2b33a;stroke-width:1.6"/><ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="3.5" ry="2.4" style="fill:#e8a412"/>`; }).join('');
      const SL = [['light', 'Light intensity', 0, 100, '%'], ['wind', 'Wind speed', 0, 100, '%'], ['humidity', 'Humidity', 0, 100, '%'], ['temp', 'Temperature', 10, 40, ' °C']];

      el.innerHTML = `<style>
        .pl-svg{width:100%;height:auto;display:block;background:#fff;border:1px solid var(--line);border-radius:16px}
        .pl-svg [data-o]{cursor:pointer}.pl-svg [data-o]:hover{filter:brightness(1.07)}
        .pl-svg .pl-sel{filter:drop-shadow(0 0 2px #e4002b) drop-shadow(0 0 5px rgba(228,0,43,.5))}
        .pl-lab text{font:700 12.5px Nunito,system-ui,sans-serif;fill:#1f2633}.pl-lab line{stroke:#8a94a6;stroke-width:1}.pl-lab circle{fill:#4b5567}
        .pl-meter{height:22px;border-radius:11px;background:var(--soft);border:1px solid var(--line);overflow:hidden}
        .pl-meter i{display:block;height:100%;width:0;background:linear-gradient(90deg,#7cc4f2,#2f7fd0);transition:width .4s ease}
        .pl-sl{display:grid;grid-template-columns:1fr;gap:2px}.pl-sl input{width:100%}
        @media (prefers-reduced-motion:reduce){.pl-meter i{transition:none}}
      </style>
      <div class="split">
        <div>
          <svg id="pl-svg" class="pl-svg" viewBox="0 0 460 520" role="img" aria-label="A flowering plant with water rising in the xylem and sugar moving in the phloem. Click a part.">
            <defs>
              <linearGradient id="pl-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dff0fb"/><stop offset="1" stop-color="#fbfdff"/></linearGradient>
              <linearGradient id="pl-soil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a57a55"/><stop offset="1" stop-color="#6b4a32"/></linearGradient>
              <linearGradient id="pl-stem" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3f8a35"/><stop offset=".45" stop-color="#8fcf6f"/><stop offset="1" stop-color="#3a7d30"/></linearGradient>
              <linearGradient id="pl-leaf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7cc95a"/><stop offset="1" stop-color="#3b8a2e"/></linearGradient>
              <radialGradient id="pl-pet" cx="50%" cy="80%" r="80%"><stop offset="0" stop-color="#ffe0ef"/><stop offset="1" stop-color="#e86aa6"/></radialGradient>
              <radialGradient id="pl-sun" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff6c2"/><stop offset=".6" stop-color="#ffd23f"/><stop offset="1" stop-color="#ffb300"/></radialGradient>
              <filter id="pl-sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#1c3a12" flood-opacity=".25"/></filter>
            </defs>
            <rect width="460" height="384" fill="url(#pl-sky)"/>
            <g id="pl-sunG"><g id="pl-rays" style="stroke:#ffc21a;stroke-width:3;stroke-linecap:round">${[...Array(12)].map((_, i) => { const a = i * Math.PI / 6; return `<line x1="${(52 + Math.cos(a) * 30).toFixed(1)}" y1="${(52 + Math.sin(a) * 30).toFixed(1)}" x2="${(52 + Math.cos(a) * 42).toFixed(1)}" y2="${(52 + Math.sin(a) * 42).toFixed(1)}"/>`; }).join('')}</g><circle cx="52" cy="52" r="24" fill="url(#pl-sun)"/></g>
            <rect id="pl-dark" width="460" height="384" style="fill:#0d1b33;pointer-events:none"/>
            <g id="pl-mist" style="fill:#9cc3dd;pointer-events:none"></g>
            <g id="pl-windG" style="stroke:#9fb3c8;stroke-width:2;stroke-linecap:round;fill:none;pointer-events:none"></g>
            <g transform="translate(418 30)"><rect x="-7" y="0" width="14" height="110" rx="7" style="fill:#fff;stroke:#8a94a6;stroke-width:2"/><circle cx="0" cy="120" r="12" style="fill:#e53935;stroke:#8a94a6;stroke-width:2"/><rect id="pl-merc" x="-3.5" y="40" width="7" height="80" style="fill:#e53935"/><text id="pl-tt" x="0" y="152" text-anchor="middle" style="font:700 12px Nunito,system-ui,sans-serif;fill:#1f2633"></text></g>
            <rect y="384" width="460" height="136" fill="url(#pl-soil)"/>
            <path d="M0 384 Q60 378 120 385 T240 384 T360 385 T460 383" style="fill:none;stroke:#5a3d27;stroke-width:2"/>
            ${[...Array(60)].map((_, i) => `<circle cx="${(i * 97) % 460}" cy="${392 + (i * 53) % 124}" r="${1 + (i % 3) * 0.7}" fill="#5a3f2a" opacity=".45"/>`).join('')}
            <g data-o="roots" style="fill:none;stroke:#d9c39a;stroke-linecap:round"><path d="M210 384 C210 420 206 460 210 508" style="stroke-width:6"/><path d="M209 406 L146 472 M211 421 L278 480 M209 451 L168 502 M211 466 L254 508" style="stroke-width:3.5"/></g>
            <path d="${hairs}" data-o="roothair" style="fill:none;stroke:#efe2c4;stroke-width:1.3;stroke-linecap:round"/>
            <rect x="201" y="128" width="18" height="260" rx="6" data-o="stem" style="fill:url(#pl-stem);stroke:#2f6a26;stroke-width:1.2" filter="url(#pl-sh)"/>
            <path d="M207 132 L207 404" data-o="xylem" style="fill:none;stroke:#5aa9e6;stroke-width:3.6"/>
            <path d="M213 132 L213 404" data-o="phloem" style="fill:none;stroke:#f0a640;stroke-width:3"/>
            ${LEAVES.map(([d, m, st]) => `<g data-o="leaf" filter="url(#pl-sh)"><path d="${d}" style="fill:url(#pl-leaf);stroke:#2f6a26;stroke-width:1.4"/><path d="${m}" style="fill:none;stroke:#d8f0c4;stroke-width:1.6"/>${st.map(([x, y], i) => `<path d="M${x} ${y} l${i % 2 ? 8 : -8} ${i % 2 ? -8 : 7}" style="fill:none;stroke:#c3e6ab;stroke-width:1"/>`).join('')}</g><g data-o="stomata">${st.map(([x, y]) => `<ellipse cx="${x}" cy="${y + 7}" rx="2.6" ry="1.6" style="fill:#1f4d17;stroke:#bfe5a5;stroke-width:.8"/>`).join('')}</g>`).join('')}
            <g data-o="flower" filter="url(#pl-sh)">${petals}<circle cx="210" cy="122" r="9" style="fill:#ffd54f;stroke:#c99a12;stroke-width:1.2"/>${stamens}<line x1="210" y1="122" x2="210" y2="104" style="stroke:#7cb342;stroke-width:2.2"/><circle cx="210" cy="103" r="3" fill="#558b2f"/></g>
            ${WATER.map((d, i) => `<path id="pl-w${i}" d="${d}" style="fill:none;stroke:none"/>`).join('')}${SUGAR.map((d, i) => `<path id="pl-s${i}" d="${d}" style="fill:none;stroke:none"/>`).join('')}
            <g id="pl-dots" style="pointer-events:none"></g>
            ${lab('flower', 'Flower', 196, 112, 92, 96)}${lab('leaf', 'Leaf', 140, 272, 92, 240)}${lab('roots', 'Roots', 182, 436, 92, 430)}${lab('roothair', 'Root hairs', 156, 466, 92, 488)}
            ${lab('stem', 'Stem', 219, 160, 330, 150)}${lab('stomata', 'Stomata (underside)', 266, 237, 300, 278)}${lab('xylem', 'Xylem: water ↑', 207, 340, 300, 330)}${lab('phloem', 'Phloem: sugar ↕', 213, 362, 300, 356)}
          </svg>
          <div class="chips row" id="pl-parts" aria-label="Plant parts" style="margin-top:8px">${Object.entries(PARTS).map(([k, v]) => `<button class="chip" data-p="${k}">${v[0]}</button>`).join('')}</div>
          <h3 id="pl-name"></h3><p id="pl-fn"></p>
        </div>
        <div>
          <div class="row"><button id="pl-play" class="pri"></button>${TT.speedRow()}</div>
          <b>Transpiration</b>
          <div class="pl-sl">${SL.map(([k, t, a, b]) => `<label for="pl-${k}">${t}: <span id="pl-${k}v"></span></label><input type="range" id="pl-${k}" min="${a}" max="${b}" step="1">`).join('')}</div>
          <p class="big" id="pl-rate" style="font-size:clamp(20px,2.6vw,28px);margin-bottom:4px"></p>
          <div class="pl-meter" role="meter" aria-label="Relative rate of transpiration" aria-valuemin="0" aria-valuemax="100" id="pl-m"><i id="pl-bar"></i></div>
          <ul class="facts" id="pl-why"></ul>
          <svg id="pl-st" class="pl-svg" viewBox="0 0 220 110" role="img" aria-label="Close-up of a stoma and its two guard cells" style="max-width:300px;margin-top:8px"></svg>
          <p class="note">Transpiration is the loss of water vapour from the leaves, mostly through the stomata. Water evaporates from the moist cell walls inside the leaf and diffuses out. This pulls a column of water up the xylem from the roots (the transpiration pull). The rate is measured with a potometer. The numbers here are a simple model, not real measurements.</p>
          <div class="card"><b>Challenge</b><p id="pl-q"></p>
            <div class="row"><button id="pl-up">Rate increases</button><button id="pl-down">Rate decreases</button><button id="pl-new">New question</button>${TT.levelSel('pl')}</div><p id="pl-r" aria-live="polite"></p></div>
        </div>
      </div>`;
      const $ = id => el.querySelector('#' + id), svg = $('pl-svg');
      const lens = {};
      const at = (id, f) => { const p = $(id); const L = lens[id] || (lens[id] = p.getTotalLength()); return L ? p.getPointAtLength(Math.min(f, 1) * L) : { x: 0, y: 0 }; };
      const WHY = {
        light: v => v > 60 ? `Bright light (${v}%): the stomata open wide for photosynthesis, so more water vapour escapes.` : v > 20 ? `Dim light (${v}%): the stomata are only partly open.` : `Dark (${v}%): the stomata close, so transpiration almost stops.`,
        wind: v => v > 50 ? `Windy (${v}%): moving air blows away the water vapour round the leaf, keeping the concentration gradient steep.` : v > 10 ? `Light breeze (${v}%): some humid air is carried away from the leaf.` : `Still air (${v}%): water vapour builds up round the leaf, so it diffuses out more slowly.`,
        humidity: v => v > 70 ? `Humid air (${v}%): the air already holds a lot of water vapour, so the gradient between leaf and air is small and the rate falls.` : v >= 40 ? `Fairly humid air (${v}%): some water vapour is already in the air, so the gradient is moderate and the rate is middling.` : `Dry air (${v}%): a steep water vapour gradient between the leaf and the air, so vapour diffuses out quickly.`,
        temp: v => v >= 28 ? `Warm (${v} °C): water evaporates faster inside the leaf and the molecules diffuse faster.` : `Cool (${v} °C): slower evaporation and diffusion.`
      };
      const update = () => {
        const r = TT.plRate(s);
        SL.forEach(([k, , , , u]) => { $('pl-' + k).value = s[k]; $(`pl-${k}v`).textContent = s[k] + u; });
        $('pl-rate').textContent = `Relative rate: ${r} / 100`; $('pl-bar').style.width = r + '%'; $('pl-m').setAttribute('aria-valuenow', r);
        $('pl-why').innerHTML = SL.map(([k]) => `<li>${WHY[k](s[k])}</li>`).join('');
        $('pl-dark').style.opacity = ((100 - s.light) / 100 * 0.42).toFixed(3);
        $('pl-sunG').style.opacity = (0.25 + 0.75 * s.light / 100).toFixed(2);
        $('pl-merc').setAttribute('y', (110 - (s.temp - 5) * 2.6).toFixed(1)); $('pl-merc').setAttribute('height', ((s.temp - 5) * 2.6 + 10).toFixed(1)); $('pl-tt').textContent = s.temp + ' °C';
        $('pl-mist').innerHTML = [...Array(Math.round(s.humidity / 4))].map((_, i) => `<circle cx="${(i * 131 + 40) % 440 + 10}" cy="${(i * 71) % 330 + 20}" r="${1.4 + (i % 3) * 0.6}" opacity=".55"/>`).join('');
        stoma(); frame();
      };
      const stoma = () => {
        const w = 1 + 12 * s.light / 100, c = 110, g = (x0, sg) => `<path d="M${c + sg * w} 20 C${c + sg * (w + 30)} 18 ${c + sg * (w + 30)} 92 ${c + sg * w} 90 C${c + sg * (w + 8)} 72 ${c + sg * (w + 8)} 38 ${c + sg * w} 20Z" style="fill:#9ad27a;stroke:#3a7d30;stroke-width:2"/>${[35, 55, 75].map(y => `<circle cx="${c + sg * (w + 14)}" cy="${y}" r="3" fill="#2e7d32"/>`).join('')}`;
        $('pl-st').innerHTML = `<rect width="220" height="110" fill="#eef7e6"/><ellipse cx="${c}" cy="55" rx="${w + 1}" ry="30" fill="#33402c"/>${g(0, -1)}${g(0, 1)}<text x="6" y="104" style="font:700 11px Nunito,system-ui,sans-serif;fill:#1f2633">stoma ${s.light > 20 ? 'open' : 'closed'}</text><text x="214" y="104" text-anchor="end" style="font:700 11px Nunito,system-ui,sans-serif;fill:#1f2633">guard cells</text><g id="pl-vap" style="fill:#5aa9e6"></g>`;
      };
      $('pl-st').onclick = () => pick('stomata');
      const frame = () => {
        const t = s.t, r = TT.plRate(s), sp = 0.05 + r / 220, out = [];
        WATER.forEach((_, i) => { for (let j = 0; j < 5; j++) { const p = at('pl-w' + i, (t * sp + j / 5 + i * 0.13) % 1); out.push(`<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="2.8" style="fill:#1e88e5;stroke:#fff;stroke-width:.8"/>`); } });
        SUGAR.forEach((_, i) => { for (let j = 0; j < 4; j++) { const p = at('pl-s' + i, (t * 0.07 + j / 4 + i * 0.21) % 1); out.push(`<rect x="${(p.x - 2.4).toFixed(1)}" y="${(p.y - 2.4).toFixed(1)}" width="4.8" height="4.8" rx="1" style="fill:#f57c00;stroke:#fff;stroke-width:.7"/>`); } });
        // Water vapour leaving the stomata: more and faster when the rate is high, carried sideways by the wind.
        const n = Math.round(r / 14);
        LEAVES.forEach(([, , st]) => st.forEach(([x, y], k) => { for (let j = 0; j < n; j++) { const a = (t * (0.25 + r / 300) + j / Math.max(1, n) + k * 0.31) % 1; out.push(`<circle cx="${(x + a * (8 + s.wind * 0.6)).toFixed(1)}" cy="${(y + 9 + a * 16 - a * a * 4).toFixed(1)}" r="${(1.6 + a * 1.6).toFixed(2)}" style="fill:#90caf9" opacity="${(1 - a).toFixed(2)}"/>`); } }));
        $('pl-dots').innerHTML = out.join('');
        $('pl-windG').innerHTML = s.wind < 3 ? '' : [0, 1, 2, 3, 4, 5].map(j => { const x = ((t * (20 + s.wind * 2.2) + j * 83) % 520) - 60, y = 60 + j * 52; return `<path d="M${x.toFixed(1)} ${y} q14 -6 28 0 t28 0" opacity="${(0.25 + s.wind / 160).toFixed(2)}"/>`; }).join('');
        const vap = $('pl-vap'); if (vap) vap.innerHTML = s.light > 20 ? [0, 1, 2].map(j => { const a = (t * (0.3 + r / 250) + j / 3) % 1; return `<circle cx="${110 + Math.sin(j * 2 + a * 6) * 3}" cy="${(55 - a * 50).toFixed(1)}" r="2.6" opacity="${(1 - a).toFixed(2)}"/>`; }).join('') : '';
      };
      const info = () => {
        $('pl-name').textContent = PARTS[s.sel][0]; $('pl-fn').textContent = PARTS[s.sel][1];
        svg.querySelectorAll('[data-o]').forEach(g => g.classList.toggle('pl-sel', g.dataset.o === s.sel && !g.classList.contains('pl-lab')));
        el.querySelectorAll('[data-p]').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === s.sel));
      };
      const pick = p => { s.sel = p; info(); };
      svg.onclick = e => { const g = e.target.closest('[data-o]'); if (g) pick(g.dataset.o); };
      $('pl-parts').onclick = e => { const b = e.target.closest('[data-p]'); if (b) pick(b.dataset.p); };
      SL.forEach(([k]) => { $('pl-' + k).oninput = e => { s[k] = +e.target.value; update(); }; });

      let running = false, last = 0;
      const tick = now => { if (!el.isConnected || !s.playing) { running = false; return; } s.t += Math.min(0.05, (now - last) / 1000) * (TT.speed || 1); last = now; frame(); requestAnimationFrame(tick); };
      const play = () => { $('pl-play').textContent = s.playing ? 'Pause' : 'Play'; if (s.playing && !running) { running = true; last = performance.now(); requestAnimationFrame(tick); } };
      $('pl-play').onclick = () => { s.playing = !s.playing; play(); };

      // Challenge: predict the effect of changing one factor. The answer comes from the model itself.
      const newQ = () => {
        s.ans = TT.plMakeQ(TT.level('pl'));
        $('pl-q').textContent = s.ans.text;
        $('pl-r').textContent = ''; $('pl-r').className = '';
      };
      const answer = inc => {
        if (!s.ans) return;
        const ok = inc === s.ans.inc;
        $('pl-r').textContent = `${ok ? 'Correct!' : 'Not quite.'} The rate ${s.ans.inc ? 'increases' : 'decreases'}: ${s.ans.why}`;
        $('pl-r').className = ok ? 'ok' : 'bad';
      };
      $('pl-up').onclick = () => answer(true); $('pl-down').onclick = () => answer(false); $('pl-new').onclick = newQ; $('pl-lvl').onchange = newQ;

      info(); update(); newQ(); s.t = still ? 2.3 : 0; frame(); play();
    }
  };
  // Printable worksheet questions (worksheet.js): the challenge above as plain text.
  TT.qmakers.plants = { make: lv => { const Q = TT.plMakeQ(lv); return { q: Q.text, a: Q.inc ? 'Rate increases' : 'Rate decreases', choices: ['Rate increases', 'Rate decreases'] }; } };
})(globalThis.TT = globalThis.TT || {});
