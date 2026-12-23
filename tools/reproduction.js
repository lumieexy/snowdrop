// Human reproduction (Sec 1/2 Science). Flat schematic drawings with soft fills, no people. The only sexual wording
// is the syllabus line: sperm are released into the vagina. Tabs: Organs (tap a part, or label it yourself), Menstrual
// cycle (a 28-day bar to drag), Fertilisation (five steps, with the organ named at each). A quiz on these three tabs only.
(TT => {
  const CSS = `
    .rp-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0}
    .rp-btn{min-height:44px;min-width:44px;padding:8px 14px;border-radius:12px;border:2px solid var(--line,#cdd3e0);background:var(--soft,#f2f4f9);color:var(--ink,#14161f);font:700 15px Nunito,sans-serif;cursor:pointer}
    .rp-btn[aria-pressed="true"]{background:var(--ink,#14161f);color:var(--bg,#fff)}
    .rp-svg{width:100%;max-width:640px;height:auto;display:block;color:var(--ink,#14161f)}
    .rp-svg .rp-o{stroke:currentColor;stroke-width:2.2;fill:none}
    .rp-svg [data-k]{cursor:pointer}
    .rp-svg [data-k]:focus{outline:3px solid var(--blue,#2f54eb);outline-offset:2px}
    .rp-svg .rp-hit{fill:none;stroke:transparent;stroke-width:16px;pointer-events:stroke}
    .rp-svg .rp-lab{font:600 14px Nunito,sans-serif;fill:currentColor;pointer-events:none}
    .rp-svg .rp-lead{stroke:currentColor;stroke-width:1.2;pointer-events:none}
    .rp-svg .rp-dot{fill:currentColor;pointer-events:none}
    @media (max-width:820px){.rp-svg .rp-lab{font-size:21px}}
    .rp-day{display:block;box-sizing:border-box;width:100%;max-width:100%;margin:0;accent-color:var(--blue,#2f54eb);min-height:44px}
    .rp-info{min-height:3em;font-size:16px;line-height:1.5}
    .rp-step{padding:10px 12px;border-radius:12px;border:2px solid var(--line,#cdd3e0);margin:6px 0;list-style:none}
    .rp-step.on{border-color:var(--blue,#2f54eb)}
    .rp-chip{min-height:44px;padding:8px 12px;border-radius:12px;border:2px solid var(--line,#cdd3e0);background:var(--soft,#f2f4f9);color:var(--ink,#14161f);font:700 14px Nunito,sans-serif;cursor:pointer;margin:4px}
    .rp-chip[aria-pressed="true"]{outline:3px solid var(--blue,#2f54eb)}
    .rp-chip.done{text-decoration:line-through;opacity:.6}
    .rp-ok{color:var(--ok,#0a8754);font-weight:700}
    .rp-bad{color:var(--bad,#c92a2a);font-weight:700}
  `;
  let styled = false;
  const style = () => { if (styled) return; styled = true; const s = document.createElement('style'); s.id = 'rp-css'; s.textContent = CSS; document.head.append(s); };
  const reduced = () => (TT.geoStill ? TT.geoStill() : false);
  const esc = s => (TT.esc ? TT.esc(s) : String(s));

  // Soft fills so the parts can be told apart.
  const C = { ovary: '#fbe3b5', tube: '#f7e6d0', muscle: '#efb9b9', lumen: '#fff7f7', lining: '#e0646c', cervix: '#e9cdea',
    vagina: '#e9d2e4', egg: '#f4c430', embryo: '#6fb27a', sperm: 'var(--blue,#2f54eb)', testis: '#cfe3f6', scrotum: '#f7e3c4',
    penis: '#f2cdb4', prostate: '#d9ecc9' };

  // Female shapes, drawn in a 520 x 330 frame. Left and right oviducts are one shape mirrored about x = 260.
  const UTERUS = 'M260 98 C318 98 326 150 300 186 C292 198 284 206 278 212 L242 212 C236 206 228 198 220 186 C194 150 202 98 260 98 Z';
  const CAV = 'M260 118 C300 118 306 152 288 178 C282 188 274 196 270 200 L250 200 C246 196 238 188 232 178 C214 152 220 118 260 118 Z';
  const TUBE = 'M230 113 C200 96 162 116 157 147 Q168 172 182 151 C186 130 206 118 230 113 Z';
  const VAGINA = 'M249 232 C248 258 240 282 238 304 Q260 316 282 304 C280 282 272 258 271 232 Z';
  // A narrow channel through the muscle wall and lining, from the top corner of the uterus into the cavity.
  const CHANNEL = 'M226 112 Q234 117 240 126';

  // Geometry helpers for the checks: flatten the outlines to points, then test a point against them.
  const flat = d => {
    const t = d.match(/[MLCQZ]|-?\d*\.?\d+/g), pts = []; let i = 0, cmd = null, x = 0, y = 0;
    while (i < t.length) {
      if (/[A-Za-z]/.test(t[i])) { cmd = t[i++]; if (cmd === 'Z') continue; continue; }
      if (cmd === 'M' || cmd === 'L') { x = +t[i++]; y = +t[i++]; pts.push([x, y]); if (cmd === 'M') cmd = 'L'; }
      else if (cmd === 'C') {
        const [x1, y1, x2, y2, x3, y3] = [+t[i++], +t[i++], +t[i++], +t[i++], +t[i++], +t[i++]];
        for (let k = 1; k <= 16; k++) { const u = k / 16, v = 1 - u; pts.push([v * v * v * x + 3 * v * v * u * x1 + 3 * v * u * u * x2 + u * u * u * x3, v * v * v * y + 3 * v * v * u * y1 + 3 * v * u * u * y2 + u * u * u * y3]); }
        x = x3; y = y3;
      } else if (cmd === 'Q') {
        const [x1, y1, x2, y2] = [+t[i++], +t[i++], +t[i++], +t[i++]];
        for (let k = 1; k <= 16; k++) { const u = k / 16, v = 1 - u; pts.push([v * v * x + 2 * v * u * x1 + u * u * x2, v * v * y + 2 * v * u * y1 + u * u * y2]); }
        x = x2; y = y2;
      } else i++;
    }
    return pts;
  };
  const POLY = { tube: flat(TUBE), cav: flat(CAV), uterus: flat(UTERUS), vagina: flat(VAGINA), channel: flat(CHANNEL) };
  const inPoly = (pts, x, y) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
  const nearPoly = (pts, x, y, r) => pts.some(([px, py]) => Math.hypot(px - x, py - y) <= r);
  // The tract inside the body: the cavity, the channel, the oviduct, and (for the sperm only) the cervix and vagina.
  const inTract = (name, x, y) => {
    if (name === 'cervix') return x >= 246 && x <= 274 && y >= 198 && y <= 234;
    if (name === 'channel') return nearPoly(POLY.channel, x, y, 4);
    return inPoly(POLY[name], x, y);
  };

  // Body without labels. parts = true wraps each organ in a tappable group (index k matches the list).
  const femaleBody = (lw, parts) => {
    const grp = (k, name, inner) => (parts ? `<g data-k="${k}" tabindex="0" role="button" aria-label="${esc(name)}">${inner}</g>` : `<g>${inner}</g>`);
    const tube = `<path class="rp-o" style="fill:${C.tube}" d="${TUBE}"/>`;
    return [
      grp(0, 'Ovary', `<g style="fill:${C.ovary}" class="rp-o"><ellipse cx="188" cy="190" rx="24" ry="16"/><ellipse cx="332" cy="190" rx="24" ry="16"/></g>`),
      grp(1, 'Oviduct', `${tube}<g transform="translate(520 0) scale(-1 1)">${tube}</g>`),
      grp(2, 'Uterus', `<path class="rp-o" style="fill:${C.muscle}" d="${UTERUS}"/>`
        + `<path style="fill:${C.lumen}" d="${CAV}"/>`
        + `<clipPath id="rp-cav"><path d="${CAV}"/></clipPath>`
        + `<path clip-path="url(#rp-cav)" d="${CAV}" style="fill:none;stroke:${C.lining};stroke-width:${(lw * 2).toFixed(2)}"/>`
        + `<path class="rp-o" d="${CAV}" style="fill:none;stroke-width:1.2"/>`
        // The channel at each top corner: a pale tube drawn through the wall and lining.
        + `<path d="${CHANNEL}" style="fill:none;stroke:#b86f6f;stroke-width:9"/><path d="${CHANNEL}" style="fill:none;stroke:${C.lumen};stroke-width:6"/>`
        + `<g transform="translate(520 0) scale(-1 1)"><path d="${CHANNEL}" style="fill:none;stroke:#b86f6f;stroke-width:9"/><path d="${CHANNEL}" style="fill:none;stroke:${C.lumen};stroke-width:6"/></g>`),
      grp(3, 'Cervix', `<rect class="rp-o" style="fill:${C.cervix}" x="246" y="198" width="28" height="36" rx="6"/>`),
      grp(4, 'Vagina', `<path class="rp-o" style="fill:${C.vagina}" d="${VAGINA}"/>`)
    ].join('');
  };

  // Male side view. The urethra runs from the bladder, through the prostate, along the penis to the tip.
  const URETHRA = 'M146 121 C176 138 196 150 222 158 L404 160';
  const DUCT = 'M258 204 C242 190 232 176 226 166';
  const maleBody = parts => {
    const grp = (k, name, inner, hit) => (parts ? `<g data-k="${k}" tabindex="0" role="button" aria-label="${esc(name)}">${inner}${hit || ''}</g>` : `<g>${inner}</g>`);
    return `<g style="opacity:.45"><ellipse cx="120" cy="96" rx="46" ry="30" style="fill:none;stroke:currentColor;stroke-width:1.6;stroke-dasharray:4 4"/></g>`
      + grp(4, 'Penis', `<rect class="rp-o" style="fill:${C.penis}" x="230" y="144" width="174" height="32" rx="16"/>`)
      + grp(1, 'Scrotum', `<path class="rp-o" style="fill:${C.scrotum}" d="M232 176 C214 210 222 254 262 258 C300 256 306 214 292 176 Z"/>`)
      + grp(0, 'Testis', `<ellipse class="rp-o" style="fill:${C.testis}" cx="262" cy="226" rx="14" ry="22"/>`)
      + grp(2, 'Sperm duct', `<path class="rp-o" style="fill:none;stroke-width:5" d="${DUCT}"/>`, `<path class="rp-hit" d="${DUCT}"/>`)
      + grp(3, 'Prostate gland', `<ellipse class="rp-o" style="fill:${C.prostate}" cx="222" cy="156" rx="24" ry="15"/>`)
      + grp(5, 'Urethra', `<path class="rp-o" style="fill:none;stroke-width:3.5" d="${URETHRA}"/>`, `<path class="rp-hit" d="${URETHRA}"/>`);
  };

  // Labels: text, then a leader from (sx, sy) to the part at (px, py), ending in a dot on the part.
  const FEMALE = [
    { n: 'Ovary', job: 'Makes and stores the eggs. An egg is released from one ovary about once a cycle.', lines: ['Ovary'], x: 8, y: 200, sx: 100, sy: 200, px: 186, py: 190 },
    { n: 'Oviduct (fallopian tube)', job: 'Carries the egg from the ovary to the uterus. Fertilisation usually happens here.', lines: ['Oviduct', '(fallopian tube)'], x: 8, y: 62, sx: 150, sy: 110, px: 200, py: 112 },
    { n: 'Uterus (womb)', job: 'A muscular bag where a baby grows. Its lining thickens each cycle and breaks down if no embryo implants.', lines: ['Uterus', '(womb)'], x: 260, y: 34, a: 'middle', sx: 260, sy: 72, px: 260, py: 108 },
    { n: 'Cervix', job: 'The narrow neck at the bottom of the uterus. It lets sperm pass in and a baby pass out.', lines: ['Cervix'], x: 512, y: 232, a: 'end', sx: 430, sy: 228, px: 268, py: 224 },
    { n: 'Vagina', job: 'A muscular tube from the cervix to outside the body. Sperm are released into the vagina.', lines: ['Vagina'], x: 512, y: 292, a: 'end', sx: 430, sy: 288, px: 256, py: 270 }
  ];
  const MALE = [
    { n: 'Testis', job: 'Makes sperm. The body has two testes; this side view shows one.', lines: ['Testis'], x: 8, y: 300, sx: 96, sy: 296, px: 256, py: 236 },
    { n: 'Scrotum', job: 'A sac outside the body that keeps the testes a little cooler than the body, which sperm need.', lines: ['Scrotum'], x: 8, y: 262, sx: 100, sy: 258, px: 240, py: 240 },
    { n: 'Sperm duct', job: 'Carries sperm from the testis up and over to the urethra, where it joins at the prostate gland.', lines: ['Sperm duct'], x: 8, y: 210, sx: 150, sy: 204, px: 246, py: 193 },
    { n: 'Prostate gland', job: 'Adds a fluid to the sperm. The fluid helps sperm move and survive.', lines: ['Prostate gland'], x: 8, y: 176, sx: 112, sy: 190, px: 206, py: 164 },
    { n: 'Penis', job: 'The organ that carries the urethra out of the body. Sperm are released into the vagina from here.', lines: ['Penis'], x: 512, y: 112, a: 'end', sx: 440, sy: 118, px: 340, py: 150 },
    { n: 'Urethra', job: 'The tube that carries sperm (and urine, at other times) out of the body, through the penis.', lines: ['Urethra'], x: 512, y: 232, a: 'end', sx: 440, sy: 236, px: 360, py: 160 }
  ];
  const BLADDER = { lines: ['bladder', '(not a reproductive organ)'], x: 8, y: 24, sx: 120, sy: 60, px: 120, py: 80 };

  // Point-in-part tests for the checks: exact for the ellipses and rectangles, a bounding box for the curved outlines.
  const ell = (cx, cy, rx, ry) => (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
  const box = (x0, y0, x1, y1) => (x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1;
  const INSIDE = {
    'Ovary': ell(188, 190, 24, 16), 'Oviduct (fallopian tube)': box(157, 96, 230, 172), 'Uterus (womb)': box(194, 98, 326, 212),
    'Cervix': box(246, 198, 274, 234), 'Vagina': box(238, 232, 282, 316),
    'Testis': ell(262, 226, 14, 22), 'Scrotum': box(214, 176, 306, 258), 'Sperm duct': box(226, 166, 258, 204),
    'Prostate gland': ell(222, 156, 24, 15), 'Penis': box(230, 144, 404, 176), 'Urethra': box(146, 121, 404, 160)
  };
  TT.rpLeaders = {
    female: FEMALE.map(p => ({ n: p.n, px: p.px, py: p.py, inside: INSIDE[p.n] })),
    male: MALE.map(p => ({ n: p.n, px: p.px, py: p.py, inside: INSIDE[p.n] }))
  };

  const labelSvg = s => {
    const tl = s.lines.map((t, i) => `<tspan x="${s.x}" dy="${i ? '1.3em' : '0'}">${esc(t)}</tspan>`).join('');
    return `<text class="rp-lab" x="${s.x}" y="${s.y}" text-anchor="${s.a || 'start'}">${tl}</text>`
      + `<line class="rp-lead" x1="${s.sx}" y1="${s.sy}" x2="${s.px}" y2="${s.py}"/><circle class="rp-dot" cx="${s.px}" cy="${s.py}" r="3"/>`;
  };

  // Organs picture. hidden: indexes whose labels are hidden (quiz mode).
  const organPic = (sex, hidden) => {
    const female = sex === 'female';
    const labs = (female ? FEMALE : MALE).map((s, i) => (hidden && hidden.has(i) ? '' : labelSvg(s))).join('');
    const label = female ? 'Female reproductive organs, front view' : 'Male reproductive organs, schematic side view';
    return `<svg class="rp-svg" viewBox="0 0 520 330" role="img" aria-label="${esc(label)}">`
      + (female ? femaleBody(6, true) : maleBody(true)) + (female ? '' : labelSvg(BLADDER)) + labs + '</svg>';
  };

  // Menstrual cycle: lining thickness is a stroke width in the drawing; only words are shown.
  const liningW = d => (d <= 5 ? 9 - (d - 1) * 1.75 : d <= 13 ? 2 + (d - 5) * 0.875 : d <= 25 ? 9.5 + Math.min(d - 14, 11) / 11 : Math.max(0, 10.5 - (d - 25) * 2));
  const liningWord = d => (d <= 5 ? 'breaking down' : d <= 13 ? 'building up' : d <= 25 ? 'thick' : 'breaking down');
  // The egg: growing in the ovary to day 13, leaving it on day 14, moving along the oviduct on 15, gone after 16.
  const eggAtDay = d => (d <= 13 ? { x: 188, y: 190, r: 3 + (d - 1) * 4 / 12, op: 1 }
    : d === 14 ? { x: 176, y: 168, r: 6.5, op: 1 } : d === 15 ? { x: 202, y: 112, r: 6.5, op: 1 }
    : d === 16 ? { x: 216, y: 114, r: 6, op: 0.5 } : null);
  const eggSvg = (x, y, r, op) => `<circle cx="${x}" cy="${y}" r="${r.toFixed(1)}" style="fill:${C.egg};stroke:var(--ink,#14161f);stroke-width:1;opacity:${op}"/>`;
  const cycleSvg = d => {
    const e = eggAtDay(d), w = liningWord(d);
    const pieces = d <= 5 ? [[255, 250], [264, 268], [250, 286], [262, 300]].map(([x, y]) =>
      `<ellipse cx="${x}" cy="${y}" rx="4" ry="2.6" style="fill:${C.lining};opacity:${d <= 3 ? 1 : 0.5}"/>`).join('') : '';
    return `<svg class="rp-svg" viewBox="0 0 520 330" role="img" aria-label="Day ${d}. Lining: ${w}.">`
      + femaleBody(liningW(d), false) + (e ? eggSvg(e.x, e.y, e.r, e.op) : '') + pieces
      + labelSvg(FEMALE[0]) + labelSvg(FEMALE[1])
      + labelSvg({ lines: ['Uterus lining:', w], x: 260, y: 34, a: 'middle', sx: 260, sy: 72, px: 260, py: 118 }) + '</svg>';
  };
  const cyclePhase = d => (d <= 5 ? 'Days 1 to 5: the lining breaks down and leaves the body through the cervix and vagina. This is menstruation.'
    : d <= 13 ? 'Days 6 to 13: the lining builds up again, and an egg grows in the ovary.'
    : d === 14 ? 'Day 14: ovulation. The egg is just leaving the ovary into the funnel of the oviduct.'
    : d === 15 ? 'Day 15: the egg moves slowly along the oviduct. The lining is thick and ready.'
    : d === 16 ? 'Day 16: an unfertilised egg lives about a day, so it is no longer there.'
    : d <= 25 ? 'The lining stays thick and ready. Oestrogen and progesterone keep it that way.'
    : 'From about day 26 the lining starts to break down, as oestrogen and progesterone fall. If no embryo implants, day 1 begins again.');

  // Fertilisation: five states of the drawing, animated between them. Coordinates are in the female frame.
  const FSTEPS = [
    { label: '1. Egg released: ovary', text: 'An egg leaves the ovary and enters the funnel of the oviduct.' },
    { label: '2. Egg travels: oviduct', text: 'The egg moves into the wide outer part of the oviduct. Sperm, released into the vagina, swim up towards it.' },
    { label: '3. Fertilisation: oviduct', text: 'Several sperm reach the oviduct. One joins the egg in its outer third: the sperm nucleus and the egg nucleus join.' },
    { label: '4. Fertilised egg divides: oviduct, then uterus', text: 'The fertilised egg divides: 1, 2, 4 cells, then a ball of cells. It moves on towards the uterus.' },
    { label: '5. Implantation: uterus', text: 'The ball of cells sinks into the thick lining of the uterus, where it can grow.' }
  ];
  const FST = [
    { egg: [188, 190, 1], ball: [0, 0], sp: [0, 0, 0, 0, 0], spop: 0, lw: 6, ce: 1, head: [1, 0], row: 0 },
    { egg: [178, 128, 1], ball: [0, 0], sp: [0, 0.02, 0.04, 0.06, 0.08], spop: 1, lw: 6, ce: 1, head: [1, 0], row: 0 },
    { egg: [182, 128, 1], ball: [0, 0], sp: [1, 0.86, 0.76, 0.66, 0.56], spop: 1, lw: 6, ce: 1, head: [1, 1], row: 0 },
    { egg: [182, 128, 0], ball: [0.5, 1], sp: [1, 0.86, 0.76, 0.66, 0.56], spop: 0, lw: 6, ce: 0, head: [1, 0], row: 1 },
    { egg: [182, 128, 0], ball: [1, 1], sp: [1, 0.86, 0.76, 0.66, 0.56], spop: 0, lw: 10, ce: 0, head: [1, 0], row: 0 }
  ];
  // Sperm swim along these points: vagina, cervix, uterus, oviduct. u = 0 is the vagina, u = 1 the joining point.
  const SP_PATH = [[256, 262], [258, 240], [258, 206], [250, 184], [246, 150], [240, 128], [233, 118], [226, 112], [200, 114], [182, 128]];
  // The embryo goes from the oviduct, through the channel, into the cavity and sinks into the lining.
  const BALL_PATH = [[182, 128], [200, 114], [226, 112], [233, 118], [240, 126], [252, 124]];
  const polyAt = (path, u) => {
    const f = Math.max(0, Math.min(1, u)) * (path.length - 1), i = Math.min(Math.floor(f), path.length - 2), k = f - i;
    return [path[i][0] + (path[i + 1][0] - path[i][0]) * k, path[i][1] + (path[i + 1][1] - path[i][1]) * k];
  };
  const ballPos = u => polyAt(BALL_PATH, u);
  const spPos = u => {
    const f = Math.max(0, Math.min(1, u)) * (SP_PATH.length - 1), i = Math.min(Math.floor(f), SP_PATH.length - 2), k = f - i;
    return [SP_PATH[i][0] + (SP_PATH[i + 1][0] - SP_PATH[i][0]) * k, SP_PATH[i][1] + (SP_PATH[i + 1][1] - SP_PATH[i][1]) * k];
  };
  const mix = (a, b, e) => (Array.isArray(a) ? a.map((v, i) => mix(v, b[i], e)) : a + (b - a) * e);
  const ease = t => t * t * (3 - 2 * t);
  const fertState = pos => {
    const i = Math.min(Math.floor(pos), FST.length - 2), f = pos - i, A = FST[i], B = FST[i + 1], e = ease(f), out = {};
    for (const k of Object.keys(A)) out[k] = mix(A[k], B[k], e);
    return out;
  };
  const sperm = (x, y, op) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" opacity="${op.toFixed(3)}"><path d="M0 3 Q-2 10 0 17" style="fill:none;stroke:${C.sperm};stroke-width:1.6"/><circle r="3.2" style="fill:${C.sperm}"/></g>`;
  // A ball of cells: several cells packed together, size set by R.
  const ballCells = (cx, cy, R, op) => {
    const offs = [[0, 0], [-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5], [0, -0.95], [0, 0.95]];
    return `<g opacity="${op.toFixed(3)}">${offs.map(([dx, dy]) => `<circle cx="${(cx + dx * R * 0.62).toFixed(1)}" cy="${(cy + dy * R * 0.62).toFixed(1)}" r="${(R * 0.42).toFixed(1)}" style="fill:${C.embryo}"/>`).join('')}</g>`;
  };
  const cellStage = (n, cx, cy) => {
    if (n === 0) return `<circle cx="${cx}" cy="${cy}" r="12" style="fill:${C.embryo}"/>`;
    if (n === 1) return `<circle cx="${cx - 8}" cy="${cy}" r="8.5" style="fill:${C.embryo}"/><circle cx="${cx + 8}" cy="${cy}" r="8.5" style="fill:${C.embryo}"/>`;
    if (n === 2) return [[-7, -7], [7, -7], [-7, 7], [7, 7]].map(([dx, dy]) => `<circle cx="${cx + dx}" cy="${cy + dy}" r="6.2" style="fill:${C.embryo}"/>`).join('');
    return ballCells(cx, cy, 12, 1);
  };
  // Close-up at the left: the egg and sperm nucleus joining (steps 2 and 3), then the cell stages (step 4).
  const closeUp = S => {
    const hx = 148 + (88 - 148) * S.head[0], hy = 66 + (128 - 66) * S.head[0];
    // The frame and egg show only while the close-up is in use (steps 1 to 3); the cell row replaces them in step 4.
    const frame = S.ce * (1 - S.row);
    const stages = [[26, 1, '1'], [66, 2, '2'], [106, 3, '4'], [146, 4, 'ball']];
    return `<g opacity="${frame.toFixed(3)}">`
      + `<circle cx="84" cy="150" r="58" style="fill:#fdf7fa;stroke:var(--ink,#14161f);stroke-width:1.5"/>`
      + `<circle cx="84" cy="150" r="50" style="fill:${C.egg};opacity:${S.ce.toFixed(3)}"/>`
      + `<circle cx="84" cy="150" r="14" style="fill:#e8a317;opacity:${S.ce.toFixed(3)}"/>`
      + `<text class="rp-lab" x="84" y="232" text-anchor="middle">Close-up</text></g>`
      + `<g opacity="${(S.head[1] * frame).toFixed(3)}" transform="translate(${hx.toFixed(1)} ${hy.toFixed(1)})"><circle r="7" style="fill:${C.sperm}"/><circle r="2.6" style="fill:#fff;opacity:.7"/></g>`
      + `<g opacity="${S.row.toFixed(3)}">${stages.map(([cx, n, lab]) => cellStage(n - 1, cx, 150) + `<text class="rp-lab" x="${cx}" y="190" text-anchor="middle">${lab}</text>`).join('')}</g>`;
  };
  const fertSvg = S => {
    const sp = S.sp.map(u => { const [x, y] = spPos(u); return sperm(x, y, S.spop); }).join('');
    const egg = S.egg[2] > 0.01 ? eggSvg(S.egg[0], S.egg[1], 6.5, S.egg[2].toFixed(3)) : '';
    const [bx, by] = ballPos(S.ball[0]);
    const ball = S.ball[1] > 0.01 ? ballCells(bx, by, 9, S.ball[1]) : '';
    return `<svg class="rp-svg" viewBox="0 0 470 330" role="img" aria-label="Fertilisation, animated">`
      + `<g transform="translate(40 0)">${femaleBody(S.lw, false)}${sp}${egg}${ball}</g>${closeUp(S)}</svg>`;
  };

  // Quiz questions: Easy, Medium and Hard, 8 each, on these three tabs only. a = index of the right answer.
  const BANK = {
    easy: [
      { q: 'Which organ makes the eggs?', o: ['Ovary', 'Uterus', 'Vagina', 'Testis'], a: 0, why: 'The ovaries make and store the eggs.' },
      { q: 'Which organ is the womb, where a baby grows?', o: ['Oviduct', 'Uterus', 'Cervix', 'Scrotum'], a: 1, why: 'The uterus is the muscular bag where an embryo grows.' },
      { q: 'What do we call the monthly breakdown and loss of the uterus lining?', o: ['Ovulation', 'Menstruation', 'Implantation', 'Fertilisation'], a: 1, why: 'Menstruation is when the lining breaks down and leaves the body (days 1 to 5).' },
      { q: 'Where does fertilisation usually happen?', o: ['In the vagina', 'In the oviduct', 'In the scrotum', 'In the bladder'], a: 1, why: 'The egg is joined by a sperm in the oviduct (fallopian tube).' },
      { q: 'Which organ makes sperm?', o: ['Prostate gland', 'Testis', 'Penis', 'Urethra'], a: 1, why: 'The testes make sperm. There are two of them.' },
      { q: 'Which tube carries sperm from the testis?', o: ['Sperm duct', 'Oviduct', 'Cervix', 'Ovary'], a: 0, why: 'The sperm duct carries sperm from each testis towards the urethra.' },
      { q: 'Which sac holds the testes outside the body?', o: ['Scrotum', 'Uterus', 'Vagina', 'Cervix'], a: 0, why: 'The scrotum keeps the testes a little cooler than the body.' },
      { q: 'What is the narrow neck at the bottom of the uterus called?', o: ['Cervix', 'Urethra', 'Oviduct', 'Prostate'], a: 0, why: 'The cervix is the narrow neck at the bottom of the uterus.' }
    ],
    medium: [
      { q: 'In a 28-day cycle, about which day does ovulation usually happen?', o: ['Day 3', 'Day 9', 'Day 14', 'Day 28'], a: 2, why: 'Ovulation happens about day 14, when the egg leaves the ovary.' },
      { q: 'Why does the lining stay thick from about day 15?', o: ['It is ready for an embryo to implant', 'It is pushed out by the egg', 'It fills the oviduct', 'It makes sperm'], a: 0, why: 'A thick lining is ready for an embryo. If none implants, it breaks down.' },
      { q: 'Which days does the fertile window usually cover?', o: ['Days 1 to 5', 'About days 11 to 16', 'Days 20 to 28', 'Days 26 to 28'], a: 1, why: 'The fertile window is about days 11 to 16 in a 28-day cycle.' },
      { q: 'The lining builds up again between which days?', o: ['Days 1 to 5', 'Days 6 to 13', 'Days 20 to 28', 'Day 14 only'], a: 1, why: 'The lining builds up from about day 6 to day 13.' },
      { q: 'What is the fertilised egg called once it starts dividing?', o: ['Embryo', 'Sperm', 'Ovum only', 'Testis'], a: 0, why: 'The fertilised egg divides and becomes an embryo.' },
      { q: 'Where does the embryo implant?', o: ['In the lining of the uterus', 'In the scrotum', 'In the urethra', 'In the vagina only'], a: 0, why: 'The embryo implants in the uterus lining, where it can grow.' },
      { q: 'Why does a child have half its genetic information from each parent?', o: ['One sperm and one egg each give half', 'The egg gives all of it', 'The sperm gives all of it', 'The uterus adds it'], a: 0, why: 'One sperm and one egg each give half of the genetic information.' },
      { q: 'Which gland adds fluid to the sperm to help them move?', o: ['Prostate gland', 'Ovary', 'Cervix', 'Oviduct'], a: 0, why: 'The prostate gland adds fluid that helps sperm move and survive.' }
    ],
    hard: [
      { q: 'If no embryo implants, what happens to the lining at the end of the cycle?', o: ['It breaks down, and day 1 begins again', 'It gets thicker', 'It moves to the ovary', 'It becomes an egg'], a: 0, why: 'The lining breaks down and is lost, and the next cycle starts at day 1.' },
      { q: 'Why is the scrotum outside the body?', o: ['Sperm need a temperature a little cooler than the body', 'It holds the egg', 'It protects the uterus', 'It makes the sperm faster'], a: 0, why: 'Sperm are made best at a slightly cooler temperature, so the scrotum holds the testes outside.' },
      { q: 'If an oviduct is blocked on one side, what happens to an egg from that ovary?', o: ['It cannot reach the uterus, so fertilisation is less likely on that side', 'It goes straight to the testis', 'It is made into sperm', 'It implants in the vagina'], a: 0, why: 'The egg needs the oviduct to reach the uterus and meet a sperm.' },
      { q: 'What is the name of the fertilised egg before it divides?', o: ['Zygote', 'Sperm', 'Urethra', 'Prostate'], a: 0, why: 'A fertilised egg is called a zygote before it divides into an embryo.' },
      { q: 'The sperm are released into the vagina. Which organ do they travel through next?', o: ['The cervix, then the uterus', 'The scrotum', 'The ovary', 'The prostate'], a: 0, why: 'Sperm pass through the cervix into the uterus, then up to the oviduct.' },
      { q: 'Why can a cycle be shorter or longer than 28 days?', o: ['Real cycles vary from person to person', 'The ovary stops working', 'The egg is faster', 'The sperm is slower'], a: 0, why: 'Cycle length varies from person to person.' },
      { q: 'Which organ does the urethra run through in the male?', o: ['The penis', 'The scrotum', 'The testis', 'The uterus'], a: 0, why: 'The urethra runs through the penis. Sperm (and urine at other times) leave by it.' },
      { q: 'Where does the embryo get its blood supply once it has implanted?', o: ['From the lining of the uterus', 'From the oviduct', 'From the scrotum', 'From the ovary only'], a: 0, why: 'Once implanted, the embryo grows in the uterus lining, which supplies it.' }
    ]
  };
  TT.rpBank = BANK;
  // Exposed for the checks: the egg, the lining, and the joining point.
  TT.rpCycle = { egg: eggAtDay, lining: liningW, word: liningWord, ovary: { x: 188, y: 190 } };
  TT.rpFert = { states: FST, joinPoint: spPos(1), funnel: { x: 170, y: 150 }, uterusCorner: { x: 230, y: 113 }, spPos, ballPos };
  // Inside-the-tract checks: the sperm may also use the cervix and vagina; the ball may not.
  TT.rpInside = { sperm: (x, y) => ['cav', 'channel', 'tube', 'cervix', 'vagina'].some(n => inTract(n, x, y)),
    ball: (x, y) => ['cav', 'channel', 'tube'].some(n => inTract(n, x, y)) };

  TT.tools = TT.tools || {};
  // Hormones (simple model, levels on a 0 to 100 scale). Only oestrogen, progesterone and the lining are modelled here.
  // The lining is the same data as the Menstrual cycle tab (liningW), so the two tabs can never disagree.
  const oestrogen = d => 10 + 84 * Math.exp(-((d - 12) ** 2) / 18) + 40 * Math.exp(-((d - 21) ** 2) / 12.5);
  const progNormal = d => (d < 14 ? 5 : 5 + 85 * Math.exp(-((d - 21) ** 2) / 18));
  // Egg fertilised: nothing changes before day 21; from day 21 progesterone stays high.
  const progesterone = (d, fert) => (fert && d >= 21 ? Math.max(progNormal(d), progNormal(21)) : progNormal(d));
  // Lining: the cycle tab's thickness, scaled to this chart. Fertilised: from day 21 it stays thick.
  const lining = (d, fert) => 9 * liningW(fert && d >= 21 ? 21 : d);
  const hormonePhase = (d, fert) => {
    if (d <= 5) return 'Period: oestrogen and progesterone are low, so the lining breaks down and leaves the body.';
    if (d <= 13) return 'Oestrogen rises and makes the lining grow thick again.';
    if (d === 14) return 'Ovulation: an egg is released. Oestrogen has peaked and keeps the lining thick.';
    if (d <= 20) return 'After ovulation, progesterone rises. It keeps the lining thick and ready for an egg.';
    if (d === 21) return fert ? 'Oestrogen has a second, smaller rise and progesterone peaks. Fertilised: both stay high, so the lining is kept.' : 'Oestrogen has a second, smaller rise and progesterone peaks. Both keep the lining thick.';
    if (d <= 25) return fert ? 'Progesterone stays high and keeps the lining thick. No period.' : 'Progesterone keeps the lining thick.';
    return fert ? 'Progesterone stays high and keeps the lining. No period.' : 'Oestrogen and progesterone fall, so the lining is no longer kept and breaks down.';
  };
  const hormoneSvg = (d, fert) => {
    const X = v => 60 + (v - 1) * 420 / 27, Y = v => 250 - v * 2.2;
    const curve = f => Array.from({ length: 28 }, (_, i) => `${X(i + 1).toFixed(1)} ${Y(f(i + 1)).toFixed(1)}`);
    const series = [['#1c7ed6', curve(d2 => oestrogen(d2))], ['#e8590c', curve(d2 => progesterone(d2, fert))], ['#2b8a3e', curve(d2 => lining(d2, fert))]];
    const dots = [oestrogen(d), progesterone(d, fert), lining(d, fert)];
    return `<svg class="rp-svg" viewBox="0 0 520 300" role="img" aria-label="Hormone levels and lining thickness for day ${d}, egg ${fert ? 'fertilised' : 'not fertilised'}">
      <path d="M60 30 V250 H480" style="fill:none;stroke:currentColor;stroke-width:2"/>
      <text transform="translate(16 140) rotate(-90)" text-anchor="middle" style="font:700 13px Nunito,sans-serif;fill:currentColor">level (simple model)</text>
      <line x1="${X(14)}" y1="30" x2="${X(14)}" y2="250" style="stroke:currentColor;stroke-dasharray:5 5;opacity:.5"/>
      <text x="${X(14) + 6}" y="44" style="font:700 13px Nunito,sans-serif;fill:currentColor">ovulation</text>
      ${series.map(([c, pts]) => `<polyline points="${pts.join(' ')}" style="fill:none;stroke:${c};stroke-width:3"/>`).join('')}
      <line x1="${X(d)}" y1="30" x2="${X(d)}" y2="250" style="stroke:currentColor;stroke-width:2;opacity:.35"/>
      ${series.map(([c], i) => `<circle cx="${X(d)}" cy="${Y(dots[i]).toFixed(1)}" r="6" style="fill:${c};stroke:#fff;stroke-width:2"/>`).join('')}
      ${[1, 7, 14, 21, 28].map(v => `<text x="${X(v)}" y="270" text-anchor="middle" style="font:700 13px Nunito,sans-serif;fill:currentColor">day ${v}</text>`).join('')}
      <text x="60" y="20" style="font:700 13px Nunito,sans-serif;fill:#1c7ed6">oestrogen</text>
      <text x="150" y="20" style="font:700 13px Nunito,sans-serif;fill:#e8590c">progesterone</text>
      <text x="270" y="20" style="font:700 13px Nunito,sans-serif;fill:#2b8a3e">lining thickness</text>
    </svg>`;
  };

  // Placenta (simple model): six substances. Each says why it moves; no made-up numbers are shown.
  const SUBS = [
    { k: 'o2', n: 'Oxygen', from: 'm', m: 90, f: 40, c: '#e03131', why: "higher in the mother's blood, so it moves to the baby." },
    { k: 'glu', n: 'Glucose', from: 'm', m: 80, f: 50, c: '#f08c00', why: "there is more in the mother's blood, so it moves to the baby." },
    { k: 'aa', n: 'Amino acids', from: 'm', m: 70, f: 40, c: '#2f9e44', why: "there is more in the mother's blood, so it moves to the baby." },
    { k: 'ab', n: 'Antibodies', from: 'm', m: 60, f: 35, c: '#9c36b5', why: 'antibodies pass from mother to baby and protect the baby from some diseases.' },
    { k: 'co2', n: 'Carbon dioxide', from: 'f', m: 35, f: 60, c: '#495057', why: "higher in the baby's blood, so it moves to the mother." },
    { k: 'ur', n: 'Urea', from: 'f', m: 25, f: 55, c: '#1098ad', why: "higher in the baby's blood, so it moves to the mother." }
  ];
  // Villi: rounded fingers reaching up into the mother's blood. Each holds a baby's capillary loop (blue in, red out).
  const VX = [60, 116, 172, 228, 284, 340, 396, 452];
  const placentaSvg = (sel, t) => {
    const villi = VX.map(x => `<path d="M${x - 14} 206 V128 A14 14 0 0 1 ${x + 14} 128 V206 Z" style="fill:#f8c4cf;stroke:#c2255c;stroke-width:2"/>
        <path d="M${x - 5} 206 V136 Q${x - 5} 124 ${x} 124" style="fill:none;stroke:#1c7ed6;stroke-width:3.5"/>
        <path d="M${x} 124 Q${x + 5} 124 ${x + 5} 136 V206" style="fill:none;stroke:#e03131;stroke-width:3.5"/>`).join('');
    const dots = SUBS.filter(s => sel.has(s.k)).flatMap(s => {
      const si = SUBS.indexOf(s);
      return [0, 1, 2].map(i => {
        const x = VX[(si * 2 + i * 3) % VX.length], u = (t + i / 3) % 1;
        const y = s.from === 'm' ? 62 + 140 * u : 202 - 140 * u; // stays inside the blood, or the villus
        return `<circle cx="${x}" cy="${y.toFixed(1)}" r="5.5" style="fill:${s.c};stroke:#fff;stroke-width:1.2"/>`;
      });
    }).join('');
    return `<svg class="rp-svg" viewBox="0 0 520 300" role="img" aria-label="Placenta: villi reach into the mother's blood, each with a baby's capillary loop">
      <rect x="0" y="0" width="520" height="220" style="fill:#ffe3e3"/>
      <text x="14" y="24" style="font:700 13px Nunito,sans-serif;fill:currentColor">mother's blood</text>
      <rect x="0" y="206" width="520" height="22" style="fill:#f1c0cb"/>
      ${villi}${dots}
      <text x="14" y="250" style="font:700 13px Nunito,sans-serif;fill:currentColor">blue: from the umbilical artery, low oxygen</text>
      <text x="14" y="268" style="font:700 13px Nunito,sans-serif;fill:currentColor">red: to the umbilical vein, high oxygen</text>
      <text x="14" y="286" style="font:700 13px Nunito,sans-serif;fill:currentColor">particles cross the villus wall; the bloods never mix</text>
    </svg>`;
  };

  TT.rpHormone = { oestrogen, progesterone, lining };
  TT.rpPlacenta = { SUBS };

  TT.tools.reproduction = {
    name: 'Human reproduction', subject: 'Science', level: 'Sec 1–2',
    blurb: 'Tap the female and male organs to read their jobs, label them yourself, drag a 28-day cycle, and follow fertilisation step by step.',
    mount(el) {
      style();
      let tab = 'organs', sex = 'female', mode = 'show', picked = null, placed = {}, info = '';
      let day = 1, playing = false, raf = 0, last = 0;
      let fpos = 0, fPlaying = false, fRaf = 0, fLast = 0;
      let qLevel = 'easy', qCur = null;
      let hDay = 1, hFert = false, pSel = new Set(), pT = 0;

      el.innerHTML = `
        <div class="rp-row" role="group" aria-label="Section">
          ${[['organs', 'Organs'], ['cycle', 'Menstrual cycle'], ['fert', 'Fertilisation'], ['hormones', 'Hormones'], ['placenta', 'Placenta']].map(([k, t]) => `<button class="rp-btn" data-t="${k}" aria-pressed="false">${t}</button>`).join('')}
        </div>
        <div id="rp-body"></div>
        <div class="card" style="margin-top:14px" id="rp-quiz"></div>`;
      const $ = id => el.querySelector('#' + id);

      // Organs --------------------------------------------------------------
      const organs = () => {
        const list = sex === 'female' ? FEMALE : MALE;
        const hidden = mode === 'quiz' ? new Set(list.map((_, i) => i).filter(i => !placed[i])) : null;
        const chips = mode === 'quiz' ? `<div class="rp-row" role="group" aria-label="Names">${list.map((p, i) => `<button class="rp-chip${placed[i] ? ' done' : ''}" data-n="${i}" aria-pressed="${picked === i}"${placed[i] ? ' disabled' : ''}>${esc(p.n)}</button>`).join('')}</div>` : '';
        const quizLine = mode === 'quiz' ? `<p class="rp-info">${picked != null ? `Now tap where “${esc(list[picked].n)}” goes.` : 'Tap a name, then tap its place on the picture.'}</p>${chips}` : '';
        $('rp-body').innerHTML = `
          <div class="split">
            <div id="rp-pic">${organPic(sex, hidden)}</div>
            <div class="panel">
              <div class="rp-row">
                <div class="seg" role="group" aria-label="Sex">
                  <button class="rp-btn" data-sex="female" aria-pressed="${sex === 'female'}">Female</button>
                  <button class="rp-btn" data-sex="male" aria-pressed="${sex === 'male'}">Male</button>
                </div>
                <div class="seg" role="group" aria-label="Mode">
                  <button class="rp-btn" data-mode="show" aria-pressed="${mode === 'show'}">Show labels</button>
                  <button class="rp-btn" data-mode="quiz" aria-pressed="${mode === 'quiz'}">Label it yourself</button>
                </div>
              </div>
              ${quizLine}
              <p class="rp-info" id="rp-info" aria-live="polite">${mode === 'quiz' && Object.keys(placed).length === list.length ? '<span class="rp-ok">All labelled. Well done.</span>' : esc(info || (mode === 'show' ? 'Tap a part to read what it does.' : ''))}</p>
            </div>
          </div>`;
        el.querySelectorAll('[data-sex]').forEach(b => b.onclick = () => { sex = b.dataset.sex; placed = {}; picked = null; info = ''; organs(); });
        el.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { mode = b.dataset.mode; placed = {}; picked = null; info = ''; organs(); });
        el.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { picked = +b.dataset.n; info = ''; organs(); });
        el.querySelectorAll('#rp-pic [data-k]').forEach(g => {
          const k = +g.dataset.k;
          const hit = () => {
            if (mode === 'quiz') {
              if (picked == null) info = 'Tap a name first.';
              else if (picked === k) { placed[k] = true; picked = null; info = `Right: ${list[k].n}. ${list[k].job}`; }
              else info = `Not quite: that is the ${list[k].n.toLowerCase()}. Try another name.`;
            } else {
              info = `${list[k].n}: ${list[k].job}`;
            }
            organs();
          };
          g.addEventListener('click', hit);
          g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hit(); } });
        });
      };

      // Menstrual cycle ----------------------------------------------------
      // The controls are built once, then only the picture and text change, so a drag or arrow key keeps its focus.
      const cycleUpd = () => {
        const fertNow = day >= 11 && day <= 16;
        $('rp-dv').textContent = day;
        const sl = $('rp-day'); sl.value = day; sl.setAttribute('aria-valuetext', 'Day ' + day);
        $('rp-pic').innerHTML = cycleSvg(day);
        $('rp-info').textContent = cyclePhase(day) + (fertNow ? ' This is in the fertile window.' : '');
        const pl = $('rp-play'); if (pl) pl.textContent = playing ? 'Pause' : 'Play';
      };
      const cycle = () => {
        if (!$('rp-day')) {
          const a = ((11 - 1) / 27) * 100, w = ((16 - 11) / 27) * 100 + 100 / 27;
          $('rp-body').innerHTML = `
            <div class="split">
              <div id="rp-pic"></div>
              <div class="panel">
                <div class="rp-row" role="group" aria-label="Animation">
                  ${reduced() ? '' : '<button class="rp-btn" id="rp-play">Play</button>'}<button class="rp-btn" id="rp-step">Step</button>${TT.speedRow()}
                </div>
                <div style="height:14px;border-radius:7px;background:var(--soft,#f2f4f9);position:relative;overflow:hidden;margin-top:6px">
                  <div style="position:absolute;left:${a}%;width:${w}%;top:0;bottom:0;background:var(--blue,#2f54eb);opacity:.25"></div>
                </div>
                <p class="rp-info" style="font-size:14px;margin:4px 0">Shaded: the fertile window, about days 11 to 16.</p>
                <label for="rp-day" style="font-weight:700">Day <span id="rp-dv"></span> of 28</label>
                <input class="rp-day" type="range" id="rp-day" min="1" max="28" step="1" value="1">
                <p class="rp-info" id="rp-info" aria-live="polite"></p>
                <p class="rp-info" style="font-size:14px">Real cycles vary from person to person.</p>
              </div>
            </div>`;
          $('rp-day').oninput = e => { playing = false; cancelAnimationFrame(raf); day = +e.target.value; cycleUpd(); };
          $('rp-step').onclick = () => { playing = false; cancelAnimationFrame(raf); day = day >= 28 ? 1 : day + 1; cycleUpd(); };
          if ($('rp-play')) $('rp-play').onclick = () => {
            playing = !playing; if (day >= 28) day = 1; last = 0;
            cancelAnimationFrame(raf); if (playing) raf = requestAnimationFrame(tickCycle); cycleUpd();
          };
        }
        cycleUpd();
      };
      const tickCycle = ts => {
        if (!el.isConnected || !playing) return;
        // About 14 seconds for the whole cycle at speed 1; the day moves in whole steps.
        if (ts - last > 14000 / 28 / (TT.speed || 1)) {
          last = ts; day = day + 1;
          if (day > 28) { day = 28; playing = false; cycleUpd(); return; }
          cycleUpd();
        }
        if (playing) raf = requestAnimationFrame(tickCycle);
      };

      // Fertilisation ------------------------------------------------------
      // fpos runs from 0 (step 1) to 4 (step 5). Play moves it smoothly, so the drawing animates between steps.
      const fertUpd = () => {
        const s = Math.max(0, Math.min(4, Math.round(fpos)));
        $('rp-pic').innerHTML = fertSvg(fertState(fpos));
        $('rp-ftext').innerHTML = `<b>Step ${s + 1} of ${FSTEPS.length}.</b> ${esc(FSTEPS[s].text)}`;
        $('rp-flist').innerHTML = FSTEPS.map((x, i) => `<li class="rp-step${i === s ? ' on' : ''}">${esc(x.label)}</li>`).join('');
        const pl = $('rp-fplay'); if (pl) pl.textContent = fPlaying ? 'Pause' : 'Play';
      };
      const fert = () => {
        if (!$('rp-fstep')) {
          $('rp-body').innerHTML = `
            <div class="split">
              <div id="rp-pic"></div>
              <div class="panel">
                <div class="rp-row" role="group" aria-label="Animation">
                  ${reduced() ? '' : '<button class="rp-btn" id="rp-fplay">Play</button>'}<button class="rp-btn" id="rp-fstep">Step</button>${TT.speedRow()}
                </div>
                <p class="rp-info" id="rp-ftext" aria-live="polite"></p>
                <ol id="rp-flist" style="padding-left:0;margin:8px 0"></ol>
              </div>
            </div>`;
          $('rp-fstep').onclick = () => { fPlaying = false; cancelAnimationFrame(fRaf); fpos = fpos >= 4 ? 0 : Math.floor(fpos + 1e-6) + 1; fertUpd(); };
          if ($('rp-fplay')) $('rp-fplay').onclick = () => {
            fPlaying = !fPlaying; if (fpos >= 4) fpos = 0; fLast = 0;
            cancelAnimationFrame(fRaf); if (fPlaying) fRaf = requestAnimationFrame(tickFert); fertUpd();
          };
        }
        fertUpd();
      };
      const tickFert = ts => {
        if (!el.isConnected || !fPlaying) return;
        // About 2.2 seconds per step at speed 1.
        const dt = Math.min(0.05, (ts - (fLast || ts)) / 1000) * (TT.speed || 1); fLast = ts;
        fpos = Math.min(4, fpos + dt / 2.2);
        if (fpos >= 4) { fPlaying = false; fLast = 0; }
        fertUpd();
        if (fPlaying) fRaf = requestAnimationFrame(tickFert);
      };

      // Quiz (only on these three tabs) -------------------------------------
      const quiz = () => {
        const bank = BANK[qLevel];
        qCur = bank[Math.floor(Math.random() * bank.length)];
        // Shuffle the display order so the right answer is not always the first button.
        const order = qCur.o.map((_, i) => i).sort(() => Math.random() - 0.5);
        $('rp-quiz').innerHTML = `
          <h3 style="margin:0 0 8px">Quiz</h3>
          <div class="rp-row" role="group" aria-label="Level">
            ${['easy', 'medium', 'hard'].map(k => `<button class="rp-btn" data-ql="${k}" aria-pressed="${qLevel === k}">${k[0].toUpperCase() + k.slice(1)}</button>`).join('')}
          </div>
          <p class="rp-info"><b>${esc(qCur.q)}</b></p>
          <div class="rp-row">${order.map(i => `<button class="rp-chip" data-qi="${i}" aria-pressed="false">${esc(qCur.o[i])}</button>`).join('')}</div>
          <p class="rp-info" id="rp-qr" aria-live="polite"></p>
          <div class="rp-row"><button class="rp-btn" id="rp-qn">Next question</button></div>`;
        el.querySelectorAll('[data-ql]').forEach(b => b.onclick = () => { qLevel = b.dataset.ql; quiz(); });
        el.querySelectorAll('[data-qi]').forEach(b => b.onclick = () => {
          const i = +b.dataset.qi, ok = i === qCur.a;
          el.querySelectorAll('[data-qi]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
          $('rp-qr').innerHTML = ok ? `<span class="rp-ok">Right.</span> ${esc(qCur.why)}` : `<span class="rp-bad">Not quite.</span> The answer is ${esc(qCur.o[qCur.a])}. ${esc(qCur.why)}`;
        });
        $('rp-qn').onclick = quiz;
      };

      // Hormones: the day slider and the Egg fertilised switch redraw the picture and text; the controls stay put.
      const hUpd = () => {
        $('rp-hdv').innerHTML = `<span data-num>${hDay}</span>`;
        $('rp-hd').value = hDay; $('rp-hd').setAttribute('aria-valuetext', 'Day ' + hDay);
        $('rp-pic').innerHTML = hormoneSvg(hDay, hFert);
        $('rp-hinfo').textContent = hormonePhase(hDay, hFert);
        $('rp-fert').textContent = 'Egg fertilised: ' + (hFert ? 'yes' : 'no');
        $('rp-fert').setAttribute('aria-pressed', String(hFert));
      };
      const hormones = () => {
        if (!$('rp-hd')) {
          $('rp-body').innerHTML = `
            <div class="split">
              <div id="rp-pic"></div>
              <div class="panel">
                <div class="rp-row"><button class="rp-btn" id="rp-fert" aria-pressed="false"></button></div>
                <label for="rp-hd" style="font-weight:700">Day <span id="rp-hdv"></span> of 28</label>
                <input class="rp-day" type="range" id="rp-hd" min="1" max="28" step="1" value="1">
                <p class="rp-info" id="rp-hinfo" aria-live="polite"></p>
                <p class="rp-info" style="font-size:14px">Simple model: the three lines are drawn to one 0 to 100 scale.</p>
              </div>
            </div>`;
          $('rp-hd').oninput = e => { hDay = +e.target.value; hUpd(); };
          $('rp-fert').onclick = () => { hFert = !hFert; hUpd(); };
        }
        hUpd();
      };

      // Placenta: tap a substance to show it crossing; the drag bar moves the particles along the wall.
      const pUpd = () => {
        $('rp-pic').innerHTML = placentaSvg(pSel, pT);
        el.querySelectorAll('[data-sub]').forEach(b => b.setAttribute('aria-pressed', String(pSel.has(b.dataset.sub))));
        const on = SUBS.filter(s => pSel.has(s.k));
        $('rp-pinfo').innerHTML = on.length ? on.map(s => `<b>${esc(s.n)}</b>: ${esc(s.why)}`).join('<br>') : 'Tap a substance to see it cross the placenta.';
      };
      const placenta = () => {
        if (!$('rp-pt')) {
          $('rp-body').innerHTML = `
            <div class="split">
              <div id="rp-pic"></div>
              <div class="panel">
                <div class="rp-row" role="group" aria-label="Substances">${SUBS.map(s => `<button class="rp-chip" data-sub="${s.k}" aria-pressed="false">${esc(s.n)}</button>`).join('')}</div>
                <label for="rp-pt" style="font-weight:700;display:block;margin-top:8px">Drag to move the particles</label>
                <input class="rp-day" type="range" id="rp-pt" min="0" max="100" step="1" value="0">
                <p class="rp-info" id="rp-pinfo" aria-live="polite"></p>
                <ul class="rp-info" style="padding-left:18px;font-size:15px">
                  <li>Blood flows close together on both sides of a very thin wall, so the substances have a short distance to cross.</li>
                  <li>The villi give a large surface area for exchange.</li>
                  <li>Blood keeps flowing, so the concentration difference stays.</li>
                  <li>The mother's and baby's blood never mix.</li>
                  <li>Antibodies cross from mother to baby.</li>
                  <li>Amniotic fluid cushions the baby against knocks.</li>
                </ul>
              </div>
            </div>`;
          el.querySelectorAll('[data-sub]').forEach(b => b.onclick = () => { const k = b.dataset.sub; pSel.has(k) ? pSel.delete(k) : pSel.add(k); pUpd(); });
          $('rp-pt').oninput = e => { pT = +e.target.value / 100; pUpd(); };
        }
        pUpd();
      };

      const render = () => {
        el.querySelectorAll('[data-t]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.t === tab)));
        playing = false; fPlaying = false; cancelAnimationFrame(raf); cancelAnimationFrame(fRaf);
        if (tab === 'organs') organs();
        else if (tab === 'cycle') cycle();
        else if (tab === 'fert') fert();
        else if (tab === 'hormones') hormones();
        else placenta();
        // The quiz covers the first three tabs only.
        $('rp-quiz').hidden = tab === 'hormones' || tab === 'placenta';
      };
      el.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { tab = b.dataset.t; info = ''; render(); });
      render();
      quiz();
    }
  };
})(globalThis.TT = globalThis.TT || {});
