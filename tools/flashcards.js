(TT => {
  // Pure logic first, so checks/flashcards.js can test it in node.
  // One card per line: "front | back", or "front: back" when there is no " | ".
  TT.flashParse = text => String(text || '').split('\n').map(line => {
    const bar = line.indexOf('|'), sep = bar >= 0 ? bar : line.indexOf(':');
    if (sep < 0) return null;
    const front = line.slice(0, sep).trim(), back = line.slice(sep + 1).trim();
    return front && back ? { front, back, tag: '' } : null;
  }).filter(Boolean);

  // Fisher–Yates with an injectable rng (0 ≤ r < 1).
  TT.flashShuffle = (cards, rng = Math.random) => {
    const a = cards.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };

  // Study queue: "got" retires the card, "again" puts it back a few places later.
  TT.flashStart = cards => ({ queue: cards.map((_, i) => i), known: [], again: 0, total: cards.length });
  TT.flashAnswer = (state, result, gap = 3) => {
    const [cur, ...rest] = state.queue;
    if (cur === undefined) return state;
    if (result === 'got') return { ...state, queue: rest, known: [...state.known, cur] };
    const at = Math.min(gap, rest.length);
    return { ...state, queue: [...rest.slice(0, at), cur, ...rest.slice(at)], again: state.again + 1 };
  };

  // ---- Picture cards: generated SVG pictures to read (clock, vernier, scales, shapes …) ----
  // Every make(rng) returns { svg, prompt, answer, working, key, v }. v holds the true values
  // (integers in the smallest unit) so checks/flashpics.js can read the SVG back and compare.
  const P = TT.flashPics = { types: [] };
  const PIC = new WeakSet();                 // only cards made here may render their svg
  P.isPic = c => PIC.has(c);
  P.rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
  const pk = (r, a) => a[Math.floor(r() * a.length)];
  const mix = (r, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const q = v => +(+v).toFixed(2);           // svg coordinate
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const pad2 = n => String(n).padStart(2, '0');
  const neg = s => String(s).replace('-', '−');
  const dp = (n, d) => neg((n / 10 ** d).toFixed(d)); // integer n in units of 10^-d → "2.34"
  const INK = '#16181f', BLUE = '#3653d4', RED = '#d6336c', MUT = '#5a6070', SOFT = '#eef1f6', EDGE = '#9aa3b8';
  const SVG = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Picture to read" font-family="system-ui,-apple-system,'Segoe UI',Roboto,sans-serif">${body}</svg>`;
  const T = (x, y, s, size = 14, o = '') => `<text x="${q(x)}" y="${q(y)}" font-size="${size}"${/text-anchor/.test(o) ? '' : ' text-anchor="middle"'}${/fill=/.test(o) ? '' : ` fill="${INK}"`} ${o}>${esc(s)}</text>`;
  const L = (x1, y1, x2, y2, o = '') => `<line x1="${q(x1)}" y1="${q(y1)}" x2="${q(x2)}" y2="${q(y2)}" stroke="${INK}" stroke-width="2" ${o}/>`;
  const rad = d => d * Math.PI / 180;
  const pol = (cx, cy, r, deg) => [cx + r * Math.sin(rad(deg)), cy - r * Math.cos(rad(deg))]; // deg clockwise from 12 o'clock
  const pts = a => a.map(p => q(p[0]) + ',' + q(p[1])).join(' ');
  const add = (subject, level, id, name, make) => P.types.push({ id, name, subject, level, make });

  // Tell the time: hour hand creeps on with the minutes (30° per hour + 0.5° per minute).
  const clock = (id, name, level, mins) => add('Maths', level, id, name, r => {
    const h = ri(r, 1, 12), m = mins(r), ha = (h % 12) * 30 + m / 2, ma = m * 6;
    let tk = '';
    for (let i = 0; i < 60; i++) { const [a, b] = pol(120, 120, i % 5 ? 93 : 86, i * 6), [c, d] = pol(120, 120, 99, i * 6); tk += `M${q(a)} ${q(b)}L${q(c)} ${q(d)}`; }
    let nums = '';
    for (let i = 1; i <= 12; i++) { const [x, y] = pol(120, 120, 73, i * 30); nums += T(x, y + 8, i, 23, 'font-weight="600"'); }
    const words = TT.timeWords ? TT.timeWords(h, m) : '';
    return {
      svg: SVG(240, 240, `<circle cx="120" cy="120" r="111" fill="#fff" stroke="${INK}" stroke-width="5"/><circle cx="120" cy="120" r="103" fill="#f7f8fc"/>
<path d="${tk}" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>${nums}
<g class="fcp-hr" transform="rotate(${q(ha)} 120 120)"><line x1="120" y1="134" x2="120" y2="64" stroke="${INK}" stroke-width="10" stroke-linecap="round"/></g>
<g class="fcp-min" transform="rotate(${q(ma)} 120 120)"><line x1="120" y1="138" x2="120" y2="30" stroke="${BLUE}" stroke-width="6" stroke-linecap="round"/></g>
<circle cx="120" cy="120" r="7" fill="${INK}"/><circle cx="120" cy="120" r="2.5" fill="#fff"/>`),
      prompt: 'What time is it?', answer: `${h}:${pad2(m)}`, working: words, key: 'clock' + h + ':' + m, v: { h, m },
    };
  });
  clock('clock-half', "Clock: o'clock and half past", 'P1', r => pk(r, [0, 30]));
  clock('clock-5', 'Clock: quarter past/to, 5 minutes', 'P2', r => ri(r, 0, 11) * 5);
  clock('clock-1', 'Clock: to the minute', 'P3', r => ri(r, 0, 59));

  // Ruler: a pencil from one mark to another, read to the nearest mm.
  add('Maths', 'P2–P4', 'ruler', 'Ruler: length to the nearest mm', r => {
    const s = pk(r, [0, 0, 0, 10, 20]), len = ri(r, 18, 95), e = s + len, cm = Math.max(10, Math.ceil(e / 10) + 1);
    const PX = 5.4, X = mm => 26 + mm * PX, W = X(cm * 10) + 26;
    let tk = '', lab = '';
    for (let mm = 0; mm <= cm * 10; mm++) { tk += `M${q(X(mm))} 96v${mm % 10 ? (mm % 5 ? 10 : 16) : 24}`; if (mm % 10 === 0) lab += T(X(mm), 140, mm / 10, 16, 'font-weight="600"'); }
    const xs = X(s), xe = X(e);
    return {
      svg: SVG(q(W), 180, `<rect x="8" y="96" width="${q(W - 16)}" height="64" rx="6" fill="#fdf1c4" stroke="#b8923a" stroke-width="2"/>
<path class="fcp-rule" data-mm0="0" d="${tk}" stroke="${INK}" stroke-width="1.6"/>${lab}${T(W - 22, 154, 'cm', 13, `fill="${MUT}"`)}
<line class="fcp-ends" x1="${q(xs)}" y1="30" x2="${q(xs)}" y2="96" stroke="${MUT}" stroke-dasharray="4 4" stroke-width="1.5"/><line class="fcp-ends" x1="${q(xe)}" y1="30" x2="${q(xe)}" y2="96" stroke="${MUT}" stroke-dasharray="4 4" stroke-width="1.5"/>
<rect x="${q(xs)}" y="40" width="14" height="30" fill="#f2a5b8" stroke="${INK}" stroke-width="1.5"/>
<rect x="${q(xs + 14)}" y="40" width="${q(xe - xs - 40)}" height="30" fill="#ffcc29" stroke="${INK}" stroke-width="1.5"/>
<path d="M${q(xe - 26)} 40L${q(xe)} 55L${q(xe - 26)} 70Z" fill="#f3d9a8" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/><path d="M${q(xe - 8)} 51.5L${q(xe)} 55L${q(xe - 8)} 58.5Z" fill="${INK}"/>`),
      prompt: 'How long is the pencil? (nearest mm)',
      answer: `${dp(len, 1)} cm (${len} mm)`,
      working: s ? `ends at ${dp(e, 1)} cm − starts at ${dp(s, 1)} cm = ${dp(len, 1)} cm` : `starts at 0, ends at ${dp(e, 1)} cm`,
      key: 'ruler' + s + ':' + len, v: { s, len },
    };
  });

  // Vertical scale with a liquid level (measuring cylinder, thermometer, burette).
  // i runs over tick indices lo..hi; yOf(i) gives the tick's y. The level sits at y = lvl.
  const vticks = (x, lo, hi, yOf, len, cls, extra) => { let d = ''; for (let i = lo; i <= hi; i++) d += `M${x} ${q(yOf(i))}h${len(i)}`; return `<path class="${cls}" data-i0="${lo}" ${extra} d="${d}" stroke="${INK}" stroke-width="1.6"/>`; };
  const meniscus = (x1, x2, y, bottom, fill) => `<path d="M${x1} ${bottom}L${x1} ${q(y - 8)}Q${(x1 + x2) / 2} ${q(y + 8)} ${x2} ${q(y - 8)}L${x2} ${bottom}Z" fill="${fill}"/><path class="fcp-men" d="M${x1} ${q(y - 8)}Q${(x1 + x2) / 2} ${q(y + 8)} ${x2} ${q(y - 8)}" fill="none" stroke="${BLUE}" stroke-width="2"/>`;

  add('Science', 'P3–Sec 2', 'cylinder', 'Measuring cylinder (cm³)', r => {
    const c = pk(r, [{ dv: 2, d: 1 }, { dv: 10, d: 1 }, { dv: 20, d: 1 }]); // dv in tenths of cm³: 0.2, 1, 2
    const N = ri(r, 4, 46), lo = Math.max(0, Math.min(N - 9, 32)), hi = lo + 18, SP = 15, yOf = i => 50 + (hi - i) * SP;
    const val = N * c.dv, fmt = v => c.dv % 10 ? dp(v, 1) : String(v / 10), base = Math.floor(N / 5) * 5, k = N - base;
    let lab = '';
    for (let i = lo; i <= hi; i++) if (i % 5 === 0) lab += T(112, yOf(i) + 6, fmt(i * c.dv), 16, 'text-anchor="start" font-weight="600"');
    return {
      svg: SVG(240, 360, `<rect x="70" y="20" width="120" height="330" fill="#f6f9ff"/>${meniscus(71, 189, yOf(N), 350, 'rgba(84,140,240,.35)')}
<path d="M70 20V350M190 20V350" stroke="${EDGE}" stroke-width="4"/>${vticks(72, lo, hi, yOf, i => i % 5 ? 18 : 34, 'fcp-tk', `data-dv="${c.dv}"`)}${lab}${T(206, 40, 'cm³', 15, `fill="${MUT}"`)}`),
      prompt: 'Read the measuring cylinder.',
      answer: `${fmt(val)} cm³`,
      working: `each small division = ${fmt(c.dv)} cm³; ` + (k ? `bottom of the meniscus is ${k} division${k > 1 ? 's' : ''} above ${fmt(base * c.dv)}` : `bottom of the meniscus is on the ${fmt(val)} mark`),
      key: 'cyl' + c.dv + ':' + N, v: { tenths: val },
    };
  });

  add('Science', 'P4–Sec 2', 'thermo', 'Thermometer (°C)', r => {
    const t = ri(r, -8, 105), lo = t - 12, hi = t + 12, SP = 11, yOf = i => 45 + (hi - i) * SP;
    let lab = '';
    for (let i = lo; i <= hi; i++) if (i % 10 === 0) lab += T(160, yOf(i) + 6, neg(i), 16, 'text-anchor="start" font-weight="600"');
    const base = Math.floor(t / 10) * 10, k = t - base;
    return {
      svg: SVG(240, 360, `<rect x="96" y="15" width="48" height="340" rx="24" fill="#f6f9ff" stroke="${EDGE}" stroke-width="3"/>
<rect class="fcp-col" x="114" y="${q(yOf(t))}" width="12" height="${q(340 - yOf(t))}" fill="#e03131"/>
${vticks(128, lo, hi, yOf, i => i % 10 ? (i % 5 ? 7 : 11) : 15, 'fcp-tk', '')}${lab}${T(200, 30, '°C', 15, `fill="${MUT}"`)}`),
      prompt: 'What temperature does the thermometer show?',
      answer: `${neg(t)} °C`,
      working: `each small mark = 1 °C; ` + (k ? `the top of the liquid is ${k} mark${k > 1 ? 's' : ''} above ${neg(base)} °C` : `the top of the liquid is on the ${neg(t)} mark`),
      key: 'th' + t, v: { t },
    };
  });

  add('Chemistry', 'Sec 3–4', 'burette', 'Burette (to 0.05 cm³)', r => {
    const R = ri(r, 20, 980) * 5, i0 = Math.floor(R / 10), half = R % 10 === 5;  // R in hundredths of cm³
    const lo = Math.max(0, Math.min(i0 - 10, 500 - 21)), hi = lo + 21, SP = 13, yOf = i => 40 + (i - lo) * SP, yl = yOf(i0) + (half ? SP / 2 : 0);
    let lab = '';
    for (let i = lo; i <= hi; i++) if (i % 10 === 0) lab += T(160, yOf(i) + 6, i / 10, 16, 'text-anchor="start" font-weight="600"');
    return {
      svg: SVG(240, 360, `<rect x="92" y="15" width="56" height="335" fill="#f6f9ff"/>${meniscus(93, 147, q(yl), 350, 'rgba(84,140,240,.35)')}
<path d="M92 15V350M148 15V350" stroke="${EDGE}" stroke-width="4"/>${vticks(94, lo, hi, yOf, i => i % 10 ? (i % 5 ? 14 : 22) : 34, 'fcp-tk', 'data-down="1"')}${lab}
${T(200, 30, 'cm³', 15, `fill="${MUT}"`)}<path d="M200 300v40m-7 -10l7 10l7 -10" stroke="${MUT}" stroke-width="2" fill="none"/>${T(200, 290, 'reads', 12, `fill="${MUT}"`)}`),
      prompt: 'Read the burette.',
      answer: `${dp(R, 2)} cm³`,
      working: 'the scale reads downward, 0.1 cm³ per mark; ' + (half ? `meniscus halfway between ${dp(i0, 1)} and ${dp(i0 + 1, 1)} → ${dp(R, 2)} cm³` : `meniscus on the ${dp(i0, 1)} mark → ${dp(R, 2)} cm³`),
      key: 'bur' + R, v: { R },
    };
  });

  // Vernier calipers: 10 vernier divisions span 9 mm, so the least count is 0.01 cm.
  add('Physics', 'Sec 3–4', 'vernier', 'Vernier calipers (0.01 cm)', r => {
    const R = ri(r, 12, 1195), mm = Math.floor(R / 10), k = R % 10, x0 = R / 10; // R in hundredths of a cm; x0 in mm
    const S = Math.floor(x0 / 10) * 10 - 3, PX = 30, X = m => 30 + (m - S) * PX, W = X(S + 23) + 30;
    let ms = '', lab = '';
    for (let m = Math.max(0, S); m <= S + 23; m++) { ms += `M${q(X(m))} 100v${m % 10 ? (m % 5 ? -12 : -19) : -28}`; if (m % 10 === 0) lab += T(X(m), 62, m / 10, 18, 'font-weight="600"'); }
    let vs = '', vl = '';
    for (let i = 0; i <= 10; i++) { const x = X(x0 + 0.9 * i); vs += `M${q(x)} 100v${i % 5 ? 15 : 25}`; if (i % 5 === 0) vl += T(x, 144, i, 15); }
    return {
      svg: SVG(q(W), 190, `<rect x="10" y="30" width="${q(W - 20)}" height="70" rx="4" fill="${SOFT}" stroke="${EDGE}" stroke-width="2"/>
<rect x="${q(X(x0) - 26)}" y="100" width="${q(9 * PX + 52)}" height="62" rx="4" fill="#fff4cc" stroke="#c9a227" stroke-width="2"/>
<path class="fcp-ms" data-mm0="${Math.max(0, S)}" d="${ms}" stroke="${INK}" stroke-width="1.7"/><path class="fcp-vs" d="${vs}" stroke="${INK}" stroke-width="1.7"/>${lab}${vl}
${T(W - 26, 24, 'main scale / cm', 12, `text-anchor="end" fill="${MUT}"`)}${T(X(x0) + 4.5 * PX, 180, 'vernier scale', 12, `fill="${MUT}"`)}`),
      prompt: 'Read the vernier calipers.',
      answer: `${dp(R, 2)} cm`,
      working: `main scale ${dp(mm, 1)} cm + vernier ${dp(k, 2)} cm (line ${k} lines up) = ${dp(R, 2)} cm`,
      key: 'vern' + R, v: { R },
    };
  });

  // Micrometer: sleeve in 0.5 mm, thimble 50 divisions of 0.01 mm. Thimble kept at 5–45 so no half-mm mark is borderline.
  add('Physics', 'Sec 3–4', 'micrometer', 'Micrometer screw gauge (0.01 mm)', r => {
    const half = ri(r, 1, 48), t = ri(r, 5, 45), R = half * 50 + t, e = R / 100; // R in 0.01 mm
    const S = Math.floor(Math.floor(e) / 5) * 5, W0 = S - 1, PX = 44, X = m => 40 + (m - W0) * PX, xe = X(e), Y = 110, SP = 10;
    let up = '', lo = '', lab = '';
    for (let m = Math.max(0, W0); m <= e; m++) { up += `M${q(X(m))} ${Y}v${m % 5 ? -16 : -24}`; if (m % 5 === 0) lab += T(X(m), Y - 32, m, 17, 'font-weight="600"'); }
    for (let m = Math.max(0, W0); m + 0.5 <= e; m++) lo += `M${q(X(m + 0.5))} ${Y}v16`;
    let th = '', tl = '';
    for (let o = -6; o <= 6; o++) { const d = (t + o + 50) % 50, y = Y - o * SP; th += `M${q(xe)} ${y}h${d % 5 ? 13 : 24}`; if (d % 5 === 0) tl += T(xe + 30, y + 5, d, 14, 'text-anchor="start"'); }
    return {
      svg: SVG(q(xe + 200), 220, `<defs><linearGradient id="fcp-th" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c7cedc"/><stop offset=".45" stop-color="#f4f6fa"/><stop offset="1" stop-color="#b9c1d1"/></linearGradient></defs>
<rect x="10" y="70" width="${q(xe - 6)}" height="80" fill="${SOFT}" stroke="${EDGE}" stroke-width="2"/><line x1="10" y1="${Y}" x2="${q(xe)}" y2="${Y}" stroke="${INK}" stroke-width="1.7"/>
<path class="fcp-su" data-mm0="${Math.max(0, W0)}" d="${up}" stroke="${INK}" stroke-width="1.7"/><path class="fcp-sl" d="${lo}" stroke="${INK}" stroke-width="1.7"/>${lab}
<rect class="fcp-edge" x="${q(xe)}" y="40" width="180" height="140" rx="6" fill="url(#fcp-th)" stroke="${EDGE}" stroke-width="2"/>
<path class="fcp-tt" data-d0="${(t + 44) % 50}" d="${th}" stroke="${INK}" stroke-width="1.7"/>${tl}${T(30, 200, 'mm', 12, `fill="${MUT}"`)}`),
      prompt: 'Read the micrometer screw gauge.',
      answer: `${dp(R, 2)} mm`,
      working: `sleeve ${dp(half * 5, 1)} mm + thimble ${t} × 0.01 = ${dp(t, 2)} mm → ${dp(R, 2)} mm`,
      key: 'mic' + R, v: { R },
    };
  });

  // Round dials: weighing scale (full turn) and meters (100° arc). Pointer sits exactly on a tick.
  add('Maths', 'P2–P4', 'scale', 'Weighing scale dial (g / kg)', r => {
    const c = pk(r, [{ n: 50, dv: 20, lab: 5, u: 'g' }, { n: 50, dv: 10, lab: 5, u: 'g' }, { n: 40, dv: 50, lab: 4, u: 'g' }, { n: 50, dv: 100, lab: 10, mid: 5, u: 'kg' }]);
    const N = ri(r, 2, Math.round(c.n * 0.9)), g = N * c.dv, a = 360 * N / c.n, cx = 140, cy = 172, R0 = 112;
    const show = v => c.u === 'kg' ? dp(v / 100, 1) : String(v);
    let tk = '', lab = '';
    for (let i = 0; i < c.n; i++) {
      const big = i % c.lab === 0, mid = c.mid && i % c.mid === 0, [x1, y1] = pol(cx, cy, R0 - 2, 360 * i / c.n), [x2, y2] = pol(cx, cy, R0 - (big ? 20 : mid ? 14 : 9), 360 * i / c.n);
      tk += `M${q(x1)} ${q(y1)}L${q(x2)} ${q(y2)}`;
      if (big) { const [x, y] = pol(cx, cy, R0 - 38, 360 * i / c.n); lab += T(x, y + 6, c.u === 'kg' ? i * c.dv / 1000 : i * c.dv, 15, 'font-weight="600"'); }
    }
    const ans = c.u === 'kg' ? `${dp(g / 100, 1)} kg` : `${g} g` + (g >= 1000 ? ` (${Math.floor(g / 1000)} kg ${g % 1000} g)` : '');
    const base = Math.floor(N / c.lab) * c.lab, k = N - base;
    return {
      svg: SVG(280, 300, `<rect x="120" y="22" width="40" height="30" fill="#c9cfdd"/><rect x="30" y="10" width="220" height="16" rx="8" fill="#aeb6c8"/>
<rect x="8" y="44" width="264" height="252" rx="28" fill="#e7ebf3" stroke="${EDGE}" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="${R0 + 6}" fill="#fff" stroke="${INK}" stroke-width="4"/>
<path class="fcp-tk" data-n="${c.n}" d="${tk}" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>${lab}${T(cx, cy + 46, c.u, 20, `fill="${MUT}"`)}
<g class="fcp-nd" transform="rotate(${q(a)} ${cx} ${cy})"><path d="M${cx} ${cy + 16}L${cx - 4} ${cy}L${cx} ${cy - 104}L${cx + 4} ${cy}Z" fill="${RED}"/></g><circle cx="${cx}" cy="${cy}" r="8" fill="${INK}"/>`),
      prompt: 'What mass does the scale show?', answer: ans,
      working: `each small mark = ${show(c.dv)} ${c.u}; ` + (k ? `pointer is ${k} mark${k > 1 ? 's' : ''} past ${show(base * c.dv)} ${c.u}` : `pointer is on the ${show(g)} mark`),
      key: 'sc' + c.n + c.dv + ':' + N, v: { N, n: c.n, dv: c.dv, u: c.u },
    };
  });

  const meter = (id, name, u, configs) => add('Physics', 'Sec 3–4', id, name, r => {
    const c = pk(r, configs), N = ri(r, 2, c.n - 1), cx = 160, cy = 210, R0 = 150, ang = i => -50 + 100 * i / c.n;
    let tk = '', lab = '';
    for (let i = 0; i <= c.n; i++) {
      const big = i % c.lab === 0, mid = i % c.mid === 0, [x1, y1] = pol(cx, cy, R0, ang(i)), [x2, y2] = pol(cx, cy, R0 - (big ? 18 : mid ? 13 : 8), ang(i));
      tk += `M${q(x1)} ${q(y1)}L${q(x2)} ${q(y2)}`;
      if (big) { const [x, y] = pol(cx, cy, R0 - 32, ang(i)); lab += T(x, y + 5, i ? dp(i * c.dv, c.d) : '0', 15, 'font-weight="600"'); }
    }
    const base = Math.floor(N / c.mid) * c.mid, k = N - base;
    return {
      svg: SVG(320, 250, `<rect x="8" y="10" width="304" height="232" rx="18" fill="#e7ebf3" stroke="${EDGE}" stroke-width="2"/><rect x="24" y="24" width="272" height="160" rx="10" fill="#fff" stroke="${EDGE}"/>
<path d="M${pts([pol(cx, cy, R0, -50)])}A${R0} ${R0} 0 0 1 ${pts([pol(cx, cy, R0, 50)])}" fill="none" stroke="${INK}" stroke-width="2"/>
<path class="fcp-tk" data-n="${c.n}" d="${tk}" stroke="${INK}" stroke-width="1.8"/>${lab}${T(cx, 160, u, 34, 'font-weight="700"')}
<g class="fcp-nd" transform="rotate(${q(ang(N))} ${cx} ${cy})"><line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - R0 + 2}" stroke="${RED}" stroke-width="3" stroke-linecap="round"/></g>
<circle cx="${cx}" cy="${cy}" r="10" fill="${INK}"/>`),
      prompt: `What is the ${u === 'A' ? 'ammeter' : 'voltmeter'} reading?`,
      answer: `${dp(N * c.dv, c.d)} ${u}`,
      working: `each small division = ${dp(c.dv, c.d)} ${u}; ` + (k ? `needle is ${k} division${k > 1 ? 's' : ''} past ${dp(base * c.dv, c.d)} ${u}` : `needle is on the ${dp(N * c.dv, c.d)} mark`),
      key: id + c.n + c.dv + ':' + N, v: { N, n: c.n, dv: c.dv, d: c.d },
    };
  });
  // dv is in units of 10^-d: 0.02 A, 0.1 A, 0.1 V, 0.5 V.
  meter('ammeter', 'Ammeter dial (A)', 'A', [{ n: 50, dv: 2, d: 2, lab: 10, mid: 5 }, { n: 30, dv: 1, d: 1, lab: 5, mid: 5 }]);
  meter('voltmeter', 'Voltmeter dial (V)', 'V', [{ n: 50, dv: 1, d: 1, lab: 10, mid: 5 }, { n: 30, dv: 5, d: 1, lab: 10, mid: 2 }]);

  // Protractor: one arm on a 0° line; read the scale that starts at 0 on that arm.
  add('Maths', 'P4–P5', 'protractor', 'Protractor: measure the angle', r => {
    const th = ri(r, 8, 172), left = r() < 0.5, a = left ? 180 - th : th, cx = 200, cy = 212, R0 = 176;
    const P2 = d => [cx + R0 * Math.cos(rad(d)), cy - R0 * Math.sin(rad(d))];
    let tk = '', lab = '';
    for (let d = 0; d <= 180; d++) {
      const l = d % 10 ? (d % 5 ? 6 : 10) : 16, [x1, y1] = P2(d), x2 = cx + (R0 - l) * Math.cos(rad(d)), y2 = cy - (R0 - l) * Math.sin(rad(d));
      tk += `M${q(x1)} ${q(y1)}L${q(x2)} ${q(y2)}`;
      if (d % 10 === 0) {
        const o = [cx + (R0 - 26) * Math.cos(rad(d)), cy - (R0 - 26) * Math.sin(rad(d)) + 4], n = [cx + (R0 - 46) * Math.cos(rad(d)), cy - (R0 - 46) * Math.sin(rad(d)) + 4];
        lab += T(o[0], o[1], 180 - d, 11) + T(n[0], n[1], d, 11, `fill="${BLUE}"`);
      }
    }
    const arc = r2 => { const [x1, y1] = [cx + r2 * Math.cos(rad(left ? 180 : 0)), cy - r2 * Math.sin(rad(left ? 180 : 0))], [x2, y2] = [cx + r2 * Math.cos(rad(a)), cy - r2 * Math.sin(rad(a))]; return `M${q(x1)} ${q(y1)}A${r2} ${r2} 0 0 ${left ? 1 : 0} ${q(x2)} ${q(y2)}`; };
    return {
      svg: SVG(400, 232, `<path d="M${cx - R0} ${cy}A${R0} ${R0} 0 0 1 ${cx + R0} ${cy}Z" fill="rgba(54,83,212,.07)" stroke="${EDGE}" stroke-width="2"/>
<path d="${tk}" stroke="${INK}" stroke-width="1.2"/>${lab}<path d="M${cx - 60} ${cy}A60 60 0 0 1 ${cx + 60} ${cy}" fill="none" stroke="${EDGE}"/>
<line x1="${cx}" y1="${cy}" x2="${left ? cx - R0 - 14 : cx + R0 + 14}" y2="${cy}" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
<g class="fcp-arm" transform="rotate(${-a} ${cx} ${cy})"><line x1="${cx}" y1="${cy}" x2="${cx + R0 + 14}" y2="${cy}" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/></g>
<path d="${arc(28)}" fill="none" stroke="${RED}" stroke-width="2.5"/><circle cx="${cx}" cy="${cy}" r="4" fill="${INK}"/>`),
      prompt: 'What is the size of the angle?', answer: `${th}°`,
      working: left ? `the left arm is on 0° of the outer (black) scale, so read the outer scale: ${th}°` : `the right arm is on 0° of the inner (blue) scale, so read the inner scale: ${th}°`,
      key: 'pro' + th + left, v: { th, left },
    };
  });

  // ---- Maths pictures ----
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  add('Maths', 'P2–P4', 'fraction', 'Fraction of a shape shaded', r => {
    const kind = pk(r, ['bar', 'grid', 'circle']);
    let n, parts = [];
    if (kind === 'bar') { n = ri(r, 2, 10); const w = 360 / n; for (let i = 0; i < n; i++) parts.push(`x="${q(20 + i * w)}" y="50" width="${q(w)}" height="90"`); }
    else if (kind === 'grid') { const [rw, cl] = pk(r, [[2, 2], [2, 3], [2, 4], [3, 3], [3, 4], [2, 5], [4, 4]]); n = rw * cl; const s = Math.min(320 / cl, 170 / rw); for (let i = 0; i < n; i++) parts.push(`x="${q(200 - cl * s / 2 + (i % cl) * s)}" y="${q(95 - rw * s / 2 + Math.floor(i / cl) * s)}" width="${q(s)}" height="${q(s)}"`); }
    else { n = ri(r, 2, 10); }
    const k = ri(r, 1, n - 1), on = new Set(mix(r, [...Array(n).keys()]).slice(0, k));
    const fill = i => on.has(i) ? 'class="fcp-pt fcp-sh" fill="#7c9cff"' : 'class="fcp-pt" fill="#fff"';
    let body = '';
    if (kind === 'circle') for (let i = 0; i < n; i++) { const [x1, y1] = pol(200, 95, 85, 360 * i / n), [x2, y2] = pol(200, 95, 85, 360 * (i + 1) / n); body += `<path ${fill(i)} d="M200 95L${q(x1)} ${q(y1)}A85 85 0 0 1 ${q(x2)} ${q(y2)}Z" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`; }
    else parts.forEach((p, i) => { body += `<rect ${fill(i)} ${p} stroke="${INK}" stroke-width="2.5"/>`; });
    const g = gcd(k, n);
    return {
      svg: SVG(400, 190, body), prompt: 'What fraction of the shape is shaded?',
      answer: `${k}/${n}` + (g > 1 ? ` = ${k / g}/${n / g}` : ''), working: `${k} of the ${n} equal parts are shaded`,
      key: 'fr' + kind + n + ':' + k + ':' + [...on].sort().join(','), v: { k, n },
    };
  });

  add('Maths', 'P2–P5', 'numline', 'Number line: what number is at the arrow?', r => {
    const st = pk(r, [{ s: 1, d: 0 }, { s: 2, d: 0 }, { s: 5, d: 0 }, { s: 10, d: 0 }, { s: 100, d: 0 }, { s: 1, d: 1 }, { s: 25, d: 0 }]); // s in units of 10^-d
    const a = st.s * 10 * ri(r, 0, 9), i = ri(r, 1, 9), x = j => 60 + j * 48, v = a + i * st.s;
    let tk = '';
    for (let j = 0; j <= 10; j++) tk += `M${x(j)} 92v${j % 5 ? -12 : -20}`;
    return {
      svg: SVG(600, 140, `<line x1="30" y1="92" x2="570" y2="92" stroke="${INK}" stroke-width="2.5"/><path d="M30 92l12 -7v14zM570 92l-12 -7v14z" fill="${INK}"/>
<path d="${tk}" stroke="${INK}" stroke-width="2.5"/>${T(x(0), 122, dp(a, st.d), 18, 'font-weight="600"')}${T(x(10), 122, dp(a + 10 * st.s, st.d), 18, 'font-weight="600"')}
<path class="fcp-ar" data-x="${x(i)}" d="M${x(i)} 70l-10 -16h20z" fill="${RED}"/><line x1="${x(i)}" y1="30" x2="${x(i)}" y2="56" stroke="${RED}" stroke-width="4"/>`),
      prompt: 'What number is the arrow pointing to?', answer: dp(v, st.d),
      working: `10 equal steps from ${dp(a, st.d)} to ${dp(a + 10 * st.s, st.d)}, so each step is ${dp(st.s, st.d)}; ${i} steps → ${dp(v, st.d)}`,
      key: 'nl' + st.s + st.d + ':' + a + ':' + i, v: { a, i, s: st.s, d: st.d },
    };
  });

  add('Maths', 'P1–P2', 'placevalue', 'Place value blocks', r => {
    const h = pk(r, [0, 1, 1, 2, 2, 3, 3, 4]), t = ri(r, h ? 0 : 1, 9), o = ri(r, 0, 9), C = 10;
    let x = 14, b = '';
    for (let i = 0; i < h; i++) { b += `<g class="fcp-h"><rect x="${x}" y="20" width="${10 * C}" height="${10 * C}" fill="#ffd66b" stroke="#a87a12" stroke-width="2"/><path d="${[...Array(9)].map((_, j) => `M${x + (j + 1) * C} 20v${10 * C}M${x} ${20 + (j + 1) * C}h${10 * C}`).join('')}" stroke="#a87a12" stroke-width=".8"/></g>`; x += 10 * C + 12; }
    if (h) x += 8;
    for (let i = 0; i < t; i++) { b += `<g class="fcp-t"><rect x="${x}" y="20" width="${C}" height="${10 * C}" fill="#7fd1a8" stroke="#1f7a4d" stroke-width="2"/><path d="${[...Array(9)].map((_, j) => `M${x} ${20 + (j + 1) * C}h${C}`).join('')}" stroke="#1f7a4d" stroke-width=".8"/></g>`; x += C + 7; }
    if (t) x += 10;
    for (let i = 0; i < o; i++) b += `<rect class="fcp-o" x="${x + (i % 2) * 18}" y="${20 + Math.floor(i / 2) * 18}" width="13" height="13" fill="#8fb4ff" stroke="#2847a8" stroke-width="2"/>`;
    if (o) x += o > 1 ? 32 : 14;
    const n = 100 * h + 10 * t + o;
    return { svg: SVG(Math.max(x + 14, 200), 136, b), prompt: 'What number do the blocks show?', answer: String(n), working: `${h} hundreds + ${t} tens + ${o} ones = ${n}`, key: 'pv' + n, v: { h, t, o } };
  });

  const COINS = [{ c: 5, r: 17, gold: 1 }, { c: 10, r: 19 }, { c: 20, r: 22 }, { c: 50, r: 25 }, { c: 100, r: 25, gold: 1 }];
  const NOTES = [{ c: 200, col: '#7b4fb3' }, { c: 500, col: '#2f8f55' }, { c: 1000, col: '#c9392f' }, { c: 5000, col: '#2a64b0' }];
  const money = c => c >= 100 ? `$${Math.floor(c / 100)}.${pad2(c % 100)}` : `${c}¢`;
  add('Maths', 'P1–P3', 'money', 'Money: how much altogether? (SGD)', r => {
    const k = ri(r, 2, 6), items = [...Array(k)].map(() => r() < 0.3 ? pk(r, NOTES) : pk(r, COINS)).sort((a, b) => b.c - a.c);
    const notes = items.filter(i => i.col), coins = items.filter(i => !i.col);
    let b = '', x = 14, w = 200;
    notes.forEach(n => { b += `<g class="fcp-m" data-c="${n.c}"><rect x="${x}" y="14" width="136" height="68" rx="7" fill="${n.col}"/><rect x="${x + 6}" y="20" width="124" height="56" rx="4" fill="none" stroke="#fff" stroke-opacity=".55"/><circle cx="${x + 100}" cy="48" r="18" fill="#fff" fill-opacity=".22"/>${T(x + 40, 58, money(n.c), 26, 'font-weight="800" fill="#fff"')}</g>`; x += 148; });
    w = Math.max(w, x); x = 14;
    const cy = notes.length ? 126 : 60;
    coins.forEach(c => { b += `<g class="fcp-m" data-c="${c.c}"><circle cx="${x + c.r}" cy="${cy}" r="${c.r}" fill="${c.gold ? '#e2b84d' : '#d3d9e3'}" stroke="${c.gold ? '#9a7417' : '#7b8496'}" stroke-width="2.5"/><circle cx="${x + c.r}" cy="${cy}" r="${c.r - 5}" fill="none" stroke="${c.gold ? '#9a7417' : '#7b8496'}" stroke-opacity=".5"/>${T(x + c.r, cy + 5, c.c === 100 ? '$1' : c.c + 'c', c.r > 20 ? 15 : 13, 'font-weight="700"')}</g>`; x += 2 * c.r + 10; });
    w = Math.max(w, x);
    const tot = items.reduce((s, i) => s + i.c, 0);
    return {
      svg: SVG(w + 4, cy + 40, b), prompt: 'How much money is there altogether?',
      answer: tot >= 100 ? money(tot) : `${tot}¢ ($0.${pad2(tot)})`, working: items.map(i => money(i.c)).join(' + ') + ' = ' + money(tot),
      key: 'mo' + items.map(i => i.c).join('-'), v: { cents: items.map(i => i.c) },
    };
  });

  const GRAPHS = [
    { t: 'Favourite fruit', cats: ['Apple', 'Banana', 'Mango', 'Durian', 'Grapes'], q: c => `How many pupils chose ${c}?`, u: 'pupils' },
    { t: 'Books read', cats: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], q: c => `How many books were read on ${c}?`, u: 'books' },
    { t: 'Pets owned', cats: ['Cats', 'Dogs', 'Fish', 'Birds', 'Rabbits'], q: c => `How many pupils own ${c.toLowerCase()}?`, u: 'pupils' },
    { t: 'Cars passing', cats: ['Red', 'Blue', 'White', 'Black', 'Silver'], q: c => `How many ${c.toLowerCase()} cars passed?`, u: 'cars' },
  ];
  add('Maths', 'P3–P4', 'bargraph', 'Bar graph: read a bar', r => {
    const G = pk(r, GRAPHS), s = pk(r, [1, 2, 5, 10]), top = s * ri(r, 6, 10), hs = s % 2 ? s : s / 2; // values on a gridline, or halfway when s is even
    const vals = G.cats.map(() => hs * ri(r, 1, top / hs)), pick = ri(r, 0, G.cats.length - 1);
    const y = v => 220 - v * 180 / top, bw = 46;
    let b = '';
    for (let v = 0; v <= top; v += s) b += `<line x1="60" y1="${q(y(v))}" x2="380" y2="${q(y(v))}" stroke="${v ? '#dde2ec' : INK}" stroke-width="${v ? 1 : 2}"/>` + T(52, y(v) + 5, v, 13, 'text-anchor="end"');
    G.cats.forEach((c, i) => { const x = 74 + i * 62; b += `<rect class="fcp-bar" x="${x}" y="${q(y(vals[i]))}" width="${bw}" height="${q(220 - y(vals[i]))}" fill="${i === pick ? '#5f3dc4' : '#9fb0ea'}"/>` + T(x + bw / 2, 240, c, 13); });
    b += `<line x1="60" y1="36" x2="60" y2="220" stroke="${INK}" stroke-width="2"/>` + T(220, 22, G.t, 15, 'font-weight="700"');
    return {
      svg: SVG(400, 252, b), prompt: G.q(G.cats[pick]), answer: `${vals[pick]} ${G.u}`,
      working: `each gridline is ${s}; the ${G.cats[pick]} bar reaches ${vals[pick]}`,
      key: 'bg' + G.t + s + top + vals.join(',') + pick, v: { vals, pick, top },
    };
  });

  add('Maths', 'P4–Sec 1', 'angletype', 'Type of angle', r => {
    const kind = pk(r, ['acute', 'right', 'obtuse', 'reflex']), th = { acute: ri(r, 15, 80), right: 90, obtuse: ri(r, 100, 170), reflex: ri(r, 195, 340) }[kind];
    const rot = ri(r, 0, 23) * 15, cx = 200, cy = 150, end = a => pol(cx, cy, 130, a), [x1, y1] = end(rot), [x2, y2] = end(rot + th);
    const [a1, b1] = pol(cx, cy, 34, rot), [a2, b2] = pol(cx, cy, 34, rot + th);
    const mark = kind === 'right' ? `<polyline points="${pts([pol(cx, cy, 24, rot), pol(cx, cy, 24 * Math.SQRT2, rot + 45), pol(cx, cy, 24, rot + 90)])}" fill="none" stroke="${RED}" stroke-width="2.5"/>`
      : `<path d="M${q(a1)} ${q(b1)}A34 34 0 ${th > 180 ? 1 : 0} 1 ${q(a2)} ${q(b2)}" fill="none" stroke="${RED}" stroke-width="2.5"/>`;
    const why = { acute: 'less than 90°', right: 'exactly 90°', obtuse: 'between 90° and 180°', reflex: 'between 180° and 360°' }[kind];
    return {
      svg: SVG(400, 300, `${mark}
<g class="fcp-arms" data-a="${rot}" data-b="${rot + th}"><line x1="${cx}" y1="${cy}" x2="${q(x1)}" y2="${q(y1)}" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><line x1="${cx}" y1="${cy}" x2="${q(x2)}" y2="${q(y2)}" stroke="${INK}" stroke-width="4" stroke-linecap="round"/></g><circle cx="${cx}" cy="${cy}" r="4" fill="${INK}"/>`),
      prompt: 'What type of angle is marked?', answer: `${kind} angle`, working: `the marked angle is ${why} (this one is ${th}°)`,
      key: 'at' + th + ':' + rot, v: { th, kind },
    };
  });

  const SH2 = [
    ['triangle', '3 straight sides, 3 corners', () => [[-95, 60], [95, 60], [-20, -80]]],
    ['square', '4 equal sides, 4 right angles', () => [[-70, -70], [70, -70], [70, 70], [-70, 70]]],
    ['rectangle', 'opposite sides equal, 4 right angles', () => [[-100, -55], [100, -55], [100, 55], [-100, 55]]],
    ['rhombus', '4 equal sides, opposite angles equal', () => [[0, -95], [60, 0], [0, 95], [-60, 0]]],
    ['parallelogram', 'two pairs of parallel sides', () => [[-100, -50], [45, -50], [100, 50], [-45, 50]]],
    ['trapezium', 'exactly one pair of parallel sides', () => [[-50, -55], [55, -55], [105, 55], [-105, 55]]],
    ['kite', 'two pairs of equal sides next to each other', () => [[0, -85], [58, -25], [0, 95], [-58, -25]]],
    ['pentagon', '5 sides', () => reg(5)], ['hexagon', '6 sides', () => reg(6)], ['octagon', '8 sides', () => reg(8)],
    ['circle', 'one curved side, no corners', null], ['semicircle', 'half a circle: one curved side, one straight side', null],
  ];
  const reg = n => [...Array(n)].map((_, i) => pol(0, 0, 90, 360 * i / n));
  const FILLS = ['#ffd66b', '#9fb0ea', '#7fd1a8', '#f7a8c0', '#ffb877', '#b9a6f0'];
  add('Maths', 'P1–P2', 'shape2d', 'Name the 2D shape', r => {
    const [name, why, f] = pk(r, SH2), rot = ri(r, -4, 4) * 5, fill = pk(r, FILLS);
    const shape = name === 'circle' ? `<circle cx="0" cy="0" r="90"/>` : name === 'semicircle' ? `<path d="M-105 35A105 105 0 0 1 105 35Z"/>` : `<polygon points="${pts(f())}"/>`;
    return {
      svg: SVG(300, 240, `<g transform="translate(150 120) rotate(${rot})" fill="${fill}" stroke="${INK}" stroke-width="3" stroke-linejoin="round">${shape}</g>`),
      prompt: 'What is the name of this shape?', answer: name, working: why, key: 's2' + name, v: { name },
    };
  });

  const DASH = `stroke-dasharray="7 6"`;
  const box = (x, y, w, h, dx, dy, f) => `<polygon points="${pts([[x, y], [x + dx, y + dy], [x + w + dx, y + dy], [x + w, y]])}" fill="${f}" fill-opacity=".55"/><polygon points="${pts([[x + w, y], [x + w + dx, y + dy], [x + w + dx, y + h + dy], [x + w, y + h]])}" fill="${f}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" fill-opacity=".8"/>
<path d="M${x + dx} ${y + dy}V${y + h + dy}H${x + w + dx}M${x} ${y + h}L${x + dx} ${y + h + dy}" fill="none" ${DASH}/><path d="M${x} ${y}h${w}v${h}h${-w}zM${x} ${y}l${dx} ${dy}h${w}l${-dx} ${-dy}M${x + w + dx} ${y + dy}v${h}l${-dx} ${-dy}" fill="none"/>`;
  const SH3 = [
    ['cube', '6 square faces, 12 edges, 8 vertices', f => box(85, 85, 110, 110, 50, -45, f)],
    ['cuboid', '6 rectangular faces, 12 edges, 8 vertices', f => box(50, 100, 160, 90, 55, -50, f)],
    ['cylinder', '2 flat circular faces and one curved surface', f => `<path d="M70 55V190A80 22 0 0 0 230 190V55Z" fill="${f}" stroke="none"/><ellipse cx="150" cy="55" rx="80" ry="22" fill="${f}" fill-opacity=".55"/><path d="M70 55V190A80 22 0 0 0 230 190V55" fill="none"/><path d="M70 190A80 22 0 0 1 230 190" fill="none" ${DASH}/><ellipse cx="150" cy="55" rx="80" ry="22" fill="none"/>`],
    ['cone', '1 flat circular face, one curved surface and an apex', f => `<path d="M150 25L70 195A80 22 0 0 0 230 195Z" fill="${f}"/><path d="M70 195L150 25L230 195A80 22 0 0 1 70 195" fill="none"/><path d="M70 195A80 22 0 0 1 230 195" fill="none" ${DASH}/>`],
    ['sphere', 'one curved surface, no edges or vertices', f => `<circle cx="150" cy="120" r="95" fill="${f}"/><path d="M55 120A95 26 0 0 0 245 120" fill="none" stroke-width="2"/><path d="M55 120A95 26 0 0 1 245 120" fill="none" stroke-width="2" ${DASH}/><circle cx="118" cy="85" r="22" fill="#fff" fill-opacity=".45" stroke="none"/><circle cx="150" cy="120" r="95" fill="none"/>`],
    ['square-based pyramid', 'a square base, 4 triangular faces and 5 vertices', f => `<polygon points="150,30 60,200 190,200" fill="${f}" fill-opacity=".8"/><polygon points="150,30 190,200 240,155" fill="${f}"/><path d="M240 155H110L60 200M110 155L150 30" fill="none" ${DASH}/><path d="M60 200H190L240 155L150 30L60 200M150 30L190 200" fill="none"/>`],
    ['triangular prism', '2 triangular faces and 3 rectangular faces', f => `<polygon points="45,200 155,200 100,115" fill="${f}" fill-opacity=".8"/><polygon points="100,115 190,70 245,155 155,200" fill="${f}"/><path d="M45 200L135 155L190 70M135 155H245" fill="none" ${DASH}/><path d="M45 200H155L100 115ZM100 115L190 70L245 155L155 200" fill="none"/>`],
  ];
  add('Maths', 'P1–P2', 'shape3d', 'Name the 3D solid', r => {
    const [name, why, f] = pk(r, SH3);
    return {
      svg: SVG(300, 240, `<g stroke="${INK}" stroke-width="3" stroke-linejoin="round">${f(pk(r, FILLS))}</g>`),
      prompt: 'What is the name of this solid?', answer: name, working: why, key: 's3' + name, v: { name },
    };
  });

  add('Maths', 'Sec 1', 'coords', 'Coordinates of a point', r => {
    const x = ri(r, -5, 5), y = ri(r, -5, 5), lab = pk(r, ['A', 'B', 'P', 'Q', 'R']), U = 30, X = v => 180 + v * U, Y = v => 180 - v * U;
    let g = '', n = '';
    for (let v = -5; v <= 5; v++) { g += `M${X(v)} 30V330M30 ${Y(v)}H330`; if (v) n += T(X(v), 196, neg(v), 12) + T(172, Y(v) + 4, neg(v), 12, 'text-anchor="end"'); }
    return {
      svg: SVG(360, 360, `<path d="${g}" stroke="#dde2ec" stroke-width="1"/><path d="M180 22V338M22 180H338" stroke="${INK}" stroke-width="2"/><path d="M180 16l-6 10h12zM344 180l-10 -6v12z" fill="${INK}"/>${n}
${T(172, 196, '0', 12, 'text-anchor="end"')}${T(352, 174, 'x', 15, 'font-style="italic"')}${T(192, 20, 'y', 15, 'font-style="italic"')}
<circle class="fcp-pt" cx="${X(x)}" cy="${Y(y)}" r="6" fill="${RED}"/>${T(X(x) + 12, Y(y) - 10, lab, 17, 'font-weight="700" text-anchor="start"')}`),
      prompt: `What are the coordinates of ${lab}?`, answer: `(${neg(x)}, ${neg(y)})`,
      working: `${lab} is ${Math.abs(x)} ${x < 0 ? 'left' : 'right'} on the x-axis and ${Math.abs(y)} ${y < 0 ? 'down' : 'up'} on the y-axis`,
      key: 'xy' + x + ',' + y, v: { x, y },
    };
  });

  // ---- Science pictures ----
  const W = `stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"`;
  const wire = (a, b) => `<path d="M20 60H${a}M${b} 60H220" ${W}/>`;
  const RES = `<rect x="85" y="47" width="70" height="26" fill="#fff" ${W.replace('fill="none" ', '')}/>`;
  const arrow = (x1, y1, x2, y2) => { const a = Math.atan2(y2 - y1, x2 - x1), h = 10; return `<path d="M${x1} ${y1}L${x2} ${y2}M${q(x2 - h * Math.cos(a - .45))} ${q(y2 - h * Math.sin(a - .45))}L${x2} ${y2}L${q(x2 - h * Math.cos(a + .45))} ${q(y2 - h * Math.sin(a + .45))}" ${W.replace('stroke-width="3"', 'stroke-width="2.5"')}/>`; };
  const SYM = [
    ['cell', 'the longer line is the positive (+) terminal', wire(110, 130) + `<path d="M110 28V92" ${W}/><path d="M130 44V76" ${W.replace('3"', '7"')}/>`],
    ['battery (two cells)', 'cells joined in series', wire(80, 160) + `<path d="M80 28V92M140 28V92" ${W}/><path d="M100 44V76M160 44V76" ${W.replace('3"', '7"')}/><path d="M100 60H140" ${W} stroke-dasharray="5 5"/>`],
    ['open switch', 'a gap in the circuit: no current flows', wire(85, 155) + `<circle cx="88" cy="60" r="4" fill="${INK}"/><circle cx="152" cy="60" r="4" fill="${INK}"/><path d="M88 60L148 30" ${W}/>`],
    ['closed switch', 'the circuit is complete', wire(85, 155) + `<circle cx="88" cy="60" r="4" fill="${INK}"/><circle cx="152" cy="60" r="4" fill="${INK}"/><path d="M88 60L152 60" ${W}/>`],
    ['filament lamp', 'a bulb that lights up', wire(92, 148) + `<circle cx="120" cy="60" r="28" fill="#fff" ${W.replace('fill="none" ', '')}/><path d="M100 40L140 80M140 40L100 80" ${W}/>`],
    ['resistor', 'a fixed resistance', wire(85, 155) + RES],
    ['variable resistor (rheostat)', 'resistance can be changed', wire(85, 155) + RES + arrow(90, 100, 150, 20)],
    ['ammeter', 'measures current; connected in series', wire(92, 148) + `<circle cx="120" cy="60" r="28" fill="#fff" ${W.replace('fill="none" ', '')}/>` + T(120, 70, 'A', 28, 'font-weight="700"')],
    ['voltmeter', 'measures voltage; connected in parallel', wire(92, 148) + `<circle cx="120" cy="60" r="28" fill="#fff" ${W.replace('fill="none" ', '')}/>` + T(120, 70, 'V', 28, 'font-weight="700"')],
    ['fuse', 'melts and breaks the circuit if the current is too large', `<path d="M20 60H220" ${W}/><rect x="85" y="49" width="70" height="22" fill="none" ${W.replace('fill="none" ', '')}/>`],
    ['diode', 'lets current flow in one direction only', `<path d="M20 60H220" ${W}/><path d="M102 38V82L138 60Z" fill="#fff" ${W.replace('fill="none" ', '')}/><path d="M140 38V82" ${W}/>`],
    ['light-emitting diode (LED)', 'a diode that gives out light', `<path d="M20 60H220" ${W}/><path d="M102 38V82L138 60Z" fill="#fff" ${W.replace('fill="none" ', '')}/><path d="M140 38V82" ${W}/>` + arrow(126, 30, 146, 10) + arrow(140, 36, 160, 16)],
    ['light-dependent resistor (LDR)', 'its resistance falls as light gets brighter', wire(85, 155) + `<circle cx="120" cy="60" r="44" fill="none" ${W.replace('fill="none" ', '')}/>` + RES + arrow(54, 8, 84, 34) + arrow(72, 2, 100, 26)],
    ['thermistor', 'its resistance falls as temperature rises', wire(85, 155) + RES + `<path d="M82 96H98L146 24" ${W}/>`],
  ];
  add('Physics', 'P5–Sec 4', 'symbols', 'Name the circuit symbol', r => {
    const [name, why, body] = pk(r, SYM);
    return { svg: SVG(240, 120, body), prompt: 'Name this circuit symbol.', answer: name, working: why, key: 'sym' + name, v: { name } };
  });

  const GL = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" fill="#eef4ff"`;
  const grad = (x, y1, y2, n) => `<path d="${[...Array(n)].map((_, i) => `M${x} ${q(y1 + i * (y2 - y1) / (n - 1))}h${i % 2 ? 8 : 14}`).join('')}" stroke="${INK}" stroke-width="1.5"/>`;
  const APP = [
    ['beaker', 'holds and heats liquids; its marks give rough volumes only', `<path d="M58 34L70 44V220Q70 232 82 232H158Q170 232 170 220V40" ${GL}/>` + grad(78, 90, 200, 7)],
    ['conical flask', 'for mixing and swirling liquids, e.g. in a titration', `<path d="M104 28V92L52 214Q48 230 66 230H174Q192 230 188 214L136 92V28" ${GL}/><path d="M98 28H142" stroke="${INK}" stroke-width="3"/>`],
    ['round-bottomed flask', 'for heating liquids evenly, e.g. in distillation', `<path d="M108 24V100A68 68 0 1 0 132 100V24" ${GL}/><path d="M102 24H138" stroke="${INK}" stroke-width="3"/>`],
    ['test tube', 'for small-scale reactions and tests', `<path d="M100 26V200A20 20 0 0 0 140 200V26" ${GL}/><path d="M94 26H146" stroke="${INK}" stroke-width="3"/>`],
    ['measuring cylinder', 'measures volumes of liquid (read the bottom of the meniscus)', `<path d="M96 20V214H144V22L152 14" ${GL}/><path d="M70 214H170V232H70Z" ${GL}/>` + grad(100, 40, 200, 11)],
    ['filter funnel', 'holds filter paper to separate an insoluble solid from a liquid', `<path d="M40 40H200L130 136V236H110V136Z" ${GL}/>`],
    ['evaporating dish', 'for evaporating a solution to dryness', `<path d="M30 110H210Q196 190 120 190Q44 190 30 110Z" ${GL}/><path d="M24 110L30 104" stroke="${INK}" stroke-width="3"/>`],
    ['Bunsen burner', 'gives a flame for heating; open the air hole for a hot blue flame', `<path d="M60 226H180V240H60Z" ${GL.replace('#eef4ff', '#c9cfdd')}/><path d="M106 70H134V226H106Z" ${GL.replace('#eef4ff', '#dfe4ee')}/><path d="M100 180H140V200H100Z" ${GL.replace('#eef4ff', '#aeb6c8')}/><circle cx="120" cy="190" r="5" fill="${INK}"/><path d="M134 214H196" stroke="${INK}" stroke-width="8"/><path d="M120 14Q100 44 110 66H130Q140 44 120 14Z" fill="#7aa2ff" stroke="#3653d4" stroke-width="2"/>`],
    ['tripod stand', 'holds a gauze and container above a Bunsen burner', `<path d="M40 70H200" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M54 74L30 236M186 74L210 236M120 74V236" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`],
    ['burette', 'delivers accurate, varying volumes of liquid (titration)', `<path d="M110 8V196H130V8" ${GL}/>` + grad(112, 30, 180, 11) + `<path d="M98 196H142V212H98Z" ${GL.replace('#eef4ff', '#dfe4ee')}/><path d="M142 204H170" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M114 212L118 246H122L126 212" ${GL}/>`],
    ['pipette', 'measures out one fixed volume of liquid accurately, e.g. 25.0 cm³', `<path d="M116 6V86Q96 98 96 124Q96 150 116 162V230L120 250L124 230V162Q144 150 144 124Q144 98 124 86V6" ${GL}/><path d="M110 40H130" stroke="${RED}" stroke-width="2.5"/>`],
  ];
  add('Chemistry', 'Sec 1–4', 'apparatus', 'Name the lab apparatus', r => {
    const [name, why, body] = pk(r, APP);
    return { svg: SVG(240, 256, body), prompt: 'Name this piece of apparatus.', answer: name, working: why, key: 'app' + name, v: { name } };
  });

  const PH = ['#e41f26', '#ee4024', '#f46f22', '#f99d1c', '#fdd017', '#c9d72a', '#4cb848', '#1aa05f', '#1a94a6', '#2b6cb5', '#3a4aa0', '#55348f', '#6a2a88', '#4b1a66'];
  const phBand = p => p <= 3 ? 'strongly acidic' : p <= 6 ? 'weakly acidic' : p === 7 ? 'neutral' : p <= 10 ? 'weakly alkaline' : 'strongly alkaline';
  add('Chemistry', 'Sec 2–4', 'ph', 'Universal indicator: pH from colour', r => {
    const p = ri(r, 1, 14);
    let chart = '';
    PH.forEach((c, i) => { chart += `<rect x="${20 + i * 26}" y="196" width="26" height="30" fill="${c}"/>` + T(33 + i * 26, 244, i + 1, 12); });
    return {
      svg: SVG(404, 252, `<path class="fcp-ph" data-p="${p}" d="M178 70V150A24 24 0 0 0 226 150V70Z" fill="${PH[p - 1]}"/><path d="M178 20V150A24 24 0 0 0 226 150V20" ${GL.replace('fill="#eef4ff"', 'fill="none"')}/><path d="M170 20H234" stroke="${INK}" stroke-width="3"/>${chart}<rect x="20" y="196" width="364" height="30" fill="none" stroke="${INK}" stroke-width="1.5"/>`),
      prompt: 'Universal indicator turned this colour. What is the pH?', answer: `pH ${p}: ${phBand(p)}`,
      working: 'pH 1–3 strongly acidic, 4–6 weakly acidic, 7 neutral, 8–10 weakly alkaline, 11–14 strongly alkaline',
      key: 'ph' + p, v: { p },
    };
  });

  add('Science', 'P5–Sec 2', 'states', 'State of matter from particles', r => {
    const kind = pk(r, ['solid', 'liquid', 'gas']), col = pk(r, ['#7c9cff', '#f7a8c0', '#7fd1a8', '#ffb877']), D = 22, ps = [];
    if (kind === 'solid') { const c = ri(r, 6, 8), rw = ri(r, 4, 6); for (let j = 0; j < rw; j++) for (let i = 0; i < c; i++) ps.push([150 - c * D / 2 + D / 2 + i * D, 220 - D / 2 - j * D]); }
    else if (kind === 'liquid') { for (let j = 0; j < 3; j++) { let x = 32 + ri(r, 0, 10); while (x < 268) { if (r() > 0.12) ps.push([x + ri(r, -1, 1), 220 - D / 2 - j * 23 + ri(r, -1, 1)]); x += 24 + ri(r, 0, 4); } } }
    else { const n = ri(r, 7, 10); for (let t = 0; ps.length < n && t < 400; t++) { const p = [ri(r, 36, 264), ri(r, 40, 206)]; if (ps.every(o => Math.hypot(o[0] - p[0], o[1] - p[1]) > 55)) ps.push(p); } }
    let b = ps.map(p => `<circle class="fcp-pa" cx="${q(p[0])}" cy="${q(p[1])}" r="10.5" fill="${col}" stroke="${INK}" stroke-width="1.5"/>`).join('');
    if (kind === 'gas') ps.forEach(p => { const a = ri(r, 0, 359), [x1, y1] = pol(p[0], p[1], 14, a), [x2, y2] = pol(p[0], p[1], 30, a); b += arrow(q(x1), q(y1), q(x2), q(y2)).replace('stroke-width="2.5"', 'stroke-width="1.8"'); });
    const why = { solid: 'particles packed closely in a regular pattern; they vibrate about fixed positions', liquid: 'particles close together but randomly arranged; they slide past one another', gas: 'particles far apart and randomly arranged; they move quickly in all directions' }[kind];
    return {
      svg: SVG(300, 240, `<path d="M18 16V226H282V16" fill="#f6f9ff" stroke="${EDGE}" stroke-width="4" stroke-linejoin="round"/>${b}`),
      prompt: 'Solid, liquid or gas?', answer: kind, working: why, key: 'st' + kind + ps.map(p => p.join(',')).join(';'), v: { kind, n: ps.length },
    };
  });

  // Deck: cycle through the chosen types, skip repeats (same key), give up on a type when it runs out.
  P.deck = (ids, n, seed) => {
    const r = P.rng(seed), types = P.types.filter(t => ids.includes(t.id)), seen = new Set(), out = [], dead = new Set();
    for (let i = 0; out.length < n && dead.size < types.length; i++) {
      const t = types[i % types.length];
      if (dead.has(t)) continue;
      let c = null;
      for (let k = 0; k < 60 && !c; k++) { const m = t.make(r); if (!seen.has(m.key)) c = m; }
      if (!c) { dead.add(t); continue; }
      seen.add(c.key);
      const card = { front: c.prompt, back: c.answer, working: c.working || '', svg: c.svg, tag: t.name, type: t.id, key: c.key, v: c.v };
      PIC.add(card); out.push(card);
    }
    return mix(r, out);
  };

  const SAMPLE = [
    'evaporation | a liquid changing into a gas at its surface, at any temperature',
    'condensation | a gas cooling and changing back into a liquid',
    'photosynthesis | plants using light energy to make glucose from carbon dioxide and water',
    'conductor | a material that lets electricity or heat pass through easily',
    'numerator | the top number of a fraction: how many parts we have',
    'perimeter | the total distance around the outside of a shape',
  ].join('\n');

  TT.tools.flashcards = {
    name: 'Flashcards', subject: 'All subjects', level: 'All levels',
    blurb: 'Flip, shuffle and sort cards: type your own, make picture cards (read a clock, vernier, scale …), or (signed in) build decks from lessons, lesson plans and your question bank.',
    mount(el) {
      el.innerHTML = `
<style>
.fc-wrap{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:24px;align-items:start}
@media(max-width:820px){.fc-wrap{grid-template-columns:1fr}}
.fc-stage{perspective:1400px}
.fc-card{position:relative;height:clamp(230px,34vw,330px);cursor:pointer;transform-style:preserve-3d;transition:transform .65s cubic-bezier(.2,.75,.25,1)}
.fc-card.fc-flip{transform:rotateY(180deg)}
.fc-face{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:24px;padding:28px 30px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;overflow:auto;box-shadow:0 18px 40px rgba(22,24,31,.16),0 2px 6px rgba(22,24,31,.08)}
.fc-front{background:radial-gradient(120% 90% at 10% 0%,#eef2ff 0%,#ffffff 55%),#fff;border:1.5px solid #d5dcf5}
.fc-back{transform:rotateY(180deg);background:radial-gradient(120% 90% at 90% 100%,#e9f7f0 0%,#ffffff 60%),#fff;border:1.5px solid #c9e8d8}
.fc-face b{font-size:clamp(24px,3.4vw,38px);line-height:1.15;color:#16181f;font-family:var(--display,Georgia,serif);font-weight:500}
.fc-face p{font-size:clamp(17px,2vw,22px);line-height:1.45;color:#22252e;margin:0}
.fc-side{position:absolute;top:14px;left:18px;font:600 11px/1 var(--mono,monospace);letter-spacing:.12em;text-transform:uppercase;color:#5f3dc4}
.fc-back .fc-side{color:#0b7a4b}
.fc-tag{position:absolute;bottom:14px;left:0;right:0;font-size:12px;color:#4b5163;padding:0 16px}
.fc-hint{position:absolute;bottom:14px;right:18px;font-size:12px;color:#7a8091}
.fc-in{animation:fc-in .45s cubic-bezier(.2,.75,.25,1)}
@keyframes fc-in{from{opacity:0;transform:translateY(14px) scale(.97)}to{opacity:1;transform:none}}
.fc-bar{height:10px;border-radius:6px;background:#e7eaf2;overflow:hidden;margin:16px 0 6px}
.fc-bar i{display:block;height:100%;background:linear-gradient(90deg,#3653d4,#5f3dc4);border-radius:6px;transition:width .5s ease}
.fc-count{display:flex;justify-content:space-between;font-size:14px;color:#4b5163}
.fc-go{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}
.fc-again{border-color:#d6336c!important;color:#b8235a!important}
.fc-got{background:#0b7a4b!important;border-color:#0b7a4b!important;color:#fff!important}
.fc-done{text-align:center;padding:30px 10px}
.fc-done b{font-size:28px;display:block;margin-bottom:6px}
.fc-topics{max-height:220px;overflow:auto;border:1px solid var(--line);border-radius:12px;padding:6px 10px;margin-top:8px}
.fc-topics label{font-weight:500;margin:4px 0;display:flex}
.fc-src{display:flex;flex-wrap:wrap;gap:6px}
.fc-rows{list-style:none;padding:0;margin:8px 0;display:grid;gap:8px;max-height:360px;overflow:auto}
.fc-r{display:grid;grid-template-columns:28px 1fr 44px;grid-template-rows:auto auto;gap:6px 8px;align-items:end;padding:8px;border:1px solid var(--line);border-radius:12px;background:var(--soft)}
.fc-r label{font-size:12px;font-weight:600;color:var(--muted);margin:0}
.fc-r input{width:100%;margin-top:4px}
.fc-n{font:700 14px/44px var(--mono,monospace);color:#5f3dc4;text-align:center;grid-row:1/3;align-self:center}
.fc-r label{grid-column:2}
.fc-r button{grid-column:3;grid-row:1/3;align-self:center}
.fc-r button{min-width:44px;padding:0}
.fc-paste{margin-top:10px}
.fc-paste summary{cursor:pointer;font-weight:600;min-height:32px}
.tt-present .fc-wrap{grid-template-columns:1fr}
.tt-present .fc-card{height:clamp(260px,52vh,560px)}
.tt-present .fc-face b{font-size:clamp(30px,5vw,60px)}
.tt-present .fc-face p{font-size:clamp(20px,2.8vw,34px)}
.tt-mini .fc-card{height:220px}.tt-mini .fc-face b{font-size:30px}.tt-mini .fc-face p{font-size:19px}.tt-mini .fc-bar{margin-top:10px}
.fc-card.fc-tall{height:clamp(380px,50vw,540px)}
.tt-present .fc-card.fc-tall{height:clamp(400px,74vh,880px)}
.tt-mini .fc-card.fc-tall{height:310px}
.fc-face.fc-pf{justify-content:flex-start;padding:34px 14px 34px;gap:8px;overflow:hidden}
.fc-pic{flex:1 1 auto;min-height:0;width:100%;display:flex;align-items:center;justify-content:center}
.fc-pic svg{width:100%;height:100%;display:block}
.fc-face p.fc-ask{font-weight:700;font-size:clamp(18px,2.2vw,26px);color:#16181f}
.tt-present .fc-face p.fc-ask{font-size:clamp(22px,3vw,38px)}
.tt-mini .fc-face p.fc-ask{font-size:18px}.tt-mini .fc-face.fc-pf{padding:30px 8px 28px}
.fc-face p.fc-work{font-size:clamp(15px,1.7vw,20px);color:#4b5163;margin-top:14px;max-width:34em}
.tt-present .fc-face p.fc-work{font-size:clamp(18px,2.2vw,28px)}
.fc-pics{border:1px solid var(--line);border-radius:12px;padding:4px 10px 8px;margin:8px 0}
.fc-pics legend{font-weight:700;padding:0 6px}
.fc-pics label{display:flex;min-height:44px;margin:0;font-weight:500}
.fc-lv{color:var(--muted,#5a6070);font-size:13px;margin-left:auto;padding-left:8px;white-space:nowrap}
.fc-plist{max-height:420px;overflow:auto}
@media (prefers-reduced-motion: reduce){.fc-card{transition:none}.fc-in{animation:none}.fc-bar i{transition:none}}
</style>
<div class="fc-wrap">
  <div>
    <div class="fc-stage"><div class="fc-card" id="fc-card" tabindex="0" role="button" aria-label="Flashcard. Press space to flip."></div></div>
    <div class="fc-bar"><i id="fc-bar"></i></div>
    <div class="fc-count"><span id="fc-left"></span><span id="fc-known"></span></div>
    <div class="fc-go" id="fc-go">
      <button type="button" class="fc-again" id="fc-again">Again</button>
      <button type="button" class="fc-got" id="fc-got">Got it</button>
    </div>
    <div class="row"><button type="button" id="fc-flip">Flip</button><button type="button" id="fc-shuffle">Shuffle</button><button type="button" id="fc-restart">Start again</button>
    <label class="chk"><input type="checkbox" id="fc-backfirst"> Show the back first</label></div>
    <p class="note">Space flips the card. Right arrow: got it. Left arrow: again.</p>
  </div>
  <div class="panel tt-teacher">
    <h3 style="margin-top:0">Make a deck</h3>
    <div class="fc-src" id="fc-src" role="group" aria-label="Where the cards come from"></div>
    <div id="fc-form"></div>
    <p class="note" id="fc-msg" role="status"></p>
  </div>
</div>`;
      const $ = id => el.querySelector('#' + id);
      let cards = TT.flashParse(SAMPLE), state = TT.flashStart(cards), flipped = false, src = 'own', rows = TT.flashParse(SAMPLE).map(c => ({ front: c.front, back: c.back }));

      const draw = (animate) => {
        const n = state.queue[0], card = $('fc-card');
        const back = $('fc-backfirst').checked;
        $('fc-bar').style.width = (state.total ? 100 * state.known.length / state.total : 0) + '%';
        $('fc-left').textContent = `${state.queue.length} left`;
        $('fc-known').textContent = `${state.known.length} of ${state.total} known` + (state.again ? ` · ${state.again} to go again` : '');
        $('fc-go').hidden = n === undefined;
        card.classList.remove('fc-flip');
        if (n === undefined) {
          card.innerHTML = `<div class="fc-face fc-front fc-done"><div><b>${state.total ? 'Deck done' : 'No cards yet'}</b><p>${state.total ? `All ${state.total} cards known. Press Start again or Shuffle.` : 'Make a deck on the right.'}</p></div></div>`;
          return;
        }
        const c = cards[n], pic = TT.flashPics.isPic(c);
        card.classList.toggle('fc-tall', pic);
        const tag = c.tag ? `<span class="fc-tag">${TT.esc(c.tag)}</span>` : '';
        // Question side: picture cards show their generated svg (never svg from elsewhere) above the prompt.
        const ask = pic ? `<div class="fc-pic">${c.svg}</div><p class="fc-ask">${TT.esc(c.front)}</p>` : `<b>${TT.esc(c.front)}</b>`;
        const ans = pic ? `<b>${TT.esc(c.back)}</b>${c.working ? `<p class="fc-work">${TT.esc(c.working)}</p>` : ''}` : `<p>${TT.esc(c.back)}</p>`;
        const [qs, as] = pic ? ['Question', 'Answer'] : ['Term', 'Meaning'];
        const face = (side, isAsk) => `<div class="fc-face fc-${side}${isAsk && pic ? ' fc-pf' : ''}"><span class="fc-side">${isAsk ? qs : as}</span>${isAsk ? ask : ans}${pic && isAsk ? '' : tag}${side === 'front' ? '<span class="fc-hint">tap to flip</span>' : ''}</div>`;
        card.innerHTML = face('front', !back) + face('back', back);
        flipped = false;
        if (animate) { card.classList.remove('fc-in'); void card.offsetWidth; card.classList.add('fc-in'); }
      };
      const flip = () => { if (state.queue.length) { flipped = !flipped; $('fc-card').classList.toggle('fc-flip', flipped); } };
      const answer = r => { if (!state.queue.length) return; state = TT.flashAnswer(state, r); draw(true); };
      const load = (list, msg) => {
        cards = list; state = TT.flashStart(cards); draw(true);
        $('fc-msg').textContent = msg || `${cards.length} card${cards.length === 1 ? '' : 's'} ready.`;
      };

      $('fc-card').onclick = flip;
      $('fc-flip').onclick = flip;
      $('fc-again').onclick = () => answer('again');
      $('fc-got').onclick = () => answer('got');
      $('fc-shuffle').onclick = () => load(TT.flashShuffle(cards), 'Shuffled.');
      $('fc-restart').onclick = () => load(cards, 'Starting the deck again.');
      $('fc-backfirst').onchange = () => draw(false);
      el.addEventListener('keydown', e => {
        if (e.target.closest('input,textarea,select')) return;
        if (e.key === ' ') { e.preventDefault(); flip(); }
        else if (e.key === 'ArrowRight') answer('got');
        else if (e.key === 'ArrowLeft') answer('again');
      });

      // Sources: anyone can type cards; signed-in tutors and the owner also get their lessons, plans and question bank.
      const cs = () => TT.cardSource;
      const SRC = [['own', 'Type my own'], ['pics', 'Picture cards'], ['course', 'Pre-made lessons'], ['plan', 'My lesson plans'], ['bank', 'My question bank']];
      const free = k => k === 'own' || k === 'pics';
      const picSel = new Set(['clock-5', 'vernier', 'cylinder']);
      let picN = 10;
      const fail = e => { $('fc-msg').textContent = 'Could not load: ' + (e && e.message ? e.message.replace(/^.*Uncaught Error:\s*/, '').split('\n')[0] : 'try again'); };

      const form = async () => {
        const live = !!cs();
        if (!live && !free(src)) src = 'own';
        $('fc-src').innerHTML = SRC.filter(([k]) => free(k) || live)
          .map(([k, label]) => `<button type="button" data-src="${k}" aria-pressed="${k === src}">${label}</button>`).join('')
          + (live ? '' : '');
        const f = $('fc-form');
        if (src === 'own') {
          f.innerHTML = `<p class="note">Fill in each card: the front is the question or word, the back is the answer. Press Enter for the next box.</p>
            <ol class="fc-rows" id="fc-rows"></ol>
            <div class="row"><button type="button" id="fc-add">+ Add card</button><button type="button" id="fc-clear">Clear all</button><button type="button" class="pri" id="fc-use">Use these cards</button></div>
            <details class="fc-paste"><summary>Paste a list instead</summary>
              <label for="fc-text">One card per line: front | back</label>
              <textarea id="fc-text" rows="5" placeholder="evaporation | liquid turning into gas"></textarea>
              <div class="row"><button type="button" id="fc-import">Add these cards</button></div></details>
            <p class="note">Presenting to the class? Use Classroom mode, Mini player or Pop out: this panel is hidden there so students only see the card.</p>
            ${live ? '' : '<p class="note">Tutors: sign in to make decks from the lessons, your lesson plans and your question bank.</p>'}`;
          const drawRows = () => {
            $('fc-rows').innerHTML = rows.map((r, i) => `<li class="fc-r"><span class="fc-n">${i + 1}</span>
              <label>Front (question)<input data-i="${i}" data-k="front" value="${TT.esc(r.front)}" placeholder="e.g. evaporation" aria-label="Card ${i + 1} front"></label>
              <label>Back (answer)<input data-i="${i}" data-k="back" value="${TT.esc(r.back)}" placeholder="e.g. liquid turning into gas" aria-label="Card ${i + 1} back"></label>
              <button type="button" data-del="${i}" aria-label="Delete card ${i + 1}">✕</button></li>`).join('');
          };
          const focus = (i, k) => el.querySelector(`#fc-rows input[data-i="${i}"][data-k="${k}"]`)?.focus();
          const addRow = () => { rows.push({ front: '', back: '' }); drawRows(); focus(rows.length - 1, 'front'); };
          drawRows();
          $('fc-rows').oninput = e => { const d = e.target.dataset; if (d.k) rows[+d.i][d.k] = e.target.value; };
          $('fc-rows').onclick = e => { const d = e.target.closest('[data-del]')?.dataset.del; if (d != null) { rows.splice(+d, 1); if (!rows.length) rows.push({ front: '', back: '' }); drawRows(); } };
          $('fc-rows').onkeydown = e => {
            if (e.key !== 'Enter') return;
            e.preventDefault();
            const d = e.target.dataset, i = +d.i;
            if (d.k === 'front') focus(i, 'back'); else if (i === rows.length - 1) addRow(); else focus(i + 1, 'front');
          };
          $('fc-add').onclick = addRow;
          $('fc-clear').onclick = () => { rows = [{ front: '', back: '' }]; drawRows(); focus(0, 'front'); };
          $('fc-import').onclick = () => {
            const list = TT.flashParse($('fc-text').value);
            if (!list.length) { $('fc-msg').textContent = 'Nothing to add: write each line as front | back.'; return; }
            rows = rows.filter(r => r.front.trim() || r.back.trim()).concat(list.map(c => ({ front: c.front, back: c.back })));
            $('fc-text').value = ''; drawRows(); $('fc-msg').textContent = `Added ${list.length} card${list.length === 1 ? '' : 's'}.`;
          };
          $('fc-use').onclick = () => {
            const list = rows.map(r => ({ front: r.front.trim(), back: r.back.trim(), tag: '' })).filter(c => c.front && c.back);
            const half = rows.filter(r => !r.front.trim() !== !r.back.trim()).length;
            load(list, list.length ? `${list.length} card${list.length === 1 ? '' : 's'} ready.` + (half ? ` ${half} card${half > 1 ? 's' : ''} missing a front or back were left out.` : '') : 'No cards yet: fill in a front and a back.');
          };
          return;
        }
        if (src === 'pics') {
          const types = TT.flashPics.types, subs = [...new Set(types.map(t => t.subject))];
          f.innerHTML = `<p class="note">Each card shows a freshly drawn picture to read: a clock, a scale, a shape. Flip for the answer and working. Tick the card types and choose how many.</p>
            <div class="fc-plist">${subs.map(s => `<fieldset class="fc-pics"><legend>${s}</legend>${types.filter(t => t.subject === s).map(t => `<label class="chk"><input type="checkbox" value="${t.id}"${picSel.has(t.id) ? ' checked' : ''}> ${TT.esc(t.name)}<span class="fc-lv">${TT.esc(t.level)}</span></label>`).join('')}</fieldset>`).join('')}</div>
            <div class="row"><label for="fc-pn">How many cards</label><input id="fc-pn" type="number" min="1" max="40" value="${picN}" inputmode="numeric" style="width:92px"></div>
            <div class="row"><button type="button" class="pri" id="fc-pmake">Make deck</button></div>
            <p class="note">Make deck again for a fresh set of pictures.</p>`;
          f.querySelector('.fc-plist').onchange = e => { const i = e.target; if (i.type === 'checkbox') i.checked ? picSel.add(i.value) : picSel.delete(i.value); };
          $('fc-pn').onchange = () => { picN = Math.max(1, Math.min(40, Math.round(+$('fc-pn').value) || 10)); $('fc-pn').value = picN; };
          $('fc-pmake').onclick = () => {
            $('fc-pn').onchange();
            const ids = [...picSel];
            if (!ids.length) { $('fc-msg').textContent = 'Tick at least one card type.'; return; }
            const list = TT.flashPics.deck(ids, picN, Math.floor(Math.random() * 2 ** 32));
            load(list, `${list.length} picture card${list.length === 1 ? '' : 's'} ready.` + (list.length < picN ? ` Only ${list.length} different cards exist for ${ids.length > 1 ? 'those types' : 'that type'}.` : ''));
          };
          return;
        }
        f.innerHTML = '<p class="note">Loading…</p>';
        let s;
        try { s = await cs().sources(); } catch (e) { f.innerHTML = ''; fail(e); return; }
        if (!el.isConnected) return;
        if (src === 'course') {
          if (!s.courses.length) { f.innerHTML = '<p class="note">No lessons have been shared with you yet.</p>'; return; }
          f.innerHTML = `<label for="fc-course">Course</label><select id="fc-course">${s.courses.map(c => `<option value="${TT.esc(c.key)}">${TT.esc(c.label)}</option>`).join('')}</select>
            <div class="row seg" role="group" aria-label="Card type"><button type="button" id="fc-k-words" aria-pressed="true">Key words</button><button type="button" id="fc-k-qs" aria-pressed="false">Questions</button></div>
            <div class="row between"><b>Topics</b><span><button type="button" id="fc-all">All</button> <button type="button" id="fc-none">None</button></span></div>
            <div class="fc-topics" id="fc-topics"><p class="note">Loading topics…</p></div>
            <div class="row"><button type="button" class="pri" id="fc-make">Make deck</button></div>`;
          let kind = 'words';
          const setKind = k => { kind = k; $('fc-k-words').setAttribute('aria-pressed', k === 'words'); $('fc-k-qs').setAttribute('aria-pressed', k === 'questions'); };
          $('fc-k-words').onclick = () => setKind('words');
          $('fc-k-qs').onclick = () => setKind('questions');
          const topics = async () => {
            $('fc-topics').innerHTML = '<p class="note">Loading topics…</p>';
            try {
              const list = await cs().topics($('fc-course').value);
              if (!el.isConnected) return;
              $('fc-topics').innerHTML = list.map(t => `<label class="chk"><input type="checkbox" value="${TT.esc(t.id)}" checked> ${TT.esc(t.title)}</label>`).join('');
            } catch (e) { fail(e); }
          };
          const tick = on => el.querySelectorAll('#fc-topics input').forEach(i => { i.checked = on; });
          $('fc-all').onclick = () => tick(true);
          $('fc-none').onclick = () => tick(false);
          $('fc-course').onchange = topics;
          topics();
          $('fc-make').onclick = async () => {
            const ids = [...el.querySelectorAll('#fc-topics input:checked')].map(i => i.value);
            if (!ids.length) { $('fc-msg').textContent = 'Tick at least one topic.'; return; }
            $('fc-msg').textContent = 'Making the deck…';
            try {
              const list = await cs().deck({ source: 'course', courseKey: $('fc-course').value, topicIds: ids, kind });
              load(list, list.length ? `${list.length} cards from ${ids.length} topic${ids.length > 1 ? 's' : ''}.` : (kind === 'words' ? 'Those topics have no key words. Try Questions.' : 'Those topics have no questions.'));
            } catch (e) { fail(e); }
          };
        } else if (src === 'plan') {
          if (!s.plans.length) { f.innerHTML = '<p class="note">No lesson plans yet. Write one in the Lesson plans tab and add key words.</p>'; return; }
          f.innerHTML = `<label for="fc-plan">Lesson plan</label><select id="fc-plan">${s.plans.map(p => `<option value="${TT.esc(p.id)}">${TT.esc(p.title)} (${p.words} key word${p.words === 1 ? '' : 's'})</option>`).join('')}</select>
            <p class="note">Cards come from the plan's key words. Add them in the Lesson plans tab as term: meaning.</p>
            <div class="row"><button type="button" class="pri" id="fc-make">Make deck</button></div>`;
          $('fc-make').onclick = async () => {
            try {
              const list = await cs().deck({ source: 'plan', planId: $('fc-plan').value });
              load(list, list.length ? `${list.length} cards from the plan.` : 'This plan has no key words yet.');
            } catch (e) { fail(e); }
          };
        } else {
          f.innerHTML = `<p>${s.bankCount} question${s.bankCount === 1 ? '' : 's'} in your bank. Each card shows the question; flip for the answer.</p>
            <div class="row"><button type="button" class="pri" id="fc-make">Make deck</button></div>`;
          $('fc-make').onclick = async () => {
            try {
              const list = await cs().deck({ source: 'bank' });
              load(list, list.length ? `${list.length} cards from your question bank.` : 'Your question bank is empty.');
            } catch (e) { fail(e); }
          };
        }
      };
      $('fc-src').onclick = e => { const b = e.target.closest('[data-src]'); if (b) { src = b.dataset.src; $('fc-msg').textContent = ''; form(); } };
      const onSource = () => { if (!el.isConnected) { removeEventListener('tt-cardsource', onSource); return; } form(); };
      addEventListener('tt-cardsource', onSource);
      form();
      draw(false);
    }
  };
})(globalThis.TT = globalThis.TT || {});
