(TT => {
  // Map skills on a made-up 10 km by 10 km map (example data): grid references, directions, scale and distance, and reading four map types.
  // Grid lines are numbered 20 to 30 across (easting) and 40 to 50 up (northing), so references run together: Bank is 2247 and 223476.
  const PL = [
    { n: 'Bank', x: 2.3, y: 7.6 }, { n: 'Market', x: 5.1, y: 4.2 }, { n: 'Park', x: 3.4, y: 1.8 }, { n: 'Hospital', x: 7.8, y: 6.5 },
    { n: 'Harbour', x: 8.9, y: 1.6 }, { n: 'School', x: 1.6, y: 3.1 }, { n: 'Station', x: 5.7, y: 7.1 }, { n: 'Fort', x: 3.8, y: 7.1 }
  ];
  const DIRS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'], LONG = { N: 'north', NE: 'north-east', E: 'east', SE: 'south-east', S: 'south', SW: 'south-west', W: 'west', NW: 'north-west' };
  const brg = (A, B) => (Math.atan2(B.x - A.x, B.y - A.y) * 180 / Math.PI + 360) % 360;   // clockwise from north
  const dist = (A, B) => Math.hypot(B.x - A.x, B.y - A.y);
  const dd = (a, c) => Math.abs(((a - c) % 360 + 540) % 360 - 180);                   // angle between two bearings
  const sector = b => Math.round(b / 45) % 8;
  const ref4 = p => String(20 + Math.floor(p.x)) + String(40 + Math.floor(p.y));
  const ref6 = p => String(Math.round((20 + p.x) * 10)) + String(Math.round((40 + p.y) * 10));
  const pk = (a, rng) => a[Math.floor(rng() * a.length)];
  const shuffle = (a, rng) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // Ordered pairs of places whose bearing lies within 12 degrees of a compass point c.
  const pairsNear = c => PL.flatMap(A => PL.filter(B => B !== A && dd(brg(A, B), c) <= 12).map(B => [A, B]));
  // Options that are at least 1 km apart (for numbers) and distinct. The first option is always kept.
  // gap: the options are distances in km, so they must be 1 km or more apart.
  const spaced = (first, extras, rng, gap = false) => {
    const out = [first];
    for (const e of shuffle(extras, rng)) if (out.every(v => (gap ? Math.abs(Number(v) - Number(e)) >= 0.999 : v !== e))) out.push(e);
    return out;
  };
  // Map units: 1 km = 38 px. The map square is 40 to 420 across and 30 to 410 up.
  const X = x => 40 + x * 38, Y = y => 410 - y * 38;
  const frame = (extra, names, strip) => {
    let g = '';
    for (let k = 0; k <= 10; k++) g += `<line x1="${X(k)}" y1="${Y(0)}" x2="${X(k)}" y2="${Y(10)}" stroke="#b9c0cf"/><line x1="${X(0)}" y1="${Y(k)}" x2="${X(10)}" y2="${Y(k)}" stroke="#b9c0cf"/>`
      + `<text x="${X(k)}" y="428" text-anchor="middle" font-size="11" fill="#14161f">${20 + k}</text><text x="34" y="${Y(k) + 4}" text-anchor="end" font-size="11" fill="#14161f">${40 + k}</text>`;
    const pl = names.map(i => PL[i]).map(p => `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="4.5" fill="#14161f"/><text x="${X(p.x) + 7}" y="${Y(p.y) - 6}" font-size="12" font-weight="700" fill="#14161f" stroke="#fbfaf6" stroke-width="3" paint-order="stroke">${p.n}</text>`).join('');
    const bar = `<line x1="320" y1="470" x2="396" y2="470" stroke="#14161f" stroke-width="4"/><text x="320" y="488" font-size="11" fill="#14161f">0</text><text x="358" y="488" text-anchor="middle" font-size="11" fill="#14161f">1</text><text x="396" y="488" text-anchor="end" font-size="11" fill="#14161f">2 km</text>`;
    const north = `<text x="430" y="456" text-anchor="middle" font-size="13" font-weight="700" fill="#14161f">N</text><path d="M430 462 L424 476 L436 476 Z" fill="#14161f"/><line x1="430" y1="476" x2="430" y2="500" stroke="#14161f" stroke-width="2"/>`;
    const defs = `<defs><pattern id="ms-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" stroke="#14161f" stroke-width="2"/></pattern><pattern id="ms-dots" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="2.2" fill="#14161f"/></pattern><marker id="ms-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#e4002b"/></marker></defs>`;
    return `<svg viewBox="0 0 460 540" role="img" aria-label="Made-up map, 10 km by 10 km (example data)" style="width:100%;height:auto;display:block;border:2px solid var(--line);border-radius:16px;background:#fbfaf6">${defs}<rect x="40" y="30" width="380" height="380" fill="none" stroke="#14161f"/>${g}${extra}${pl}${bar}${north}${strip}</svg>`;
  };
  // Isolines, drawn with the fade a (0 to 1).
  const iso = a => {
    const C = { x: 6.5, y: 3.5 };
    return [[1, '300 m'], [2, '200 m'], [3, '100 m']].map(([r, s]) => `<circle cx="${X(C.x)}" cy="${Y(C.y)}" r="${r * 38}" fill="none" stroke="#14161f" stroke-width="1.5" opacity="${a}"/><text x="${X(C.x)}" y="${Y(C.y) - r * 38 - 4}" text-anchor="middle" font-size="12" font-weight="700" fill="#14161f" opacity="${a}" stroke="#fbfaf6" stroke-width="3" paint-order="stroke">${s}</text>`).join('')
      + `<circle cx="${X(8.0)}" cy="${Y(3.5)}" r="5" fill="#e4002b" stroke="#14161f"/><text x="${X(8.0) + 8}" y="${Y(3.5) + 14}" font-size="13" font-weight="700" fill="#14161f">P</text>`;
  };
  const LEG = {
    choro: `<g font-size="12" fill="#14161f"><rect x="40" y="452" width="18" height="14" fill="#fbfaf6" stroke="#14161f"/><text x="64" y="464">low</text><rect x="110" y="452" width="18" height="14" fill="url(#ms-hatch)" stroke="#14161f"/><text x="134" y="464">medium</text><rect x="210" y="452" width="18" height="14" fill="url(#ms-dots)" stroke="#14161f"/><text x="234" y="464">high</text><text x="40" y="500">Shading shows the amount in each zone (example data).</text></g>`,
    dot: `<g font-size="12" fill="#14161f"><rect x="40" y="452" width="10" height="10" fill="#e67e22" stroke="#14161f"/><text x="58" y="462">one square = 100 people (example data)</text><circle cx="40" cy="482" r="4.5" fill="#14161f"/><text x="58" y="486">a place</text></g>`,
    flow: `<g font-size="12" fill="#14161f"><line x1="40" y1="462" x2="70" y2="462" stroke="#e4002b" stroke-width="6" stroke-linecap="round"/><text x="78" y="466">thicker = more people (example data)</text><text x="40" y="500">Numbers give the people moving from Harbour.</text></g>`,
    iso: `<g font-size="12" fill="#14161f"><text x="40" y="462">Lines join places of equal height.</text><text x="40" y="480">Heights between lines are estimates.</text><text x="40" y="500">Example data.</text></g>`
  };
  const STYLES = {
    choro: ['Choropleth', 'Each zone is shaded by the amount in it (example data).', 'Hides the differences inside each zone.'],
    dot: ['Dot map', 'Each orange square stands for 100 people (example data).', 'Squares are hard to count where they are crowded.'],
    flow: ['Flow line map', 'The thicker the line, the more people move (example data).', 'Flow lines can overlap, so they are hard to tell apart.'],
    iso: ['Isoline map', 'Each line joins places of equal height (example data).', 'Isolines give only estimates between the lines.']
  };
  // A reading map. Place names are shown only where the map needs them.
  const readingMap = (style, a = 1) => {
    if (style === 'choro') {
      const Z = [[0, 0, 'A', 'url(#ms-hatch)'], [5, 0, 'B', '#fbfaf6'], [0, 5, 'C', 'url(#ms-dots)'], [5, 5, 'D', '#fbfaf6']];
      return frame(Z.map(([x, y, L, f]) => `<rect x="${X(x)}" y="${Y(y + 5)}" width="190" height="190" fill="${f}" stroke="#14161f" opacity="${a}"/><rect x="${X(x) + 60}" y="${Y(y + 5) + 60}" width="70" height="70" fill="#fbfaf6" stroke="#14161f" opacity="${a}"/><text x="${X(x) + 95}" y="${Y(y + 5) + 102}" text-anchor="middle" font-size="22" font-weight="700" fill="#14161f" opacity="${a}">${L}</text>`).join(''), [], LEG.choro);
    }
    if (style === 'dot') {
      const pts = [];
      let s = 91; const r = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
      const counts = [[0, 0, 3], [5, 0, 5], [0, 5, 8], [5, 5, 2]];
      for (const [qx, qy, n] of counts) for (let i = 0; i < n; i++) {
        for (let tries = 0; tries < 200; tries++) {
          const x = qx + 0.5 + r() * 4, y = qy + 0.5 + r() * 4;
          if (PL.every(p => Math.hypot(p.x - x, p.y - y) >= 0.7)) { pts.push([x, y]); break; }
        }
      }
      return frame(pts.map(([x, y]) => `<rect x="${X(x) - 4}" y="${Y(y) - 4}" width="8" height="8" fill="#e67e22" stroke="#14161f" opacity="${a}"/>`).join(''), [], LEG.dot);
    }
    if (style === 'flow') {
      const H = PL[4], dests = [[PL[2], 200], [PL[1], 400], [PL[0], 800]];
      // Each number sits beside its own line, on the side away from the other lines, so no line hides it.
      const A = [X(H.x), Y(H.y)], ends = dests.map(([p]) => [X(p.x), Y(p.y)]);
      const segD = (q, b) => { const dx = b[0] - A[0], dy = b[1] - A[1], t = Math.max(0, Math.min(1, ((q[0] - A[0]) * dx + (q[1] - A[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(q[0] - A[0] - t * dx, q[1] - A[1] - t * dy); };
      const lines = dests.map(([, n], i) => {
        const B = ends[i], dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy), nx = -dy / L * 24, ny = dx / L * 24;
        const bx = A[0] + dx * 0.5, by = A[1] + dy * 0.5, plus = [bx + nx, by + ny], minus = [bx - nx, by - ny];
        const score = c => Math.min(...ends.filter((_, j) => j !== i).map(e => segD(c, e)));
        const c = score(plus) >= score(minus) ? plus : minus;
        return `<line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" stroke="#e4002b" stroke-width="${n / 100}" stroke-linecap="round" opacity="${a}"/><text x="${c[0].toFixed(1)}" y="${(c[1] + 4).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="700" fill="#14161f" opacity="${a}" stroke="#fbfaf6" stroke-width="3" paint-order="stroke">${n}</text>`;
      }).join('');
      return frame(lines, [4, 2, 1, 0], LEG.flow);
    }
    return frame(iso(a), [], LEG.iso);
  };
  // Letters A to D on four places, for the find-a-place question. Names are hidden.
  const letterMap = idx => {
    const L = ['A', 'B', 'C', 'D'];
    return frame(idx.map((i, k) => `<circle cx="${X(PL[i].x)}" cy="${Y(PL[i].y)}" r="10" fill="#fbfaf6" stroke="#14161f" stroke-width="2"/><text x="${X(PL[i].x)}" y="${Y(PL[i].y) + 5}" text-anchor="middle" font-size="13" font-weight="700" fill="#14161f">${L[k]}</text>`).join(''), [], '');
  };
  // Picture for the animation at time t (0 to 1). Grid: slide east, then north. Direction: needle turns. Scale: string lays along the route.
  const drawMode = (st, t) => {
    if (st.mode === 'grid') {
      const p = PL[st.place], x0 = X(0), y0 = Y(0), m = Math.min(1, t * 2), k = Math.max(0, t * 2 - 1);
      const mx = x0 + (X(p.x) - x0) * m, my = y0 + (Y(p.y) - y0) * k;
      return frame(`<line x1="${x0}" y1="${y0}" x2="${mx}" y2="${y0}" stroke="#e4002b" stroke-width="3" stroke-dasharray="6 4"/><line x1="${mx}" y1="${y0}" x2="${mx}" y2="${my}" stroke="#e4002b" stroke-width="3" stroke-dasharray="6 4"/><circle cx="${mx}" cy="${my}" r="8" fill="#e4002b" stroke="#14161f" stroke-width="2"/>`, PL.map((_, i) => i), '');
    }
    if (st.mode === 'dir') {
      const A = PL[st.a], B = PL[st.b], ang = brg(A, B) * t, L = 90;
      const nx = X(A.x) + L * Math.sin(ang * Math.PI / 180), ny = Y(A.y) - L * Math.cos(ang * Math.PI / 180);
      return frame(`<circle cx="${X(A.x)}" cy="${Y(A.y)}" r="26" fill="none" stroke="#14161f" stroke-dasharray="3 3"/><line x1="${X(A.x)}" y1="${Y(A.y)}" x2="${nx}" y2="${ny}" stroke="#e4002b" stroke-width="4" marker-end="url(#ms-a)"/>`, PL.map((_, i) => i), '');
    }
    if (st.mode === 'scale') {
      const legs = st.route.map(i => PL[i]);
      const pts = legs.map(p => [X(p.x), Y(p.y)]);
      const seg = []; let total = 0;
      for (let i = 1; i < pts.length; i++) { const L = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(L); total += L; }
      const s = total * t;
      // The string lies along the route up to distance s.
      let left = s, line = [pts[0]], end = pts[0];
      for (let i = 1; i < pts.length; i++) {
        const L = seg[i - 1];
        if (left >= L) { line.push(pts[i]); end = pts[i]; left -= L; continue; }
        const f = left / L; end = [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f];
        line.push(end); break;
      }
      // A mark at each whole km along the route that the string has reached.
      let marks = '';
      // A km label is left out when it would sit within 25 px of a place or of another km label; its mark stays.
      const placed = [];
      const nearLabel = (x, y) => PL.some(p => Math.hypot(X(p.x) - x, Y(p.y) - y) < 25) || placed.some(q => Math.hypot(q[0] - x, q[1] - y) < 25);
      for (let k = 1; k * 38 <= s + 0.5; k++) {
        let d = k * 38;
        for (let i = 1; i < pts.length; i++) {
          const L = seg[i - 1];
          if (d <= L) { const f = d / L, px = pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, py = pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f, lx = px + 6, ly = py - 6; marks += `<circle cx="${px}" cy="${py}" r="3" fill="#14161f"/>`; if (!nearLabel(lx, ly)) { placed.push([lx, ly]); marks += `<text x="${lx}" y="${ly}" font-size="11" font-weight="700" fill="#14161f" stroke="#fbfaf6" stroke-width="3" paint-order="stroke">${k} km</text>`; } break; }
          d -= L;
        }
      }
      const guide = `<polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="#14161f" stroke-width="2" stroke-dasharray="5 4"/>`;
      const string = `<polyline points="${line.map(p => p.join(',')).join(' ')}" fill="none" stroke="#e4002b" stroke-width="4"/>`;
      const endPt = t >= 1 ? pts[pts.length - 1] : end;
      return frame(guide + string + marks + `<circle cx="${endPt[0]}" cy="${endPt[1]}" r="7" fill="#ffcc29" stroke="#14161f" stroke-width="2"/>`, legs.map(p => PL.indexOf(p)), '');
    }
    return readingMap(st.style, Math.min(1, t * 2));
  };
  // Challenge questions. Each one shows the map it needs in Q.svg. meta records what a check needs.
  const makeQ = (lv, rng = Math.random) => {
    const all = PL.map((_, i) => i);
    if (lv === 1) {
      if (rng() < 0.5) {
        const P = pk(PL, rng), ans = ref4(P), others = PL.filter(q => q !== P).map(ref4);
        return { q: `What is the four-figure grid reference of the ${P.n}?`, opts: shuffle(spaced(ans, others, rng).slice(0, 4), rng), ans, svg: frame('', all, ''), why: `Read the square the ${P.n} sits in: easting first, then northing. The answer is ${ans}.` };
      }
      const c = pk([0, 90, 180, 270], rng), [A, B] = pk(pairsNear(c), rng), ans = DIRS[sector(c)];
      return { q: `From the ${A.n}, which compass direction is the ${B.n}? (N, E, S or W)`, opts: ['N', 'E', 'S', 'W'], ans, svg: frame('', all, ''), meta: { bearing: brg(A, B), centre: c }, why: `The ${B.n} is ${LONG[ans]} of the ${A.n}.` };
    }
    if (lv === 2) {
      const k = Math.floor(rng() * 4);
      if (k === 0) {
        const P = pk(PL, rng), ans = ref6(P), others = PL.filter(q => q !== P).map(ref6);
        return { q: `What is the six-figure grid reference of the ${P.n}? (read tenths inside the square)`, opts: shuffle(spaced(ans, others, rng).slice(0, 4), rng), ans, svg: frame('', all, ''), why: `Easting ${(20 + P.x).toFixed(1)}, northing ${(40 + P.y).toFixed(1)}: the answer is ${ans}.` };
      }
      if (k === 1) {
        const c = pk([0, 45, 90, 135, 180, 225, 270, 315], rng), [A, B] = pk(pairsNear(c), rng), ans = DIRS[sector(c)];
        return { q: `The ${B.n} is in which of the eight directions from the ${A.n}?`, opts: shuffle([ans, ...shuffle(DIRS.filter(d => d !== ans), rng).slice(0, 3)], rng), ans, svg: frame('', all, ''), meta: { bearing: brg(A, B), centre: c }, why: `The ${B.n} is ${LONG[ans]} of the ${A.n}.` };
      }
      if (k === 2) {
        const idx = shuffle(all, rng).slice(0, 4), target = pk(idx, rng), ans = 'ABCD'[idx.indexOf(target)];
        return { q: `Which letter is at grid reference ${ref6(PL[target])}? (six figures)`, opts: ['A', 'B', 'C', 'D'], ans, svg: letterMap(idx), why: `${ref6(PL[target])} is inside the square that holds letter ${ans}.` };
      }
      const [A, B] = pk(PL.flatMap(p => PL.filter(q => q !== p).map(q => [p, q])), rng), d = dist(A, B);
      const ans = d.toFixed(1), extras = [-2, -1, 1, 2, 3].map(j => Math.round((Number(ans) + j) * 10) / 10).filter(x => x > 0);
      return { q: `What is the straight-line distance from the ${A.n} to the ${B.n}? Use the 2 km scale bar.`, opts: shuffle(spaced(ans, extras.map(x => x.toFixed(1)), rng, true).slice(0, 4).map(x => x + ' km'), rng), ans: ans + ' km', svg: frame('', all, ''), why: `The straight line is ${d.toFixed(2)} km, so the answer is ${ans} km.` };
    }
    const k = Math.floor(rng() * 3);
    if (k === 0) {
      // A route whose bends add more than 1 km to the straight line from start to end.
      let T = null;
      for (let tries = 0; tries < 2000 && !T; tries++) {
        const c = shuffle(all, rng).slice(0, 3), [a, b, e] = c.map(i => PL[i]);
        if (dist(a, b) + dist(b, e) - dist(a, e) > 1) T = c;
      }
      const [a, b, e] = T.map(i => PL[i]), legs = dist(a, b) + dist(b, e), straight = dist(a, e);
      const ans = legs.toFixed(1), extras = [straight, legs + 1, legs - 1, legs + 2, legs - 2].map(v => Math.round(v * 10) / 10).filter(v => v > 0);
      return { q: `A route runs ${a.n} to ${b.n} to ${e.n}. What is its total length? Use the 2 km scale bar; the sections are straight.`, opts: shuffle(spaced(ans, extras.map(x => x.toFixed(1)), rng, true).slice(0, 4).map(x => x + ' km'), rng), ans: ans + ' km', svg: frame('', all, ''), meta: { gap: legs - straight }, why: `The two straight sections add up to ${legs.toFixed(2)} km, so the answer is ${ans} km. The straight line from ${a.n} to ${e.n} is shorter: ${straight.toFixed(1)} km.` };
    }
    if (k === 1) {
      const map = [['Number of people moving between two places, drawn as thicker lines', 'Flow line map'], ['People counted in each area, one symbol for every 100 people', 'Dot map'], ['Rainfall shown by shading each zone', 'Choropleth map'], ['Height that changes gradually across the land', 'Isoline map']];
      const [q, ans] = pk(map, rng);
      return { q: `Which map type best suits: ${q}?`, opts: shuffle(map.map(x => x[1]), rng), ans, why: `${ans}: ${STYLES[ans === 'Flow line map' ? 'flow' : ans === 'Dot map' ? 'dot' : ans === 'Choropleth map' ? 'choro' : 'iso'][1]}` };
    }
    const ans = 'between 200 m and 300 m';
    return { q: 'Point P lies between the 300 m line and the 200 m line on the isoline map. Which estimate is right?', opts: shuffle([ans, 'exactly 250 m', 'above 400 m', 'below 100 m'], rng), ans, svg: readingMap('iso'), why: 'Isolines give only estimates: P can only be said to lie between the two lines, not at one exact height.' };
  };
  TT.mapSkills = { PL, DIRS, LONG, brg, dist, dd, sector, ref4, ref6, pairsNear, frame, drawMode, STYLES, makeQ, ok: (Q, a) => a === Q.ans };
  TT.tools.mapskills = {
    name: 'Map skills', subject: 'Geography', level: 'Sec 1–4', blurb: 'Grid references, compass directions, scale and distance, and four map types, on a made-up map.',
    mount(el) {
      const st = { mode: 'grid', place: 0, a: 0, b: 1, route: [0, 1, 6], style: 'choro' };
      const names = PL.map((p, i) => `<option value="${i}">${p.n}</option>`).join('');
      el.innerHTML = `<div class="split"><div><div class="seg" role="group" aria-label="Map skill">
          <button data-m="grid" aria-pressed="true">Grid references</button><button data-m="dir" aria-pressed="false">Direction</button><button data-m="scale" aria-pressed="false">Scale and distance</button><button data-m="reading" aria-pressed="false">Reading maps</button></div>
          <div id="ms-box"></div><div class="row" id="ms-ctl"></div>${TT.geoControls('ms')}<p id="ms-info" aria-live="polite"></p></div>
        <div class="panel"><div class="card"><b>Challenge</b><div id="ms-qsvg"></div><p id="ms-q">Press New question.</p><div class="row" id="ms-o"></div><div class="row"><button class="pri" id="ms-new">New question</button>${TT.levelSel('ms')}</div><p id="ms-r" aria-live="polite"></p></div></div></div>`;
      const $ = id => el.querySelector('#' + id);
      const info = () => {
        if (st.mode === 'grid') { const p = PL[st.place]; $('ms-info').innerHTML = `<b>${p.n}</b>: four-figure grid reference <b>${ref4(p)}</b>; six-figure <b>${ref6(p)}</b>. Easting (across) first, then northing (up).`; }
        if (st.mode === 'dir') { const A = PL[st.a], B = PL[st.b]; $('ms-info').innerHTML = st.a === st.b ? 'Choose two different places.' : `The ${B.n} is <b>${LONG[DIRS[sector(brg(A, B))]]}</b> of the ${A.n} (bearing ${brg(A, B).toFixed(0)}°, measured clockwise from north).`; }
        if (st.mode === 'scale') { const legs = st.route.map(i => PL[i]), route = legs.slice(1).reduce((n, p, i) => n + dist(legs[i], p), 0), straight = dist(legs[0], legs[legs.length - 1]); $('ms-info').innerHTML = `Route length: <b>${route.toFixed(1)} km</b>. Straight line from start to end: ${straight.toFixed(1)} km. Each km mark is 1 km on the scale bar.`; }
        if (st.mode === 'reading') { const [t, how, lim] = STYLES[st.style]; $('ms-info').innerHTML = `<b>${t}.</b> ${how} <i>Limit: ${lim}</i>`; }
      };
      const ctl = () => {
        const mk = (k, label, extra) => `<label style="margin:0">${label} <select data-s="${k}">${extra}</select></label>`;
        $('ms-ctl').innerHTML = st.mode === 'grid' ? mk('place', 'Place', names) : st.mode === 'dir' ? mk('a', 'From', names) + mk('b', 'To', names)
          : st.mode === 'scale' ? `<label style="margin:0">Route <select data-s="route"><option value="0,1,6">Bank, Market, Station</option><option value="2,5,0">Park, School, Bank</option><option value="4,3,7">Harbour, Hospital, Fort</option></select></label>`
          : `<label style="margin:0">Map type <select data-s="style">${Object.keys(STYLES).map(k => `<option value="${k}">${STYLES[k][0]}</option>`).join('')}</select></label>`;
        el.querySelectorAll('[data-s]').forEach(s => {
          s.value = s.dataset.s === 'route' ? st.route.join(',') : String(st[s.dataset.s] ?? '');
          s.onchange = () => {
            if (s.dataset.s === 'route') st.route = s.value.split(',').map(Number); else st[s.dataset.s] = s.dataset.s === 'style' ? s.value : +s.value;
            player.reset(); info();
          };
        });
      };
      const player = TT.geoPlayer(el, 'ms', st.mode === 'grid' ? 2 : 1, t => { $('ms-box').innerHTML = drawMode(st, t); });
      el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { st.mode = b.dataset.m; el.querySelectorAll('[data-m]').forEach(x => x.setAttribute('aria-pressed', x === b)); ctl(); player.reset(); info(); });
      ctl(); info(); player.reset();
      $('ms-new').onclick = () => {
        const Q = makeQ(TT.level('ms')); $('ms-q').textContent = Q.q; $('ms-r').textContent = ''; $('ms-r').className = '';
        $('ms-qsvg').innerHTML = Q.svg || '';
        $('ms-o').innerHTML = TT.shuffle(Q.opts).map(x => `<button data-o="${TT.esc(String(x))}">${TT.esc(String(x))}</button>`).join('');
        $('ms-o').querySelectorAll('button').forEach(b => b.onclick = () => { const ok = TT.mapSkills.ok(Q, b.dataset.o); $('ms-r').textContent = (ok ? 'Correct! ' : `No: ${Q.ans}. `) + Q.why; $('ms-r').className = ok ? 'ok' : 'bad'; });
      };
      $('ms-lvl').onchange = () => $('ms-new').click();
    }
  };
})(globalThis.TT = globalThis.TT || {});
