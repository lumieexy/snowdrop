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

  // ---- More maths pictures ----
  const PAL = ['#7c9cff', '#ffb877', '#7fd1a8', '#f7a8c0', '#ffd66b', '#b9a6f0'];
  // Square grid −n..n with labelled axes; U px a unit, origin at (C, C).
  const axes = (n, U, C, xl = 'x', yl = 'y') => {
    let g = '', t = '';
    for (let v = -n; v <= n; v++) { g += `M${C + v * U} ${C - n * U}V${C + n * U}M${C - n * U} ${C - v * U}H${C + n * U}`; if (v) t += T(C + v * U, C + 16, neg(v), 12) + T(C - 6, C - v * U + 4, neg(v), 12, 'text-anchor="end"'); }
    const e = n * U + 10;
    return `<path d="${g}" stroke="#dde2ec" stroke-width="1"/><path d="M${C} ${C + e}V${C - e}M${C - e} ${C}H${C + e}" stroke="${INK}" stroke-width="2"/><path d="M${C} ${C - e - 6}l-6 10h12zM${C + e + 6} ${C}l-10 -6v12z" fill="${INK}"/>${t}
${T(C - 6, C + 16, '0', 12, 'text-anchor="end"')}${T(C + e - 2, C - 12, xl, 15, 'font-style="italic"')}${T(C + 12, C - e + 2, yl, 15, 'font-style="italic" text-anchor="start"')}`;
  };
  const sgn = (n, d) => { const g = gcd(Math.abs(n), Math.abs(d)); n /= g; d /= g; if (d < 0) { n = -n; d = -d; } return d === 1 ? neg(n) : `${n < 0 ? '−' : ''}${Math.abs(n)}/${d}`; }; // n/d in lowest terms

  add('Maths', 'P3–P5', 'gridarea', 'Area and perimeter on a grid', r => {
    const w = ri(r, 3, 8), h = ri(r, 2, 6), kind = pk(r, ['rect', 'L', 'U']), ask = pk(r, ['area', 'perimeter']);
    let cut = [0, 0, 0, 0]; // x, y, width, height of the piece cut away
    if (kind === 'L') { const cw = ri(r, 1, w - 1), ch = ri(r, 1, h - 1); cut = [r() < 0.5 ? 0 : w - cw, r() < 0.5 ? 0 : h - ch, cw, ch]; }
    if (kind === 'U') { const cw = ri(r, 1, w - 2), ch = ri(r, 1, h - 1); cut = [ri(r, 1, w - 1 - cw), r() < 0.5 ? 0 : h - ch, cw, ch]; }
    const ox = ri(r, 0, 10 - w), oy = ri(r, 0, 7 - h), S = 32, X = i => 20 + (ox + i) * S, Y = j => 20 + (oy + j) * S;
    const on = (i, j) => i >= 0 && i < w && j >= 0 && j < h && !(i >= cut[0] && i < cut[0] + cut[2] && j >= cut[1] && j < cut[1] + cut[3]);
    let b = '', e = '', A = 0, P = 0, g = '';
    for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) if (on(i, j)) {
      A++; b += `<rect class="fcp-c" x="${X(i)}" y="${Y(j)}" width="${S}" height="${S}" fill="#c3cfff"/>`;
      if (!on(i, j - 1)) { e += `M${X(i)} ${Y(j)}h${S}`; P++; }
      if (!on(i, j + 1)) { e += `M${X(i)} ${Y(j + 1)}h${S}`; P++; }
      if (!on(i - 1, j)) { e += `M${X(i)} ${Y(j)}v${S}`; P++; }
      if (!on(i + 1, j)) { e += `M${X(i + 1)} ${Y(j)}v${S}`; P++; }
    }
    for (let i = 0; i <= 10; i++) g += `M${20 + i * S} 20V${20 + 7 * S}`;
    for (let j = 0; j <= 7; j++) g += `M20 ${20 + j * S}H${20 + 10 * S}`;
    const minus = kind === 'rect' ? '' : ` − ${cut[2]} × ${cut[3]}`;
    return {
      svg: SVG(360, 264, `${b}<path d="${g}" stroke="#c4cad8" stroke-width="1"/><path d="${e}" stroke="${INK}" stroke-width="3.5" stroke-linecap="square"/>`),
      prompt: `Each square is 1 cm by 1 cm. What is the ${ask} of the shape?`,
      answer: ask === 'area' ? `${A} cm²` : `${P} cm`,
      working: ask === 'area' ? `count the squares: ${w} × ${h}${minus} = ${A} squares` : `count the square sides all round the edge: 2 × (${w} + ${h})${kind === 'U' ? ` + 2 × ${cut[3]}` : ''} = ${P} cm`,
      key: 'ga' + [w, h, kind, ask, ox, oy, ...cut].join(','), v: { A, P },
    };
  });

  add('Maths', 'P2–P3', 'pictogram', 'Pictogram: read a row', r => {
    const G = pk(r, GRAPHS), k = pk(r, [2, 4, 5, 10]), cats = mix(r, G.cats).slice(0, 4), pick = ri(r, 0, 3);
    const u = cats.map(() => k % 2 ? 2 * ri(r, 1, 7) : ri(r, 1, 14)); // in half-symbols
    const icon = (x, y, half, a) => half ? `<path ${a} d="M${x} ${y - 13}A13 13 0 0 0 ${x} ${y + 13}Z" fill="#ffb877" stroke="#a8561a" stroke-width="2"/>` : `<circle ${a} cx="${x}" cy="${y}" r="13" fill="#ffb877" stroke="#a8561a" stroke-width="2"/>`;
    let b = T(180, 24, G.t, 15, 'font-weight="700"') + `<path d="M100 38V236" stroke="${EDGE}"/>`;
    cats.forEach((c, i) => {
      const y = 60 + i * 44;
      b += T(18, y + 5, c, 14, 'text-anchor="start"') + `<path d="M12 ${y + 22}H348" stroke="#e3e7ef"/>`;
      for (let j = 0; 2 * j < u[i]; j++) { const half = u[i] - 2 * j === 1; b += icon(124 + j * 32, y, half, `class="fcp-${half ? 'hf' : 'ic'}" data-r="${i}"`); }
    });
    b += `<g class="fcp-k" data-k="${k}">${icon(132, 256, false, '')}</g>` + T(154, 261, `stands for ${k} ${G.u}`, 14, 'text-anchor="start"');
    const n = u[pick], sym = `${Math.floor(n / 2) || ''}${n % 2 ? '½' : ''}`;
    return {
      svg: SVG(360, 280, b), prompt: G.q(cats[pick]), answer: `${n * k / 2} ${G.u}`,
      working: `${sym} symbol${n === 2 ? '' : 's'} × ${k} = ${n * k / 2}`,
      key: 'pg' + G.t + k + cats.join() + u.join() + pick, v: { pick },
    };
  });

  const PIES = [
    { t: 'Favourite fruit', cats: ['Apple', 'Banana', 'Mango', 'Durian', 'Grapes'], q: c => `pupils chose ${c.toLowerCase()}` },
    { t: 'How pupils get to school', cats: ['Bus', 'MRT', 'Car', 'Walk', 'Bicycle'], q: c => 'pupils ' + { Bus: 'take the bus', MRT: 'take the MRT', Car: 'come by car', Walk: 'walk', Bicycle: 'cycle' }[c] },
    { t: 'Favourite sport', cats: ['Football', 'Badminton', 'Swimming', 'Basketball', 'Running'], q: c => `pupils chose ${c.toLowerCase()}` },
  ];
  add('Maths', 'P6', 'piechart', 'Pie chart: read a sector', r => {
    const G = pk(r, PIES), n = ri(r, 3, 5), cats = mix(r, G.cats).slice(0, n), u = cats.map(() => 2);
    for (let left = 20 - 2 * n; left > 0; left--) u[ri(r, 0, n - 1)]++;
    const pct = u.map(x => x * 5), pick = ri(r, 0, n - 1), mode = pk(r, ['pct', 'num']), tot = pk(r, [40, 60, 80, 120, 200, 400]), cx = 130, cy = 146, R0 = 108;
    let a = 0, b = T(200, 24, G.t, 15, 'font-weight="700"');
    cats.forEach((c, i) => {
      const [x1, y1] = pol(cx, cy, R0, a), [x2, y2] = pol(cx, cy, R0, a + pct[i] * 3.6), y = 84 + i * 32;
      b += `<path class="fcp-sec" data-i="${i}" d="M${cx} ${cy}L${q(x1)} ${q(y1)}A${R0} ${R0} 0 ${pct[i] > 50 ? 1 : 0} 1 ${q(x2)} ${q(y2)}Z" fill="${PAL[i]}" stroke="#fff" stroke-width="2.5"/>`;
      b += `<rect x="258" y="${y - 13}" width="18" height="18" rx="3" fill="${PAL[i]}"/>` + T(284, y + 1, c + (mode === 'pct' && i === pick ? '  ?' : `  ${pct[i]}%`), 15, `text-anchor="start"${i === pick ? ' font-weight="700"' : ''}`);
      a += pct[i] * 3.6;
    });
    const p = pct[pick], others = pct.filter((_, i) => i !== pick);
    return {
      svg: SVG(400, 262, b),
      prompt: mode === 'pct' ? `What percentage of the ${G.q(cats[pick])}?` : `${tot} pupils were asked. How many ${G.q(cats[pick])}?`,
      answer: mode === 'pct' ? `${p}%` : `${p * tot / 100} pupils`,
      working: mode === 'pct' ? `100% − (${others.join('% + ')}%) = ${p}%` : `${p}% of ${tot} = ${p}/100 × ${tot} = ${p * tot / 100}`,
      key: 'pie' + G.t + cats.join() + pct.join() + pick + mode + (mode === 'num' ? tot : ''), v: { pick },
    };
  });

  const LINES = [
    { t: 'Temperature of a classroom', xl: ['8am', '9am', '10am', '11am', '12pm', '1pm', '2pm', '3pm', '4pm'], u: '°C', what: 'the temperature', s: 1 },
    { t: 'Height of a plant', xl: ['Wk 0', 'Wk 1', 'Wk 2', 'Wk 3', 'Wk 4', 'Wk 5', 'Wk 6', 'Wk 7', 'Wk 8'], u: 'cm', what: 'the height of the plant', s: 2, grow: 1 },
  ];
  add('Maths', 'P5–Sec 1', 'linegraph', 'Line graph: read a value', r => {
    const G = pk(r, LINES), lo = G.grow ? 0 : pk(r, [20, 22, 24]), vs = [G.grow ? ri(r, 1, 2) : ri(r, 2, 6)];
    for (let i = 1; i < 9; i++) vs.push(Math.max(0, Math.min(10, vs[i - 1] + (G.grow ? pk(r, [0, 1, 1, 2]) : ri(r, -2, 2)))));
    let i = ri(r, 0, 8), j = ri(r, 0, 8);
    if (i > j) [i, j] = [j, i];
    const change = vs[i] !== vs[j] && r() < 0.4, X = k => 64 + k * 38, Y = v => 220 - v * 18, V = v => lo + v * G.s;
    let b = T(210, 22, G.t, 15, 'font-weight="700"') + T(14, 24, G.u, 13, `fill="${MUT}" text-anchor="start"`);
    for (let v = 0; v <= 10; v++) b += `<path d="M52 ${Y(v)}H380" stroke="${v ? '#dde2ec' : INK}" stroke-width="${v ? 1 : 2}"/>` + T(46, Y(v) + 4, V(v), 12, 'text-anchor="end"');
    G.xl.forEach((l, k) => { b += `<path d="M${X(k)} 220v6" stroke="${INK}"/>` + T(X(k), 242, l, 11); });
    b += `<path d="M52 40V220" stroke="${INK}" stroke-width="2"/><polyline class="fcp-ln" data-lo="${lo}" data-s="${G.s}" points="${vs.map((v, k) => X(k) + ',' + Y(v)).join(' ')}" fill="none" stroke="${BLUE}" stroke-width="3" stroke-linejoin="round"/>`;
    b += vs.map((v, k) => `<circle cx="${X(k)}" cy="${Y(v)}" r="4.5" fill="${BLUE}"/>`).join('');
    const d = V(vs[j]) - V(vs[i]), word = G.grow ? 'grew by' : d > 0 ? 'rose by' : 'fell by';
    return {
      svg: SVG(400, 256, b),
      prompt: change ? `By how much did ${G.what} change from ${G.xl[i]} to ${G.xl[j]}?` : `What was ${G.what} at ${G.xl[j]}?`,
      answer: change ? `${word} ${Math.abs(d)} ${G.u}` : `${V(vs[j])} ${G.u}`,
      working: `each gridline is ${G.s} ${G.u}; ` + (change ? `${V(vs[j])} − ${V(vs[i])} = ${neg(d)} ${G.u}` : `the point above ${G.xl[j]} is level with ${V(vs[j])}`),
      key: 'lg' + G.t + lo + vs.join() + (change ? i + ':' : '') + j, v: { i, j },
    };
  });

  const SYMS = [
    ['square', 4, 'two diagonals and two lines through the midpoints of opposite sides', () => [[-70, -70], [70, -70], [70, 70], [-70, 70]]],
    ['rectangle', 2, 'the lines through the midpoints of opposite sides (not the diagonals)', () => [[-100, -55], [100, -55], [100, 55], [-100, 55]]],
    ['rhombus', 2, 'the two diagonals', () => [[0, -95], [60, 0], [0, 95], [-60, 0]]],
    ['kite', 1, 'the long diagonal', () => [[0, -85], [58, -25], [0, 95], [-58, -25]]],
    ['parallelogram', 0, 'no fold makes the two halves match', () => [[-100, -50], [45, -50], [100, 50], [-45, 50]]],
    ['isosceles trapezium', 1, 'the line through the midpoints of the parallel sides', () => [[-50, -55], [50, -55], [105, 55], [-105, 55]]],
    ['equilateral triangle', 3, 'one from each corner to the middle of the opposite side', () => reg(3).map(p => [p[0], p[1] + 20])],
    ['isosceles triangle', 1, 'the line from the top corner to the middle of the base', () => [[-60, 75], [60, 75], [0, -90]]],
    ['scalene triangle', 0, 'all three sides are different', () => [[-95, 60], [95, 60], [-20, -80]]],
    ['regular pentagon', 5, 'a regular polygon has as many lines as sides', () => reg(5)],
    ['regular hexagon', 6, 'a regular polygon has as many lines as sides', () => reg(6)],
    ['regular octagon', 8, 'a regular polygon has as many lines as sides', () => reg(8)],
    ['cross', 4, 'one vertical, one horizontal and two diagonal', () => [[-25, -90], [25, -90], [25, -25], [90, -25], [90, 25], [25, 25], [25, 90], [-25, 90], [-25, 25], [-90, 25], [-90, -25], [-25, -25]]],
    ['arrow', 1, 'the line down the middle of the arrow', () => [[0, -95], [75, -15], [30, -15], [30, 90], [-30, 90], [-30, -15], [-75, -15]]],
    ['letter H', 2, 'one vertical and one horizontal', () => [[-75, -80], [-35, -80], [-35, -20], [35, -20], [35, -80], [75, -80], [75, 80], [35, 80], [35, 20], [-35, 20], [-35, 80], [-75, 80]]],
  ];
  add('Maths', 'P4', 'symmetry', 'Lines of symmetry', r => {
    const [name, n, why, f] = pk(r, SYMS), rot = pk(r, [0, 0, 0, 15, 30, 45, 90]);
    return {
      svg: SVG(300, 240, `<g transform="translate(150 120) rotate(${rot})"><polygon class="fcp-poly" points="${pts(f())}" fill="${pk(r, FILLS)}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></g>`),
      prompt: 'How many lines of symmetry does this shape have?', answer: `${n} line${n === 1 ? '' : 's'} of symmetry`,
      working: `${name}: ${why}`, key: 'ls' + name + rot, v: { n },
    };
  });

  const NETS = [
    ['cube', '6 equal squares', () => [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]].map(([c, w]) => `<rect x="${50 + c * 50}" y="${45 + w * 50}" width="50" height="50"/>`).join('')],
    ['cuboid', '6 rectangles in 3 matching pairs', () => `<rect x="70" y="61" width="80" height="34"/><rect x="36" y="95" width="34" height="50"/><rect x="70" y="95" width="80" height="50"/><rect x="150" y="95" width="34" height="50"/><rect x="184" y="95" width="80" height="50"/><rect x="70" y="145" width="80" height="34"/>`],
    ['triangular prism', '2 triangles and 3 rectangles', () => `<rect x="60" y="70" width="60" height="100"/><rect x="120" y="70" width="60" height="100"/><rect x="180" y="70" width="60" height="100"/><polygon points="120,70 180,70 150,18"/><polygon points="120,170 180,170 150,222"/>`],
    ['square-based pyramid', '1 square and 4 triangles', () => `<rect x="110" y="80" width="80" height="80"/><polygon points="110,80 190,80 150,14"/><polygon points="110,160 190,160 150,226"/><polygon points="110,80 110,160 44,120"/><polygon points="190,80 190,160 256,120"/>`],
    ['tetrahedron (triangular pyramid)', '4 equal triangles', () => `<polygon points="40,215 150,24.47 260,215"/><polygon points="95,119.74 205,119.74 150,215"/>`],
    ['cylinder', '1 rectangle and 2 circles', () => `<rect x="68.32" y="76" width="163.36" height="88"/><circle cx="150" cy="50" r="26"/><circle cx="150" cy="190" r="26"/>`],
    ['cone', '1 sector (the curved surface) and 1 circle', () => `<path d="M150 14L${pts([pol(150, 14, 120, 120)])}A120 120 0 0 1 ${pts([pol(150, 14, 120, 240)])}Z"/><circle cx="150" cy="174" r="40"/>`],
  ];
  add('Maths', 'P6–Sec 1', 'nets', 'Name the solid from its net', r => {
    const [name, why, f] = pk(r, NETS);
    return {
      svg: SVG(300, 240, `<g fill="${pk(r, FILLS)}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round">${f()}</g>`),
      prompt: 'This net folds up into which solid?', answer: name, working: why, key: 'net' + name, v: { name },
    };
  });

  add('Maths', 'Sec 2', 'gradient', 'Gradient of a straight line', r => {
    let x1, y1, x2, y2;
    do { x1 = ri(r, -4, 4); y1 = ri(r, -4, 4); x2 = ri(r, -4, 4); y2 = ri(r, -4, 4); } while (x1 === x2 || Math.abs(x2 - x1) + Math.abs(y2 - y1) < 3);
    if (x1 > x2) [x1, y1, x2, y2] = [x2, y2, x1, y1];
    const dx = x2 - x1, dy = y2 - y1, B = 5.4, tx = [(-B - x1) / dx, (B - x1) / dx], ty = dy ? [(-B - y1) / dy, (B - y1) / dy].sort((a, b) => a - b) : [-99, 99];
    const t0 = Math.max(tx[0], ty[0]), t1 = Math.min(tx[1], ty[1]), X = v => 180 + v * 30, Y = v => 180 - v * 30, ans = sgn(dy, dx);
    return {
      svg: SVG(360, 360, `${axes(5, 30, 180)}<line class="fcp-ln" x1="${q(X(x1 + t0 * dx))}" y1="${q(Y(y1 + t0 * dy))}" x2="${q(X(x1 + t1 * dx))}" y2="${q(Y(y1 + t1 * dy))}" stroke="${BLUE}" stroke-width="3"/>
<circle class="fcp-pt" cx="${X(x1)}" cy="${Y(y1)}" r="5.5" fill="${RED}"/><circle class="fcp-pt" cx="${X(x2)}" cy="${Y(y2)}" r="5.5" fill="${RED}"/>${T(X(x1) - 10, Y(y1) - 9, 'A', 16, 'font-weight="700"')}${T(X(x2) + 10, Y(y2) - 9, 'B', 16, 'font-weight="700"')}`),
      prompt: 'What is the gradient of the line AB?', answer: ans,
      working: `from A(${neg(x1)}, ${neg(y1)}) to B(${neg(x2)}, ${neg(y2)}): rise ${neg(dy)}, run ${dx}; gradient = ${neg(dy)}/${dx}` + (ans !== `${neg(dy)}/${dx}` ? ` = ${ans}` : ''),
      key: 'gr' + [x1, y1, x2, y2].join(), v: { dx, dy },
    };
  });

  add('Maths', 'Sec 3', 'bearing', 'Bearings', r => {
    const al = ri(r, 2, 16) * 5, qd = ri(r, 0, 3), th = [al, 180 - al, 180 + al, 360 - al][qd], ref = qd === 1 || qd === 2 ? 180 : 0, back = r() < 0.35;
    const A = [180, 160], B = pol(180, 160, 112, th), ans = back ? (th + 180) % 360 : th, p3 = d => String(d).padStart(3, '0') + '°';
    const cw = qd === 0 || qd === 2, [ax, ay] = pol(180, 160, 36, ref), [bx, by] = pol(180, 160, 36, th), [lx, ly] = pol(180, 160, 58, ref + (cw ? al : -al) / 2);
    const north = (x, y, l) => `<path d="M${q(x)} ${q(y)}V${q(y - l)}" stroke="${INK}" stroke-width="2"/><path d="M${q(x)} ${q(y - l - 10)}l-6 12h12z" fill="${INK}"/>` + T(x + 9, y - l - 2, 'N', 14, 'font-weight="700" text-anchor="start"');
    return {
      svg: SVG(360, 300, `<path d="M180 160V290" stroke="${INK}" stroke-width="2" stroke-dasharray="6 5"/>${north(180, 160, 112)}${back ? north(B[0], B[1], 30) : ''}
<path d="M${q(ax)} ${q(ay)}A36 36 0 0 ${cw ? 1 : 0} ${q(bx)} ${q(by)}" fill="none" stroke="${RED}" stroke-width="2.5"/>${T(lx, ly + 5, al + '°', 14, `class="fcp-al" fill="${RED}" font-weight="700"`)}
<line x1="180" y1="160" x2="${q(B[0])}" y2="${q(B[1])}" stroke="${BLUE}" stroke-width="3"/><circle class="fcp-a" cx="180" cy="160" r="5" fill="${INK}"/><circle class="fcp-b" cx="${q(B[0])}" cy="${q(B[1])}" r="5" fill="${INK}"/>
${T(166, 180, 'A', 17, 'font-weight="700"')}${T(B[0] + (B[0] > 180 ? 16 : -16), B[1] + 18, 'B', 17, 'font-weight="700"')}`),
      prompt: `Find the bearing of ${back ? 'A from B' : 'B from A'}.`, answer: p3(ans),
      working: ['', `180° − ${al}° = `, `180° + ${al}° = `, `360° − ${al}° = `][qd] + `${p3(th)} clockwise from north` + (back ? `; bearing of A from B = ${th}° ${th < 180 ? '+' : '−'} 180° = ${p3(ans)}` : ''),
      key: 'br' + th + back, v: { th },
    };
  });

  const TFS = [
    ['reflection in the x-axis', p => [p[0], -p[1]], 'each point and its image are the same distance from the x-axis'],
    ['reflection in the y-axis', p => [-p[0], p[1]], 'each point and its image are the same distance from the y-axis'],
    ['reflection in the line y = x', p => [p[1], p[0]], '(x, y) → (y, x)'],
    ['reflection in the line y = −x', p => [-p[1], -p[0]], '(x, y) → (−y, −x)'],
    ['rotation 90° clockwise about (0, 0)', p => [p[1], -p[0]], '(x, y) → (y, −x)'],
    ['rotation 90° anticlockwise about (0, 0)', p => [-p[1], p[0]], '(x, y) → (−y, x)'],
    ['rotation 180° about (0, 0)', p => [-p[0], -p[1]], '(x, y) → (−x, −y)'],
    ['enlargement, scale factor 2, centre (0, 0)', p => [2 * p[0], 2 * p[1]], 'every distance from (0, 0) is doubled'],
    ['translation', null, ''],
  ];
  add('Maths', 'Sec 3–4', 'transform', 'Describe the transformation', r => {
    const [name, f, why] = pk(r, TFS), m = name[0] === 'e' ? 3 : 5, d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2, inside = p => p.every(v => Math.abs(v) <= m);
    let o, im, a = 0, b = 0;
    for (;;) {
      const p0 = [ri(r, -m, m), ri(r, -m, m)], off = () => [p0[0] + ri(r, -3, 3), p0[1] + ri(r, -3, 3)];
      o = [p0, off(), off()];
      a = ri(r, -6, 6); b = ri(r, -6, 6);
      im = o.map(f || (p => [p[0] + a, p[1] + b]));
      const s = [d2(o[0], o[1]), d2(o[1], o[2]), d2(o[0], o[2])];
      if (o.every(inside) && im.every(p => p.every(v => Math.abs(v) <= 6)) && new Set(s).size === 3 && Math.abs((o[1][0] - o[0][0]) * (o[2][1] - o[0][1]) - (o[1][1] - o[0][1]) * (o[2][0] - o[0][0])) >= 4
        && o.every((p, i) => d2(p, im[i]) > 0) && (f || Math.abs(a) + Math.abs(b) >= 3)) break;
    }
    const P = s => s.map(p => q(170 + p[0] * 24) + ',' + q(170 - p[1] * 24)).join(' '), mid = s => [170 + (s[0][0] + s[1][0] + s[2][0]) * 8, 170 - (s[0][1] + s[1][1] + s[2][1]) * 8 + 5];
    const ans = f ? name : `translation by the vector (${neg(a)}, ${neg(b)})`;
    return {
      svg: SVG(340, 340, `${axes(6, 24, 170)}<polygon class="fcp-obj" points="${P(o)}" fill="#7c9cff" fill-opacity=".55" stroke="${BLUE}" stroke-width="2.5" stroke-linejoin="round"/><polygon class="fcp-img" points="${P(im)}" fill="#f7a8c0" fill-opacity=".6" stroke="${RED}" stroke-width="2.5" stroke-linejoin="round"/>
${T(...mid(o), 'A', 15, 'font-weight="700"')}${T(...mid(im), 'B', 15, 'font-weight="700"')}`),
      prompt: 'Describe fully the single transformation that maps triangle A onto triangle B.', answer: ans,
      working: f ? why : `every point moves ${Math.abs(a)} ${a < 0 ? 'left' : 'right'} and ${Math.abs(b)} ${b < 0 ? 'down' : 'up'}`,
      key: 'tf' + ans + JSON.stringify(o), v: { o, im },
    };
  });

  const BOX = [['Marks in a quiz', 'marks', [0, 20, 40, 60]], ['Heights of seedlings', 'cm', [0, 10, 20]], ['Time to run 400 m', 's', [60, 70, 80]]];
  const BQ = { median: 'the median', iqr: 'the interquartile range', range: 'the range', lq: 'the lower quartile', uq: 'the upper quartile' };
  add('Maths', 'Sec 4', 'boxplot', 'Box plot: median, quartiles, IQR', r => {
    const [t, u, L0s] = pk(r, BOX), L0 = pk(r, L0s), ask = pk(r, Object.keys(BQ)), X = v => 30 + (v - L0) * 8;
    let v; do { v = [...Array(5)].map(() => L0 + ri(r, 1, 39)).sort((a, b) => a - b); } while (v.some((x, i) => i && x - v[i - 1] < 2));
    const [a, b, c, d, e] = v, ans = { median: c, iqr: d - b, range: e - a, lq: b, uq: d }[ask];
    let tk = '';
    for (let k = 0; k <= 40; k++) tk += `M${X(L0 + k)} 180v${k % 5 ? 6 : 11}`;
    const lab = [...Array(9)].map((_, k) => T(X(L0 + 5 * k), 208, L0 + 5 * k, 13)).join(''), V = x => `<line class="fcp-v" x1="${X(x)}" y1="${x === a || x === e ? 98 : 72}" x2="${X(x)}" y2="${x === a || x === e ? 132 : 158}" stroke="${INK}" stroke-width="2.5"/>`;
    return {
      svg: SVG(380, 226, T(190, 26, `${t} (${u})`, 15, 'font-weight="700"') + `<rect x="${X(b)}" y="72" width="${X(d) - X(b)}" height="86" fill="#c3cfff"/><path d="M${X(a)} 115H${X(b)}M${X(d)} 115H${X(e)}" stroke="${INK}" stroke-width="2.5"/><path d="M${X(b)} 72H${X(d)}M${X(b)} 158H${X(d)}" stroke="${INK}" stroke-width="2.5"/>${v.map(V).join('')}
<path class="fcp-ax" data-l0="${L0}" d="M30 180H350${tk}" stroke="${INK}" stroke-width="1.6"/>${lab}`),
      prompt: `What is ${BQ[ask]}?`, answer: `${ans} ${u}`,
      working: { median: 'the line inside the box', iqr: `upper quartile − lower quartile = ${d} − ${b}`, range: `largest − smallest = ${e} − ${a}`, lq: 'the left edge of the box', uq: 'the right edge of the box' }[ask] + ` = ${ans}`,
      key: 'bp' + t + v.join() + ask, v: { v },
    };
  });

  add('Maths', 'Sec 2', 'histogram', 'Histogram: read frequencies', r => {
    const [t, u, who, L0, w] = pk(r, [['Masses of pupils', 'kg', 'pupils have a mass', 35, 5], ['Heights of plants', 'cm', 'plants have a height', 10, 4], ['Time spent on homework', 'min', 'pupils spent', 20, 10]]);
    const n = ri(r, 5, 6), f = [...Array(n)].map(() => ri(r, 1, 12)), cut = ri(r, 1, n - 1), more = r() < 0.5, bw = 300 / n, Y = v => 216 - v * 13;
    let b = T(200, 22, t, 15, 'font-weight="700"') + T(36, 36, 'frequency', 12, `fill="${MUT}"`);
    for (let k = 0; k <= 13; k++) b += `<path d="M52 ${Y(k)}H${52 + 300}" stroke="${k ? '#e3e7ef' : INK}" stroke-width="${k ? 1 : 2}"/>` + (k % 2 ? '' : T(46, Y(k) + 4, k, 12, 'text-anchor="end"'));
    f.forEach((h, i) => { b += `<rect class="fcp-bar" x="${q(52 + i * bw)}" y="${Y(h)}" width="${q(bw)}" height="${h * 13}" fill="#9fb0ea" stroke="${INK}" stroke-width="1.5"/>`; });
    for (let i = 0; i <= n; i++) b += T(52 + i * bw, 236, L0 + i * w, 12);
    b += `<path class="fcp-hx" data-l0="${L0}" data-w="${w}" data-bw="${q(bw)}" d="M52 40V216" stroke="${INK}" stroke-width="2"/>` + T(372, 236, u, 12, `fill="${MUT}"`);
    const x0 = L0 + cut * w, sel = f.filter((_, i) => more ? i >= cut : i < cut), ans = sel.reduce((s, h) => s + h, 0);
    const verb = who.endsWith('spent') ? `${who} ${more ? 'at least' : 'less than'} ${x0} min on homework` : `${who} of ${more ? 'at least' : 'less than'} ${x0} ${u}`;
    return {
      svg: SVG(392, 248, b), prompt: `How many ${verb}?`, answer: String(ans),
      working: `add the bars ${more ? 'from' : 'below'} ${x0}: ${sel.join(' + ')} = ${ans}`,
      key: 'hi' + t + f.join() + cut + more, v: { f },
    };
  });

  const cplx = (a, b) => { const bi = (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'i'; return !b ? neg(a) : !a ? (b < 0 ? '−' : '') + bi : `${neg(a)} ${b < 0 ? '−' : '+'} ${bi}`; };
  add('Maths', 'JC1–JC2', 'argand', 'Argand diagram: read z', r => {
    let a, b; do { a = ri(r, -5, 5); b = ri(r, -5, 5); } while (!a && !b);
    const m2 = a * a + b * b, rt = Math.round(Math.sqrt(m2)), X = v => 180 + v * 30, Y = v => 180 - v * 30;
    return {
      svg: SVG(360, 360, `${axes(5, 30, 180, 'Re', 'Im')}<circle class="fcp-pt" cx="${X(a)}" cy="${Y(b)}" r="6" fill="${RED}"/>${T(X(a) + 11, Y(b) - 9, 'z', 18, 'font-weight="700" font-style="italic" text-anchor="start"')}`),
      prompt: 'Write z in the form x + iy.', answer: `z = ${cplx(a, b)}`,
      working: `Re(z) = ${neg(a)}, Im(z) = ${neg(b)}; |z| = ${rt * rt === m2 ? rt : '√' + m2}`,
      key: 'ar' + a + ',' + b, v: { a, b },
    };
  });

  const F0 = [[-3, 1], [-1, 3], [0, 1], [1, 2], [3, 0]];
  const GT = [
    ...[2, 1, -1, -2].map(a => [`y = f(x) ${a < 0 ? '−' : '+'} ${Math.abs(a)}`, p => [p[0], p[1] + a], `translation ${Math.abs(a)} unit${Math.abs(a) > 1 ? 's' : ''} ${a < 0 ? 'down' : 'up'}`]),
    ...[2, 1, -1, -2].map(a => [`y = f(x ${a < 0 ? '−' : '+'} ${Math.abs(a)})`, p => [p[0] - a, p[1]], `translation ${Math.abs(a)} unit${Math.abs(a) > 1 ? 's' : ''} to the ${a < 0 ? 'right' : 'left'}`]),
    ['y = 2f(x)', p => [p[0], 2 * p[1]], 'stretch parallel to the y-axis, factor 2'], ['y = ½f(x)', p => [p[0], p[1] / 2], 'stretch parallel to the y-axis, factor ½'],
    ['y = f(2x)', p => [p[0] / 2, p[1]], 'stretch parallel to the x-axis, factor ½'], ['y = f(½x)', p => [2 * p[0], p[1]], 'stretch parallel to the x-axis, factor 2'],
    ['y = −f(x)', p => [p[0], -p[1]], 'reflection in the x-axis'], ['y = f(−x)', p => [-p[0], p[1]], 'reflection in the y-axis'],
  ];
  add('Maths', 'JC1–JC2', 'graphtrans', 'Graph transformations: y = f(x) to …', r => {
    const [name, f, why] = pk(r, GT), P = s => s.map(p => q(170 + p[0] * 24) + ',' + q(170 - p[1] * 24)).join(' ');
    return {
      svg: SVG(340, 340, `${axes(6, 24, 170)}<polyline class="fcp-f" points="${P(F0)}" fill="none" stroke="${MUT}" stroke-width="3" stroke-dasharray="7 5" stroke-linejoin="round"/><polyline class="fcp-g" points="${P(F0.map(f))}" fill="none" stroke="${BLUE}" stroke-width="3.5" stroke-linejoin="round"/>
<rect x="12" y="10" width="112" height="46" rx="6" fill="#fff" stroke="${EDGE}"/><path d="M20 25h28" stroke="${MUT}" stroke-width="3" stroke-dasharray="7 5"/><path d="M20 44h28" stroke="${BLUE}" stroke-width="3.5"/>${T(54, 30, 'y = f(x)', 13, 'text-anchor="start"')}${T(54, 49, '?', 13, 'text-anchor="start" font-weight="700"')}`),
      prompt: 'The dashed graph is y = f(x). What is the equation of the solid graph?', answer: name, working: why, key: 'gt' + name, v: { name },
    };
  });

  // Normal curve: Φ from the erf series (fine for |z| ≤ 2).
  const Phi = z => { let s = 0, t = z / Math.SQRT2; const x2 = t * t; for (let n = 0; n < 40; n++) { s += t / (2 * n + 1); t *= -x2 / (n + 1); } return 0.5 + s / Math.sqrt(Math.PI); };
  add('Maths', 'JC1–JC2', 'normal', 'Normal curve: shaded probability', r => {
    const mu = pk(r, [50, 60, 70, 100]), sd = pk(r, [4, 6, 8, 10, 12]), kind = pk(r, ['lt', 'gt', 'in']), ks = [-2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2];
    let k1 = pk(r, ks), k2 = pk(r, ks);
    if (kind === 'in') { while (k2 === k1) k2 = pk(r, ks); if (k1 > k2) [k1, k2] = [k2, k1]; }
    const PX = 340 / 7, X = z => 200 + z * PX, Y = z => 200 - 150 * Math.exp(-z * z / 2), lo = kind === 'gt' ? k1 : kind === 'lt' ? -3.5 : k1, hi = kind === 'lt' ? k1 : kind === 'gt' ? 3.5 : k2;
    const curve = (z0, z1) => { let d = ''; for (let i = 0; i <= 70; i++) { const z = z0 + (z1 - z0) * i / 70; d += `L${q(X(z))} ${q(Y(z))}`; } return d; };
    const p = kind === 'lt' ? Phi(k1) : kind === 'gt' ? 1 - Phi(k1) : Phi(k2) - Phi(k1), a = mu + k1 * sd, b = mu + k2 * sd;
    const ev = kind === 'lt' ? `P(X < ${a})` : kind === 'gt' ? `P(X > ${a})` : `P(${a} < X < ${b})`, z = k => neg(k);
    let lab = '';
    for (let k = -3; k <= 3; k++) lab += `<path d="M${q(X(k))} 200v6" stroke="${INK}"/>` + (Math.abs(k - k1) < 1 || (kind === 'in' && Math.abs(k - k2) < 1) ? '' : T(X(k), 222, mu + k * sd, 12, `fill="${MUT}"`));
    [k1, ...(kind === 'in' ? [k2] : [])].forEach(k => { lab += T(X(k), 222, mu + k * sd, 14, `fill="${RED}" font-weight="700"`); });
    return {
      svg: SVG(400, 236, `<path class="fcp-sh" d="M${q(X(lo))} 200${curve(lo, hi)}L${q(X(hi))} 200Z" fill="#7c9cff" fill-opacity=".55"/><path d="M${q(X(-3.5))} ${q(Y(-3.5))}${curve(-3.5, 3.5)}" fill="none" stroke="${INK}" stroke-width="2.5"/><path d="M20 200H380" stroke="${INK}" stroke-width="2"/>${lab}`),
      prompt: `X ~ N(${mu}, ${sd}²). Write the shaded area as a probability and find it (4 d.p.).`, answer: `${ev} = ${p.toFixed(4)}`,
      working: kind === 'in' ? `standardise: P(${z(k1)} < Z < ${z(k2)}) = Φ(${z(k2)}) − Φ(${z(k1)}) = ${p.toFixed(4)}` : `standardise: z = (${a} − ${mu}) ÷ ${sd} = ${z(k1)}; ${kind === 'lt' ? `P(Z < ${z(k1)})` : `P(Z > ${z(k1)}) = 1 − Φ(${z(k1)})`} = ${p.toFixed(4)}`,
      key: 'nd' + mu + sd + kind + k1 + (kind === 'in' ? k2 : ''), v: { mu, sd },
    };
  });

  add('Physics', 'Sec 3–4', 'wave', 'Wave graph: amplitude, wavelength, period', r => {
    const time = r() < 0.5, A = ri(r, 1, 5), sy = pk(r, [1, 2]), lu = time ? pk(r, [4, 5, 8, 10, 16]) : pk(r, [4, 5, 6, 8, 10, 12, 16]), sx = time ? 0.1 : pk(r, [1, 2, 5]), ph = pk(r, [0, 90, 180, 270]);
    const X = u => 50 + u * 20, Y = v => 140 - v * 18;
    let g = '', lab = '', d = '';
    for (let k = 0; k <= 16; k++) { g += `M${X(k)} 50V230`; if (k % 2 === 0) lab += T(X(k), 252, k ? +(k * sx).toFixed(2) : 0, 12); }
    for (let k = -5; k <= 5; k++) { g += `M50 ${Y(k)}H370`; lab += T(42, Y(k) + 4, neg(k * sy), 12, 'text-anchor="end"'); }
    for (let i = 0; i <= 128; i++) d += `${i ? 'L' : 'M'}${q(X(i / 8))} ${q(Y(A * Math.sin(rad(360 * i / 8 / lu + ph))))}`;
    const amp = A * sy, L = +(lu * sx).toFixed(2), f = +(1 / L).toFixed(3), xu = time ? 's' : 'cm';
    return {
      svg: SVG(392, 270, `<path d="${g}" stroke="#e3e7ef"/><path d="M50 50V230M50 140H370" stroke="${INK}" stroke-width="2"/>${lab}${T(14, 32, 'displacement / cm', 12, `fill="${MUT}" text-anchor="start"`)}${T(370, 268, time ? 'time / s' : 'distance / cm', 12, `fill="${MUT}" text-anchor="end"`)}
<path class="fcp-wv" data-sx="${sx}" data-sy="${sy}" d="${d}" fill="none" stroke="${BLUE}" stroke-width="3"/>`),
      prompt: time ? 'Find the amplitude, period and frequency of the wave.' : 'Find the amplitude and wavelength of the wave.',
      answer: time ? `amplitude ${amp} cm, period ${L} s, frequency ${f} Hz` : `amplitude ${amp} cm, wavelength ${L} cm`,
      working: `amplitude: rest line to a crest; ${time ? 'period' : 'wavelength'}: one complete wave = ${lu} squares × ${sx} ${xu} = ${L} ${xu}` + (time ? `; f = 1/T = 1/${L} = ${f} Hz` : ''),
      key: 'wv' + [time, A, sy, lu, sx, ph].join(), v: { amp, L },
    };
  });

  add('Physics', 'Sec 2–4', 'reflect', 'Reflection: angle of reflection', r => {
    const i = ri(r, 3, 15) * 5, left = r() < 0.5, toMirror = r() < 0.5, s = left ? -1 : 1, O = [180, 200];
    const S = pol(180, 200, 150, -s * i), E = pol(180, 200, 150, s * i), mid = (p, k) => [O[0] + (p[0] - O[0]) * k, O[1] + (p[1] - O[1]) * k];
    const head = (p, dir) => { const a = Math.atan2(dir[1], dir[0]), h = 11; return `<path d="M${q(p[0] - h * Math.cos(a - .45))} ${q(p[1] - h * Math.sin(a - .45))}L${q(p[0])} ${q(p[1])}L${q(p[0] - h * Math.cos(a + .45))} ${q(p[1] - h * Math.sin(a + .45))}" fill="none" stroke="${RED}" stroke-width="2.5" stroke-linejoin="round"/>`; };
    const g = toMirror ? 90 - i : i, [a1, b1] = pol(180, 200, 42, -s * i), [a2, b2] = toMirror ? pol(180, 200, 42, -s * 90) : [180, 158], [lx, ly] = pol(180, 200, 64, -s * (toMirror ? (i + 90) / 2 : i / 2));
    let hatch = '';
    for (let x = 44; x <= 316; x += 14) hatch += `M${x} 202l-10 12`;
    return {
      svg: SVG(360, 230, `<path d="${hatch}" stroke="${MUT}" stroke-width="1.5"/><path d="M36 200H324" stroke="${INK}" stroke-width="4"/><path d="M180 200V40" stroke="${MUT}" stroke-width="2" stroke-dasharray="6 5"/>${T(180, 32, 'normal', 12, `fill="${MUT}"`)}${T(318, 190, 'mirror', 12, `fill="${MUT}" text-anchor="end"`)}
<line class="fcp-in" x1="${q(S[0])}" y1="${q(S[1])}" x2="180" y2="200" stroke="${RED}" stroke-width="3"/><line class="fcp-out" x1="180" y1="200" x2="${q(E[0])}" y2="${q(E[1])}" stroke="${RED}" stroke-width="3"/>${head(mid(S, 0.5), [O[0] - S[0], O[1] - S[1]])}${head(mid(E, 0.6), [E[0] - O[0], E[1] - O[1]])}
<path d="M${q(a1)} ${q(b1)}A42 42 0 0 ${left === toMirror ? 1 : 0} ${q(a2)} ${q(b2)}" fill="none" stroke="${BLUE}" stroke-width="2.5"/>${T(lx, ly + 5, g + '°', 15, `class="fcp-g${toMirror ? 'm' : 'n'}" fill="${BLUE}" font-weight="700"`)}`),
      prompt: 'What is the angle of reflection?', answer: `${i}°`,
      working: (toMirror ? `the angle is measured from the normal: angle of incidence = 90° − ${g}° = ${i}°; ` : '') + 'angle of reflection = angle of incidence',
      key: 'rf' + i + left + toMirror, v: { i },
    };
  });

  const HE = [-1360, -340, -151, -85, -54], HY = [252, 150, 104, 76, 56]; // H energy levels in 0.01 eV; drawn not to scale
  add('Physics', 'JC1–JC2', 'elevels', 'Energy levels: photon energy', r => {
    let lo = ri(r, 0, 3), hi = ri(r, lo + 1, 4);
    const up = r() < 0.4, x = 130 + ri(r, 0, 5) * 24, E = HE[hi] - HE[lo], lam = +(6.63e-34 * 3.00e8 / (E / 100 * 1.60e-19) * 1e9).toPrecision(3);
    const lv = HY.map((y, n) => `<line class="fcp-lv" data-e="${HE[n]}" x1="80" y1="${y}" x2="300" y2="${y}" stroke="${INK}" stroke-width="2.5"/>` + T(72, y + 4, `n = ${n + 1}`, 12, 'text-anchor="end"') + T(306, y + 4, `${dp(HE[n], 2)} eV`, 12, 'text-anchor="start"')).join('');
    const [y1, y2] = up ? [HY[lo], HY[hi]] : [HY[hi], HY[lo]];
    return {
      svg: SVG(380, 270, `<path d="M80 30H300" stroke="${MUT}" stroke-dasharray="5 4"/>${T(306, 34, '0 eV', 12, 'text-anchor="start"')}${T(72, 34, 'n = ∞', 12, 'text-anchor="end"')}${lv}
<g class="fcp-tr" data-y1="${y1}" data-y2="${y2}">${arrow(x, y1, x, y2 + (up ? 2 : -2)).replace(/stroke="#16181f"/, `stroke="${RED}"`)}</g>`),
      prompt: `What is the energy of the photon ${up ? 'absorbed' : 'emitted'} in this transition?`, answer: `${dp(E, 2)} eV`,
      working: `${dp(HE[hi], 2)} − (${dp(HE[lo], 2)}) = ${dp(E, 2)} eV; λ = hc/E ≈ ${lam} nm`,
      key: 'el' + lo + hi + up + x, v: { lo, hi },
    };
  });

  // ---- Labelled diagrams: one part is marked "?" ----
  const cal = (px, py, lx, ly) => `<path d="M${lx} ${ly}L${px} ${py}" stroke="${RED}" stroke-width="2"/><circle cx="${px}" cy="${py}" r="4" fill="${RED}" stroke="#fff" stroke-width="1.5"/><circle class="fcp-cal" cx="${lx}" cy="${ly}" r="13" fill="${RED}"/>` + T(lx, ly + 6, '?', 17, 'fill="#fff" font-weight="700"');
  const FLOWER = `<path d="M174 232H186V300H174Z" fill="#5c9e48"/><g stroke="#3d7a2e" stroke-width="1.5" fill="#6fbf5a"><path d="M168 226Q128 242 98 220Q128 206 170 220Z"/><path d="M192 226Q232 242 262 220Q232 206 190 220Z"/></g>
<g fill="#f7a8c0" stroke="#c2557a" stroke-width="2"><path d="M166 220Q96 206 66 104Q126 116 172 212Z"/><path d="M194 220Q264 206 294 104Q234 116 188 212Z"/></g><path d="M154 234Q180 212 206 234Z" fill="#5c9e48"/>
<path d="M172 218L136 128M188 218L224 128" stroke="#d9a33a" stroke-width="3"/><g fill="#f2a93b" stroke="#a86d12" stroke-width="1.5"><ellipse cx="134" cy="116" rx="8" ry="14" transform="rotate(-20 134 116)"/><ellipse cx="226" cy="116" rx="8" ry="14" transform="rotate(20 226 116)"/></g>
<path d="M180 178V100" stroke="#9cc35a" stroke-width="7"/><ellipse cx="180" cy="200" rx="20" ry="24" fill="#c9e7a0" stroke="#3d7a2e" stroke-width="2"/><g fill="#fff" stroke="#3d7a2e"><circle cx="180" cy="191" r="5"/><circle cx="180" cy="209" r="5"/></g><ellipse cx="180" cy="94" rx="15" ry="8" fill="#e8d44d" stroke="#9a8a1a" stroke-width="1.5"/>`;
  const FLP = [
    ['petal', 'brightly coloured to attract insects', [100, 150, 28, 150]], ['sepal', 'protects the flower when it is a bud', [120, 222, 28, 256]],
    ['anther', 'part of the stamen (male part); makes pollen', [226, 116, 332, 74]], ['filament', 'part of the stamen (male part); holds up the anther', [207, 172, 332, 172]],
    ['stigma', 'part of the pistil (female part); sticky, receives pollen', [190, 92, 332, 30]], ['style', 'part of the pistil (female part); joins the stigma to the ovary', [180, 140, 332, 124]],
    ['ovary', 'part of the pistil (female part); becomes the fruit', [197, 212, 332, 220]], ['ovule', 'inside the ovary; becomes the seed', [180, 209, 332, 266]],
  ];
  add('Biology', 'P5–Sec 2', 'flower', 'Parts of a flower', r => {
    const [name, why, p] = pk(r, FLP);
    return { svg: SVG(360, 300, FLOWER + cal(...p)), prompt: 'Name the part of the flower marked ?', answer: name, working: why, key: 'fl' + name, v: { name } };
  });

  const CHL = [[70, 56, 10], [130, 53, -5], [200, 54, 8], [255, 58, 20], [281, 110, 80], [281, 170, 95], [240, 228, -10], [165, 228, 5], [100, 226, -15], [58, 196, 70]].map(([x, y, a]) => `<ellipse cx="${x}" cy="${y}" rx="11" ry="6" transform="rotate(${a} ${x} ${y})"/>`).join('');
  const PLANT = `<g transform="translate(20 0)"><rect x="30" y="30" width="270" height="220" rx="14" fill="#cfe8b0" stroke="#7a9a2e" stroke-width="10"/><rect x="38" y="38" width="254" height="204" rx="9" fill="#e9f6d6" stroke="#3d5a12" stroke-width="2"/>
<rect x="110" y="68" width="160" height="144" rx="30" fill="#d7ecff" stroke="#5b8fc7" stroke-width="2"/><g fill="#3f9b3f" stroke="#256b25">${CHL}</g><circle cx="72" cy="140" r="24" fill="#b9a6f0" stroke="#5f3dc4" stroke-width="2"/><circle cx="76" cy="136" r="7" fill="#7d5fd6"/></g>`;
  const ANIMAL = `<path d="M60 150C50 80 130 36 200 42C280 48 330 90 322 150C314 214 250 244 180 238C110 232 66 210 60 150Z" fill="#fde2ea" stroke="#c2557a" stroke-width="3"/><g fill="#f7b6c8">${[[110, 90], [260, 110], [240, 200], [120, 200], [290, 160], [90, 160]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3"/>`).join('')}</g><circle cx="180" cy="135" r="30" fill="#b9a6f0" stroke="#5f3dc4" stroke-width="2"/><circle cx="186" cy="130" r="8" fill="#7d5fd6"/>`;
  const CELLP = [
    ['plant', 'cell wall', 'tough layer outside the membrane; gives the plant cell a fixed shape', [320, 90, 374, 60]],
    ['plant', 'cell membrane', 'controls what enters and leaves the cell', [312, 150, 374, 150]],
    ['plant', 'cytoplasm', 'jelly-like; where most chemical reactions take place', [222, 234, 374, 250]],
    ['plant', 'vacuole', 'large, filled with cell sap; keeps the cell firm', [230, 140, 374, 200]],
    ['plant', 'nucleus', 'controls the activities of the cell; holds the genetic material', [86, 150, 26, 252]],
    ['plant', 'chloroplast', 'contains chlorophyll; where photosynthesis happens', [301, 170, 374, 110]],
    ['animal', 'cell membrane', 'controls what enters and leaves the cell (an animal cell has no cell wall)', [321, 150, 374, 150]],
    ['animal', 'cytoplasm', 'jelly-like; where most chemical reactions take place', [250, 190, 374, 230]],
    ['animal', 'nucleus', 'controls the activities of the cell; holds the genetic material', [190, 125, 374, 50]],
  ];
  add('Biology', 'P5–Sec 2', 'cell', 'Parts of a plant / animal cell', r => {
    const [kind, name, why, p] = pk(r, CELLP);
    return { svg: SVG(400, 280, (kind === 'plant' ? PLANT : ANIMAL) + cal(...p)), prompt: `Name the part of this ${kind} cell marked ?`, answer: name, working: why, key: 'ce' + kind + name, v: { name } };
  });

  const HEART = `<g stroke="${INK}" stroke-width="2"><rect x="38" y="106" width="44" height="18" fill="#6f8ff0"/><rect x="38" y="138" width="44" height="18" fill="#6f8ff0"/><rect x="280" y="112" width="54" height="22" fill="#e5536b"/>
<rect x="80" y="100" width="90" height="62" rx="10" fill="#a9beff"/><rect x="80" y="168" width="90" height="100" rx="16" fill="#a9beff"/><rect x="190" y="100" width="90" height="62" rx="10" fill="#ffadbb"/><rect x="190" y="168" width="90" height="100" rx="16" fill="#ffadbb" stroke-width="6"/>
<rect x="170" y="100" width="20" height="168" fill="#d9b3a0"/><path d="M138 174V54Q138 44 128 44H62V22H134Q160 22 160 48V174Z" fill="#6f8ff0"/><path d="M200 172V40Q200 12 228 12H262V34H230Q222 34 222 44V172Z" fill="#e5536b"/></g>
<g fill="#fff" stroke="${INK}" stroke-width="1.5"><path d="M92 162l12 18l12 -18M218 162l12 18l12 -18"/></g>${T(180, 292, 'front view: the left side of the heart is on the right', 11, `fill="${MUT}"`)}`;
  const HP = [
    ['right atrium', 'receives deoxygenated blood from the body (via the vena cava)', [118, 132, 26, 190]], ['right ventricle', 'pumps deoxygenated blood to the lungs', [112, 232, 26, 250]],
    ['left atrium', 'receives oxygenated blood from the lungs (via the pulmonary vein)', [252, 140, 336, 176]], ['left ventricle', 'thickest wall: pumps oxygenated blood to the whole body', [250, 228, 336, 232]],
    ['septum', 'wall that keeps oxygenated and deoxygenated blood apart', [180, 226, 336, 272]], ['aorta', 'carries oxygenated blood from the left ventricle to the body', [246, 23, 336, 60]],
    ['pulmonary artery', 'carries deoxygenated blood from the right ventricle to the lungs', [96, 33, 26, 70]], ['pulmonary vein', 'carries oxygenated blood from the lungs to the left atrium', [316, 123, 336, 92]],
    ['vena cava', 'brings deoxygenated blood from the body to the right atrium', [56, 115, 22, 150]],
  ];
  add('Biology', 'Sec 3–4', 'heart', 'Parts of the heart', r => {
    const [name, why, p] = pk(r, HP);
    return { svg: SVG(360, 300, HEART + cal(...p)), prompt: 'Name the part of the heart marked ?', answer: name, working: why + ' (diagram drawn as seen from the front, so the left side is on the right)', key: 'he' + name, v: { name } };
  });

  const CHAINS = [['grass', 'grasshopper', 'frog', 'snake', 'eagle'], ['algae', 'water flea', 'small fish', 'kingfisher'], ['rice plant', 'rat', 'snake', 'eagle'], ['grass', 'rabbit', 'fox'], ['leaves', 'caterpillar', 'bird', 'cat'], ['phytoplankton', 'zooplankton', 'sardine', 'tuna', 'shark']];
  const ROLES = ['producer', 'primary consumer', 'secondary consumer', 'tertiary consumer'];
  add('Science', 'P4–Sec 2', 'foodchain', 'Food chain: producer and consumers', r => {
    const ch = pk(r, CHAINS), up = r() < 0.5, n = ch.length, opts = [...ROLES.slice(0, n - 1).map((x, i) => [x, i]), ['top consumer', n - 1]], [role, idx] = pk(r, opts);
    const Y = i => up ? 290 - (i + 1) * 56 : 14 + i * 56; // box top
    let b = '';
    ch.forEach((o, i) => { b += `<rect class="fcp-o" data-n="${o}" x="95" y="${Y(i)}" width="170" height="36" rx="10" fill="${i ? '#ffe3c4' : '#c9ecc0'}" stroke="${INK}" stroke-width="2"/>` + T(180, Y(i) + 24, o, 16, 'font-weight="600"'); });
    for (let i = 0; i + 1 < n; i++) { const [y1, y2] = up ? [Y(i) - 2, Y(i + 1) + 38] : [Y(i) + 38, Y(i + 1) - 2]; b += `<g class="fcp-ar" data-y1="${y1}" data-y2="${y2}">${arrow(180, y1, 180, y2)}</g>`; }
    return {
      svg: SVG(360, 300, b), prompt: `In this food chain, which organism is the ${role}?`, answer: ch[idx],
      working: `the arrows point from the food to the feeder (the way energy flows): ${ch.join(' → ')}`, key: 'fc' + ch.join() + up + role, v: { idx },
    };
  });

  const ELS = 'hydrogen H,helium He,lithium Li,beryllium Be,boron B,carbon C,nitrogen N,oxygen O,fluorine F,neon Ne,sodium Na,magnesium Mg,aluminium Al,silicon Si,phosphorus P,sulfur S,chlorine Cl,argon Ar,potassium K,calcium Ca'.split(',').map(s => s.split(' '));
  add('Chemistry', 'Sec 3–4', 'shells', 'Electron shells: name the element', r => {
    const Z = ri(r, 1, 20), sh = [Math.min(Z, 2), Math.min(Math.max(Z - 2, 0), 8), Math.min(Math.max(Z - 10, 0), 8), Math.max(Z - 18, 0)].filter(x => x), a0 = ri(r, 0, 3) * 15;
    let b = `<circle cx="150" cy="150" r="20" fill="#ffd66b" stroke="${INK}" stroke-width="2"/>` + T(150, 157, '?', 20, 'font-weight="700"');
    sh.forEach((n, s) => {
      const R0 = 44 + s * 26;
      b += `<circle cx="150" cy="150" r="${R0}" fill="none" stroke="${EDGE}" stroke-width="2"/>`;
      for (let i = 0; i < n; i++) { const [x, y] = pol(150, 150, R0, a0 + (n > 2 ? Math.floor(i / 2) * 360 / Math.ceil(n / 2) + (i % 2 ? 14 : -14) * 44 / R0 : 360 * i / n)); b += `<circle class="fcp-e" data-s="${s}" cx="${q(x)}" cy="${q(y)}" r="6" fill="${BLUE}" stroke="#fff" stroke-width="1.5"/>`; }
    });
    const [name, sym] = ELS[Z - 1];
    return { svg: SVG(300, 300, b), prompt: 'Which element has this electron arrangement?', answer: `${name} (${sym}): ${sh.join('.')}`, working: `${sh.join(' + ')} = ${Z} electrons, so proton number ${Z}`, key: 'sh' + Z + ':' + a0, v: { Z } };
  });

  // Main-group periodic table, periods 1–4 (transition metals shown as a grey block).
  const PT = { 1: ['H', 'hydrogen', 1, 1], 2: ['He', 'helium', 18, 1], 31: ['Ga', 'gallium', 13, 4], 32: ['Ge', 'germanium', 14, 4], 33: ['As', 'arsenic', 15, 4], 34: ['Se', 'selenium', 16, 4], 35: ['Br', 'bromine', 17, 4], 36: ['Kr', 'krypton', 18, 4] };
  ELS.forEach(([n, s], i) => { const Z = i + 1; if (Z > 2) { const p = Z <= 10 ? 2 : Z <= 18 ? 3 : 4, k = Z - [0, 0, 2, 10, 18][p]; PT[Z] = [s, n, k <= 2 ? k : k + 10, p]; } });
  const GCOL = g => g <= 2 ? 50 + (g - 1) * 34 : 192 + (g - 13) * 34;
  add('Chemistry', 'Sec 3–4', 'ptable', 'Periodic table: element from its position', r => {
    const Zs = Object.keys(PT).map(Number), Z = pk(r, Zs), [sym, name, g, p] = PT[Z];
    let b = '<g fill="#fff" stroke="#9aa3b8" stroke-width="1.5">' + Zs.map(z => `<rect x="${GCOL(PT[z][2])}" y="${16 + PT[z][3] * 34}" width="34" height="34"/>`).join('') + '</g>';
    b += `<rect x="118" y="152" width="74" height="34" fill="#dfe3ec" stroke="#9aa3b8" stroke-width="1.5"/>` + T(155, 173, 'transition', 10, `fill="${MUT}"`);
    b += [1, 2, 13, 14, 15, 16, 17, 18].map(x => T(GCOL(x) + 17, 44, x, 12, `fill="${MUT}"`)).join('') + [1, 2, 3, 4].map(x => T(36, 16 + x * 34 + 22, x, 12, `fill="${MUT}" text-anchor="end"`)).join('');
    b += `<rect class="fcp-hl" x="${GCOL(g)}" y="${16 + p * 34}" width="34" height="34" fill="#ffd66b" stroke="${INK}" stroke-width="2.5"/>` + T(GCOL(g) + 17, 16 + p * 34 + 23, '?', 16, 'font-weight="700"');
    b += T(14, 26, 'period', 11, `fill="${MUT}" text-anchor="start"`) + T(210, 24, 'group', 11, `fill="${MUT}"`);
    return { svg: SVG(420, 200, b), prompt: 'Which element belongs in the shaded box?', answer: `${name} (${sym})`, working: `Group ${g}, Period ${p}: proton number ${Z}`, key: 'pt' + Z, v: { Z } };
  });

  // VSEPR: bonds [screen angle (clockwise from up), 'n' plain | 'w' wedge | 'd' dash | 'D' double, atom]; lp = lone-pair angles.
  const MOL = [
    ['CO₂', 'C', [[90, 'D', 'O'], [270, 'D', 'O']], [], 'linear, 180°'],
    ['BF₃', 'B', [[0, 'n', 'F'], [120, 'n', 'F'], [240, 'n', 'F']], [], 'trigonal planar, 120°'],
    ['CH₄', 'C', [[0, 'n', 'H'], [240, 'n', 'H'], [110, 'w', 'H'], [155, 'd', 'H']], [], 'tetrahedral, 109.5°'],
    ['NH₃', 'N', [[245, 'n', 'H'], [115, 'w', 'H'], [165, 'd', 'H']], [0], 'trigonal pyramidal, 107°'],
    ['H₂O', 'O', [[235, 'n', 'H'], [125, 'n', 'H']], [325, 35], 'bent, 104.5°'],
    ['PCl₅', 'P', [[0, 'n', 'Cl'], [180, 'n', 'Cl'], [270, 'n', 'Cl'], [120, 'w', 'Cl'], [60, 'd', 'Cl']], [], 'trigonal bipyramidal, 90° and 120°'],
    ['SF₆', 'S', [[0, 'n', 'F'], [180, 'n', 'F'], [120, 'w', 'F'], [240, 'w', 'F'], [60, 'd', 'F'], [300, 'd', 'F']], [], 'octahedral, 90°'],
    ['XeF₄', 'Xe', [[120, 'w', 'F'], [240, 'w', 'F'], [60, 'd', 'F'], [300, 'd', 'F']], [0, 180], 'square planar, 90°'],
  ];
  add('Chemistry', 'JC1–JC2', 'vsepr', 'VSEPR: shape of a molecule', r => {
    const [f, c, bs, lps, ans] = pk(r, MOL), cx = 180, cy = 150;
    const bond = ([a, t, at]) => {
      const [x1, y1] = pol(cx, cy, 18, a), [x2, y2] = pol(cx, cy, 72, a), [ux, uy] = [Math.cos(rad(a)), Math.sin(rad(a))]; // (ux, uy) is perpendicular to the bond
      let g = t === 'w' ? `<polygon points="${pts([[x1, y1], [x2 + 7 * ux, y2 + 7 * uy], [x2 - 7 * ux, y2 - 7 * uy]])}" fill="${INK}"/>`
        : t === 'd' ? `<path d="${[...Array(7)].map((_, i) => { const k = (i + 1) / 7, x = x1 + (x2 - x1) * k, y = y1 + (y2 - y1) * k, w = 7 * k; return `M${q(x - w * ux)} ${q(y - w * uy)}L${q(x + w * ux)} ${q(y + w * uy)}`; }).join('')}" stroke="${INK}" stroke-width="2"/>`
        : t === 'D' ? `<path d="M${q(x1 + 4 * ux)} ${q(y1 + 4 * uy)}L${q(x2 + 4 * ux)} ${q(y2 + 4 * uy)}M${q(x1 - 4 * ux)} ${q(y1 - 4 * uy)}L${q(x2 - 4 * ux)} ${q(y2 - 4 * uy)}" stroke="${INK}" stroke-width="2.5"/>`
        : `<line x1="${q(x1)}" y1="${q(y1)}" x2="${q(x2)}" y2="${q(y2)}" stroke="${INK}" stroke-width="2.5"/>`;
      const [ax, ay] = pol(cx, cy, 90, a);
      return `<g class="fcp-bd">${g}</g>` + T(ax, ay + 7, at, 20, 'font-weight="600"');
    };
    const lp = a => { const [x, y] = pol(cx, cy, 34, a), [ux, uy] = [Math.cos(rad(a)), Math.sin(rad(a))]; return `<g class="fcp-lp" fill="${RED}"><circle cx="${q(x + 5 * ux)}" cy="${q(y + 5 * uy)}" r="4"/><circle cx="${q(x - 5 * ux)}" cy="${q(y - 5 * uy)}" r="4"/></g>`; };
    return {
      svg: SVG(360, 290, T(180, 26, f, 20, 'font-weight="700"') + bs.map(bond).join('') + lps.map(lp).join('') + T(cx, cy + 8, c, 22, 'font-weight="700"') + T(180, 282, 'wedge: towards you · dashes: away · red dots: lone pair', 11, `fill="${MUT}"`)),
      prompt: 'Name the shape of this molecule and give its bond angle.', answer: ans,
      working: `${bs.length} bonding pair${bs.length > 1 ? 's' : ''} and ${lps.length} lone pair${lps.length === 1 ? '' : 's'} around ${c}` + (lps.length ? '; lone pairs repel more, so the shape is named from the atoms only' : ''),
      key: 'vs' + f, v: { f },
    };
  });

  // Organic: a straight backbone of atoms, H filled to valence (C 4, O 2). up = '=O' on that carbon.
  const STEM = ['meth', 'eth', 'prop', 'but'];
  add('Chemistry', 'Sec 4', 'fgroup', 'Organic: homologous series and name', r => {
    const kind = pk(r, ['alkane', 'alkene', 'alcohol', 'carboxylic acid', 'ester']);
    let bb, name, n;
    if (kind === 'ester') { const m = ri(r, 1, 3), k = ri(r, 1, 4 - m); bb = [...Array(m)].map((_, i) => ({ s: 'C', up: i === m - 1 })).concat([{ s: 'O' }], [...Array(k)].map(() => ({ s: 'C' }))); name = `${STEM[k - 1]}yl ${STEM[m - 1]}anoate`; }
    else {
      n = ri(r, kind === 'alkene' ? 2 : 1, 4); bb = [...Array(n)].map((_, i) => ({ s: 'C', up: kind === 'carboxylic acid' && i === n - 1, dbl: kind === 'alkene' && i === 0 }));
      if (kind === 'alcohol' || kind === 'carboxylic acid') bb.push({ s: 'O' });
      name = kind === 'alkane' ? STEM[n - 1] + 'ane' : kind === 'alkene' ? ['', '', 'ethene', 'propene', 'but-1-ene'][n] : kind === 'alcohol' ? ['', 'methanol', 'ethanol', 'propan-1-ol', 'butan-1-ol'][n] : STEM[n - 1] + 'anoic acid';
    }
    const D = 54, x0 = 200 - (bb.length + 1) * D / 2, X = i => x0 + (i + 1) * D, Y0 = 140, atoms = [], bonds = [];
    bb.forEach((a, i) => atoms.push([a.s, X(i), Y0]));
    bb.forEach((a, i) => {
      let used = (i ? (bb[i - 1].dbl ? 2 : 1) : 0) + (i < bb.length - 1 ? (a.dbl ? 2 : 1) : 0);
      if (a.up) { atoms.push(['O', X(i), Y0 - D]); bonds.push([X(i), Y0, X(i), Y0 - D, 2]); used += 2; }
      const free = [!a.up && [X(i), Y0 - D], [X(i), Y0 + D], i === 0 && [X(i) - D, Y0], i === bb.length - 1 && [X(i) + D, Y0]].filter(Boolean);
      for (let k = 0; k < (a.s === 'C' ? 4 : 2) - used; k++) { const [x, y] = a.s === 'O' ? [X(i) + D, Y0] : free[k]; atoms.push(['H', x, y]); bonds.push([X(i), Y0, x, y, 1]); }
      if (i) bonds.push([X(i - 1), Y0, X(i), Y0, bb[i - 1].dbl ? 2 : 1]);
    });
    const ln = ([x1, y1, x2, y2, o]) => { const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L, a = [x1 + 14 * ux, y1 + 14 * uy], b = [x2 - 14 * ux, y2 - 14 * uy]; return (o === 2 ? [-4, 4] : [0]).map(d => `M${q(a[0] - d * uy)} ${q(a[1] + d * ux)}L${q(b[0] - d * uy)} ${q(b[1] + d * ux)}`).join(''); };
    return {
      svg: SVG(400, 260, `<path d="${bonds.map(ln).join('')}" stroke="${INK}" stroke-width="2.5"/>` + atoms.map(([s, x, y]) => T(x, y + 7, s, 20, `class="fcp-at"${s === 'H' ? '' : ' font-weight="700"'}${s === 'O' ? ` fill="${RED}"` : ''}`)).join('')),
      prompt: 'Name the homologous series and this compound.', answer: `${kind}: ${name}`,
      working: { alkane: 'only C–C single bonds', alkene: 'has a C=C double bond', alcohol: 'has the –OH group', 'carboxylic acid': 'has the –COOH group', ester: 'has the –COO– group between two carbon chains' }[kind],
      key: 'og' + name, v: { name },
    };
  });

  // ---- Computing pictures ----
  const BODY = `fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"`, BUB = x => `<circle cx="${x}" cy="70" r="6" ${BODY}/>`;
  const AND = `<path d="M70 30H110A40 40 0 0 1 110 110H70Z" ${BODY}/>`, OR = `<path d="M64 30Q94 70 64 110Q124 110 156 70Q124 30 64 30Z" ${BODY}/>`;
  const io = (x1, x2) => `<path d="M20 50H${x1}M20 90H${x1}M${x2} 70H220" stroke="${INK}" stroke-width="3"/>` + T(12, 55, 'A', 14, 'font-weight="700"') + T(12, 95, 'B', 14, 'font-weight="700"') + T(230, 75, 'Q', 14, 'font-weight="700"');
  const GATES = [
    ['AND gate', 'Q = 1 only when A = 1 and B = 1', io(72, 150) + AND], ['OR gate', 'Q = 1 when A = 1 or B = 1 (or both)', io(76, 156) + OR],
    ['NOT gate', 'Q is the opposite of the input', `<path d="M20 70H80M152 70H220" stroke="${INK}" stroke-width="3"/><path d="M80 38L140 70L80 102Z" ${BODY}/>${BUB(146)}` + T(12, 75, 'A', 14, 'font-weight="700"') + T(230, 75, 'Q', 14, 'font-weight="700"')],
    ['NAND gate', 'NOT AND: Q = 0 only when A = 1 and B = 1', io(72, 162) + AND + BUB(156)], ['NOR gate', 'NOT OR: Q = 1 only when A = 0 and B = 0', io(76, 168) + OR + BUB(162)],
    ['XOR gate', 'exclusive OR: Q = 1 when exactly one input is 1', io(66, 156) + OR + `<path d="M52 30Q82 70 52 110" fill="none" stroke="${INK}" stroke-width="3"/>`],
  ];
  add('Computing', 'Sec 3–4', 'gates', 'Name the logic gate', r => {
    const [name, why, body] = pk(r, GATES);
    return { svg: SVG(240, 140, body), prompt: 'Name this logic gate.', answer: name, working: why, key: 'lg' + name, v: { name } };
  });

  const FS = `fill="#eef1ff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"`;
  const FLOW = [
    ['terminator (start / stop)', 'begins or ends a flowchart', `<rect x="40" y="45" width="160" height="60" rx="30" ${FS}/>`],
    ['process', 'an action or calculation, e.g. total ← total + x', `<rect x="40" y="45" width="160" height="60" ${FS}/>`],
    ['decision', 'a yes/no question; two flow lines leave it', `<path d="M120 20L200 75L120 130L40 75Z" ${FS}/>`],
    ['input / output', 'data in (INPUT) or out (OUTPUT)', `<path d="M64 45H210L176 105H30Z" ${FS}/>`],
    ['flow line', 'shows the order the steps are carried out', `<path d="M40 75H192" stroke="${INK}" stroke-width="3"/><path d="M200 75l-16 -9v18z" fill="${INK}"/>`],
    ['subroutine (predefined process)', 'a call to a procedure or function defined elsewhere', `<rect x="40" y="45" width="160" height="60" ${FS}/><path d="M56 45V105M184 45V105" stroke="${INK}" stroke-width="3"/>`],
  ];
  add('Computing', 'Sec 3–4', 'flowsym', 'Name the flowchart symbol', r => {
    const [name, why, body] = pk(r, FLOW);
    return { svg: SVG(240, 150, body), prompt: 'What does this flowchart symbol stand for?', answer: name, working: why, key: 'fs' + name, v: { name } };
  });

  add('Computing', 'Sec 3–4', 'binary', 'Binary lamps: denary / hex value', r => {
    const v = ri(r, 1, 255), hex = r() < 0.4, bits = v.toString(2).padStart(8, '0');
    let b = T(180, 24, 'lit = 1, unlit = 0', 13, `fill="${MUT}"`);
    [...bits].forEach((d, i) => { const x = 40 + i * 40, on = d === '1'; b += (on ? `<circle cx="${x}" cy="70" r="22" fill="#ffe066" fill-opacity=".45"/>` : '') + `<circle class="fcp-${on ? 'on' : 'off'}" cx="${x}" cy="70" r="15" fill="${on ? '#ffd43b' : '#d5d9e2'}" stroke="${on ? '#b08900' : EDGE}" stroke-width="2.5"/><path d="M${x - 6} 92h12M${x - 5} 98h10" stroke="${MUT}" stroke-width="2.5"/>`; });
    const H = v.toString(16).toUpperCase().padStart(2, '0');
    return {
      svg: SVG(360, 120, b), prompt: `The 8 lamps show a byte. What is its ${hex ? 'hexadecimal' : 'denary'} value?`, answer: hex ? H : String(v),
      working: hex ? `${bits.slice(0, 4)} = ${H[0]}, ${bits.slice(4)} = ${H[1]}` : `${bits} = ${[...bits].map((d, i) => +d * 2 ** (7 - i)).filter(Boolean).join(' + ')} = ${v}`,
      key: 'bi' + v + hex, v: { v },
    };
  });

  const PC = (x, y) => `<rect x="${q(x - 15)}" y="${q(y - 12)}" width="30" height="21" rx="3" fill="#dbe4ff" stroke="${INK}" stroke-width="2"/><path d="M${q(x - 8)} ${q(y + 14)}h16M${q(x)} ${q(y + 9)}v5" stroke="${INK}" stroke-width="2"/>`;
  const TOPO = { bus: 'every device joins one shared cable (the backbone)', star: 'every device connects to one central switch', ring: 'each device connects to the next, making a closed loop', mesh: 'every device connects directly to every other device' };
  add('Computing', 'Sec 3–4', 'topology', 'Name the network topology', r => {
    const t = pk(r, Object.keys(TOPO)), n = ri(r, 4, t === 'mesh' ? 5 : 6), L = `stroke="${INK}" stroke-width="2.5"`;
    const at = i => pol(150, 120, 90, 360 * i / n + (t === 'ring' ? 0 : 20));
    let b = '';
    if (t === 'bus') { const w = 240 / n; b = `<path d="M24 120H276" stroke="${INK}" stroke-width="4"/><path d="M24 110v20M276 110v20" stroke="${INK}" stroke-width="4"/>`; for (let i = 0; i < n; i++) { const x = 30 + w * (i + 0.5), y = i % 2 ? 180 : 60; b += `<path d="M${q(x)} 120V${y}" ${L}/>` + PC(x, y); } }
    else {
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (t === 'mesh' || (t === 'ring' && (j === i + 1 || (i === 0 && j === n - 1)))) b += `<line x1="${q(at(i)[0])}" y1="${q(at(i)[1])}" x2="${q(at(j)[0])}" y2="${q(at(j)[1])}" ${L}/>`;
      if (t === 'star') b += [...Array(n)].map((_, i) => `<line x1="150" y1="120" x2="${q(at(i)[0])}" y2="${q(at(i)[1])}" ${L}/>`).join('') + `<rect x="126" y="108" width="48" height="24" rx="4" fill="#5a6070" stroke="${INK}" stroke-width="2"/><path d="M134 120h32" stroke="#9fe0b0" stroke-width="3" stroke-dasharray="3 3"/>`;
      for (let i = 0; i < n; i++) b += PC(...at(i));
    }
    return { svg: SVG(300, 240, b), prompt: 'Name this network topology.', answer: `${t} topology`, working: TOPO[t], key: 'tp' + t + n, v: { t } };
  });

  add('Computing', 'Sec 4–JC', 'bst', 'Binary tree: traversal order', r => {
    const root = { v: ri(r, 30, 70), d: 0 }, all = [root], order = pk(r, ['pre-order', 'in-order', 'post-order']);
    for (let tries = 0; all.length < 7 && tries < 40; tries++) {
      const v = ri(r, 1, 99);
      let p = root, d = 0;
      while (p && p.v !== v) { const k = v < p.v ? 'l' : 'r'; if (!p[k]) { if (d < 3 && all.length < 7) { p[k] = { v, d: d + 1 }; all.push(p[k]); } break; } p = p[k]; d++; }
    }
    const list = (n, f, out = []) => { if (n) { if (f === 'pre-order') out.push(n); list(n.l, f, out); if (f === 'in-order') out.push(n); list(n.r, f, out); if (f === 'post-order') out.push(n); } return out; };
    list(root, 'in-order').forEach((n, i, a) => { n.x = 180 + (i - (a.length - 1) / 2) * 48; n.y = 40 + n.d * 62; });
    const seq = list(root, order).map(n => n.v);
    let b = '';
    all.forEach(n => ['l', 'r'].forEach(k => { if (n[k]) b += `<line class="fcp-ed" x1="${q(n.x)}" y1="${n.y}" x2="${q(n[k].x)}" y2="${n[k].y}" stroke="${INK}" stroke-width="2.5"/>`; }));
    all.forEach(n => { b += `<circle class="fcp-nd" data-v="${n.v}" cx="${q(n.x)}" cy="${n.y}" r="19" fill="#eef1ff" stroke="${BLUE}" stroke-width="2.5"/>` + T(n.x, n.y + 6, n.v, 16, 'font-weight="700"'); });
    return {
      svg: SVG(360, 250, b), prompt: `Write down the ${order} traversal of this binary tree.`, answer: seq.join(', '),
      working: { 'pre-order': 'visit the node, then its left subtree, then its right subtree', 'in-order': 'left subtree, then the node, then the right subtree (a search tree comes out in order)', 'post-order': 'left subtree, then right subtree, then the node' }[order],
      key: 'bst' + order + list(root, 'pre-order').map(n => n.v).join(), v: { order },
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
          f.innerHTML = `<p>${s.bankCount >= 1000 ? '1000 or more' : s.bankCount} question${s.bankCount === 1 ? '' : 's'} in your bank. Each card shows the question; flip for the answer.</p>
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
