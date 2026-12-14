(TT => {
  // ---- Pure logic. A quadratic is [A, B, C] meaning Ax² + Bx + C. A tile is {t: 'x2' | 'x' | '1', s: +1 | −1}.
  const SLOT = { x2: 0, x: 1, 1: 2 };
  const sgn = n => (n < 0 ? -1 : 1);
  TT.at = {
    // (ax + b)(cx + d)
    expand: (a, b, c, d) => [a * c, a * d + b * c, b * d],
    // Net coefficients after zero pairs cancel.
    collect: tiles => tiles.reduce((r, t) => { r[SLOT[t.t]] += t.s; return r; }, [0, 0, 0]),
    // How many zero pairs of each kind are on the mat.
    zeroPairs(tiles) {
      const out = {};
      for (const k of ['x2', 'x', '1']) out[k] = Math.min(...[1, -1].map(s => tiles.filter(t => t.t === k && t.s === s).length));
      return out;
    },
    // Fewest tiles that show Ax² + Bx + C.
    tiles: ([A, B, C]) => [['x2', A], ['x', B], ['1', C]].flatMap(([t, n]) => Array.from({ length: Math.abs(n) }, () => ({ t, s: sgn(n) }))),
    str([A, B, C], v = 'x') {
      const parts = [[A, v + '²'], [B, v], [C, '']].filter(([n]) => n).map(([n, u], i) => {
        const m = Math.abs(n), body = (m === 1 && u ? '' : m) + u;
        return (n < 0 ? (i ? ' − ' : '−') : (i ? ' + ' : '')) + body;
      });
      return parts.length ? parts.join('').replace(/^ \+ /, '') : '0';
    },
    // "(2x + 1)" style text for px + q.
    lin: (p, q) => TT.at.str([0, p, q]),
    // A factor in brackets, but a lone x term needs none: x(x + 4).
    br: (p, q) => q ? `(${TT.at.str([0, p, q])})` : TT.at.str([0, p, q]),
    // Ax² + Bx + C = (px + q)(rx + s) with whole numbers, or null. Needs A ≥ 1.
    factorise(A, B, C) {
      if (!(A >= 1) || ![A, B, C].every(Number.isInteger)) return null;
      for (let p = A; p >= 1; p--) {
        if (A % p) continue;
        const r = A / p;
        if (C === 0) { if (B % p === 0) return [p, 0, r, B / p]; continue; }
        for (let m = 1; m <= Math.abs(C); m++) {
          if (C % m) continue;
          for (const q of [m, -m]) { const s = C / q; if (p * s + q * r === B) return [p, q, r, s]; }
        }
      }
      return null;
    },
    // Tiles of the area model for (px + q)(rx + s): columns are the pieces of px + q, rows the pieces of rx + s.
    area(p, q, r, s) {
      const cols = [...Array(p).fill({ x: 1, s: 1 }), ...Array(Math.abs(q)).fill({ x: 0, s: sgn(q) })];
      const rows = [...Array(r).fill({ x: 1, s: 1 }), ...Array(Math.abs(s)).fill({ x: 0, s: sgn(s) })];
      return rows.flatMap((R, j) => cols.map((Cc, i) => ({ t: Cc.x && R.x ? 'x2' : Cc.x || R.x ? 'x' : '1', s: Cc.s * R.s, col: i, row: j })));
    },
    // Read a quadratic or a product of brackets: "2x^2 - 5x - 3", "(2x+1)(x-3)", "x(x+4)", "(x+2)^2".
    // Returns {poly: [A, B, C], brackets} or null.
    parse(src) {
      const t = String(src).replace(/\s+/g, '').replace(/[−–]/g, '-').replace(/²/g, '^2').replace(/[*×·]/g, '').replace(/X/g, 'x');
      const poly = u => {
        if (!u || !/^[-+]?[0-9x^+-]+$/.test(u)) return null;
        const r = [0, 0, 0], terms = u.match(/[+-]?[^+-]+/g);
        if (terms.join('') !== u) return null;
        for (const term of terms) {
          const m = term.match(/^([+-]?)(\d*)(x(\^2)?)?$/);
          if (!m || (!m[2] && !m[3])) return null;
          r[m[4] ? 0 : m[3] ? 1 : 2] += (m[1] === '-' ? -1 : 1) * (m[2] ? +m[2] : 1);
        }
        return r;
      };
      const lin = u => { const r = poly(u); return r && !r[0] ? [r[1], r[2]] : null; };
      let m = t.match(/^\(([^()]+)\)\(([^()]+)\)$/) || t.match(/^\(([^()]+)\)\^2$/);
      if (m) { const L = lin(m[1]), R = lin(m[2] || m[1]); return L && R ? { poly: TT.at.expand(L[0], L[1], R[0], R[1]), brackets: true } : null; }
      m = t.match(/^(-?\d*)(x?)\(([^()]+)\)$/);
      if (m && (m[1] || m[2])) {
        const k = m[1] === '-' ? -1 : m[1] ? +m[1] : 1, L = lin(m[3]);
        return L ? { poly: m[2] ? [k * L[0], k * L[1], 0] : [0, k * L[0], k * L[1]], brackets: true } : null;
      }
      const p = poly(t);
      return p ? { poly: p, brackets: false } : null;
    }
  };
  const A = TT.at;
  const same = (p, q) => p.every((v, i) => v === q[i]);
  // ---- Challenge maker (pure): mode 'build' | 'exp' | 'fact', lv 1 Easy, 2 Medium (today's), 3 Hard.
  // {ans: [A, B, C], t, fact?, key}: key is an answer the checker accepts.
  const nz = (lo, hi) => { let v = 0; while (!v) v = TT.rint(lo, hi); return v; };
  const termsTxt = t => t.map(([n, u], i) => (n < 0 ? (i ? ' − ' : '−') : i ? ' + ' : '') + (Math.abs(n) === 1 && u ? '' : Math.abs(n)) + u).join('');
  const hcf3 = (a, b, c) => { const g = (x, y) => y ? g(y, x % y) : Math.abs(x); return g(g(a, b), c); };
  A.makeQ = (mode, lv = 2) => {
    const R = TT.rint;
    let q;
    if (lv === 3) { const i = R(0, A.hard[mode].length - 1); q = { ...A.hard[mode][i](), hk: i }; }
    else if (mode === 'build') {
      const t = lv === 1 ? [[R(1, 3), 'x²'], [R(1, 4), 'x'], [R(1, 6), ''], [R(1, 3), 'x']].sort(() => Math.random() - .5)
        : [[TT.rint(1, 3), 'x²'], [nz(-4, 4), 'x'], [nz(-6, 6), ''], [nz(-2, 2), 'x²'], [nz(-4, 4), 'x'], [nz(-5, 5), '']].sort(() => Math.random() - .5);
      const ans = [0, 0, 0]; t.forEach(([n, u]) => ans[u === 'x²' ? 0 : u === 'x' ? 1 : 2] += n);
      q = { ans, t: `Simplify ${termsTxt(t)}.` };
    } else if (mode === 'exp') {
      const a = lv === 1 ? 1 : TT.pick([1, 1, 1, 2]), b = lv === 1 ? R(1, 5) : nz(-6, 6), d = lv === 1 ? R(1, 5) : nz(-6, 6);
      q = { ans: A.expand(a, b, 1, d), t: `Expand and simplify (${A.lin(a, b)})(${A.lin(1, d)}).`, ex: [a, b, 1, d] };
    } else {
      const b = lv === 1 ? R(1, 5) : nz(-6, 6), d = lv === 1 ? R(1, 5) : nz(-7, 7), poly = A.expand(1, b, 1, d);
      q = { ans: poly, t: `Factorise ${A.str(poly)}.`, fact: true };
    }
    const f = q.fact && A.factorise(...q.ans);
    q.key = q.fact ? A.br(f[0], f[1]) + A.br(f[2], f[3]) : A.str(q.ans);
    return q;
  };
  // Printable worksheet: the same questions, already plain text.
  TT.qmakers.algtiles = { make(lv) { const q = A.makeQ(TT.pick(['build', 'exp', 'fact']), lv); return { q: q.t, a: q.key }; } };
  // Hard kinds (Sec 3) from explicit numbers.
  A.hardQ = {
    // k(…) − m(…) with two quadratics.
    brackets: (k, P, m, Q) => ({ ans: P.map((v, i) => k * v - m * Q[i]), t: `Expand and simplify ${k}(${A.str(P)}) − ${m}(${A.str(Q)}).` }),
    two: (a, b, c, d) => ({ ans: A.expand(a, b, c, d), t: `Expand and simplify (${A.lin(a, b)})(${A.lin(c, d)}).` }),
    square: (a, b) => ({ ans: A.expand(a, b, a, b), t: `Expand and simplify (${A.lin(a, b)})².` }),
    combo: (b, d, c) => { const X = A.expand(1, b, 1, d), Y = A.expand(1, c, 1, c); return { ans: X.map((v, i) => v - Y[i]), t: `Expand and simplify (${A.lin(1, b)})(${A.lin(1, d)}) − (${A.lin(1, c)})².` }; },
    fact: (p, q, r, s) => ({ ans: A.expand(p, q, r, s), t: `Factorise ${A.str(A.expand(p, q, r, s))}.`, fact: true }),
    dos: (a, b) => ({ ans: [a * a, 0, -b * b], t: `Factorise ${A.str([a * a, 0, -b * b])}.`, fact: true })
  };
  {
    const R = TT.rint, PK = TT.pick, H = A.hardQ, quad = () => [R(1, 3), nz(-5, 5), nz(-6, 6)];
    A.hard = {
      build: [() => { let P, Q; do { P = quad(); Q = quad(); } while (same(P, Q)); return H.brackets(R(2, 4), P, R(2, 3), Q); }, () => H.combo(nz(-6, 6), nz(-6, 6), nz(-5, 5))],
      exp: [() => H.two(R(2, 4), nz(-5, 5), R(2, 3), nz(-5, 5)), () => H.square(R(2, 5), nz(-6, 6)), () => H.combo(nz(-6, 6), nz(-6, 6), nz(-5, 5))],
      fact: [
        () => { for (;;) { const p = R(2, 5), r = R(1, 3), q = nz(-6, 6), s = nz(-6, 6), P = A.expand(p, q, r, s); if (hcf3(...P) === 1 && P[1]) return H.fact(p, q, r, s); } },
        () => { for (;;) { const a = R(1, 5), b = R(1, 9); if (hcf3(a * a, 0, b * b) === 1 && !(a === 1 && b === 1)) return H.dos(a, b); } }
      ]
    };
  }
  // {ok, msg} for a typed answer.
  A.checkQ = (q, rawIn) => {
    const raw = String(rawIn).trim();
    if (!raw) return { ok: false, msg: 'Type your answer first.' };
    const p = A.parse(raw);
    if (!p) return { ok: false, msg: q.fact ? 'Write two brackets, like (x + 3)(x − 2).' : 'Write it like 2x^2 - 5x + 3 (use ^2 for squared).' };
    if (!same(p.poly, q.ans)) return { ok: false, msg: `Not yet: that is ${A.str(p.poly)}. ${q.fact ? 'Expand your brackets to check them.' : 'Build it with tiles to check each kind of term.'}` };
    if (q.fact && !p.brackets) return { ok: false, msg: 'That is the same expression. Now write it as two brackets.' };
    if (!q.fact && p.brackets) return { ok: false, msg: 'Right value, but expand the brackets fully.' };
    return { ok: true, msg: `Correct! ${q.fact ? A.str(q.ans) + ' = ' + raw : 'The answer is ' + A.str(q.ans)}.` };
  };

  const MODES = { build: 'Build & simplify', exp: 'Expand', fact: 'Factorise' };
  TT.tools.algtiles = {
    name: 'Algebra tiles', subject: 'Maths', level: 'Sec 1–3',
    blurb: 'Drag x², x and 1 tiles, cancel zero pairs, expand brackets as an area model and factorise quadratics by building a rectangle.',
    mount(el) {
      const st = { mode: 'build', tiles: [], id: 0, ex: [2, 1, 1, -3], fq: [1, 1, -6], busy: false };
      let q = null, drag = null;
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.innerHTML = `
      <style>
        .ag-box{background:#fff;border:1px solid var(--line);border-radius:16px;padding:8px;box-shadow:0 6px 18px rgba(22,24,31,.07)}
        .ag-box svg{width:100%;display:block}
        .ag-mat{touch-action:none;user-select:none;-webkit-user-select:none}
        .ag-t{transition:transform .5s cubic-bezier(.2,.85,.25,1),opacity .4s}
        .ag-t.drag{transition:none;cursor:grabbing}
        .ag-mat .ag-t{cursor:grab}
        .ag-t.gone{opacity:0}
        .ag-in{animation:ag-pop .45s cubic-bezier(.2,.9,.3,1.4) both}
        .ag-in,.ag-zp{transform-box:fill-box;transform-origin:center}
        @keyframes ag-pop{from{opacity:0;transform:scale(.3)}to{opacity:1;transform:none}}
        .ag-zp{animation:ag-pop .5s 1.25s both}
        .ag-fade{opacity:0;transition:opacity .5s .6s}.ag-fade.on{opacity:1}
        .ag-pal{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:10px 0}
        .ag-pal button{display:flex;align-items:center;justify-content:center;gap:8px;min-height:48px;font-weight:600}
        .ag-pal svg{width:34px;height:22px}
        .ag-in2{display:flex;flex-wrap:wrap;gap:8px;align-items:end;margin:10px 0}
        .ag-in2 label{display:block;font-size:14px;margin:0 0 2px}
        .ag-in2 input{width:72px!important;font-size:20px!important;text-align:center}
        .ag-in2 .ag-op{font:600 24px Fredoka,sans-serif;padding-bottom:6px}
        .ag-tab{border-collapse:collapse;font-size:16px;margin:6px 0}.ag-tab td,.ag-tab th{padding:4px 10px;border-bottom:1px solid var(--line);text-align:center}
        @media (prefers-reduced-motion:reduce){.ag-t{transition:none}.ag-in,.ag-zp{animation:none}.ag-fade{transition:none}}
      </style>
      <div class="seg" id="ag-m" role="group" aria-label="Mode">${Object.entries(MODES).map(([k, v]) => `<button data-m="${k}">${v}</button>`).join('')}</div>
      <div class="split" style="margin-top:12px">
        <div>
          <div id="ag-top"></div>
          <div class="ag-box"><div id="ag-pic"></div></div>
          <div class="row" id="ag-ctl" style="margin-top:10px"></div>
        </div>
        <div class="panel">
          <div class="big" id="ag-big" aria-live="polite"></div>
          <div id="ag-info"></div>
          <div class="card">
            <b>Challenge</b>
            <p id="ag-q">Press New question.</p>
            <div class="row"><label for="ag-ans" style="margin:0">Answer</label><input id="ag-ans" placeholder="e.g. 2x^2 - 5x - 3" style="width:190px"><button id="ag-chk">Check</button><button class="pri" id="ag-new">New question</button>${TT.levelSel('ag')}</div>
            <p id="ag-r" aria-live="polite"></p>
          </div>
        </div>
      </div>`;
      const $ = id => el.querySelector('#' + id);
      const DEFS = `<defs>${[['x2p', '#5b78f0', '#3653d4'], ['xp', '#22a56c', '#0b7a4b'], ['1p', '#ffc93d', '#f2a900'], ['x2n', '#ef6a96', '#d6336c'], ['xn', '#ef6a96', '#c22a5e'], ['1n', '#f58cae', '#d6336c']]
        .map(([id, a, b]) => `<linearGradient id="ag-${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`).join('')}
        <filter id="ag-sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="2" stdDeviation="1.8" flood-color="#16181f" flood-opacity=".22"/></filter>
        <pattern id="ag-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#eef0f5" stroke-width="1"/></pattern></defs>`;
      // One tile, top-left at 0,0.
      const tileSVG = (t, s, w, h) => {
        const lab = (s < 0 ? '−' : '') + (t === 'x2' ? 'x²' : t), fs = t === '1' ? Math.min(15, w * .55) : t === 'x2' ? 22 : 17;
        return `<rect width="${w}" height="${h}" rx="5" fill="url(#ag-${t}${s > 0 ? 'p' : 'n'})" filter="url(#ag-sh)"/>
          <rect x="1.5" y="1.5" width="${w - 3}" height="${h - 3}" rx="4" fill="none" stroke="#fff" stroke-opacity=".45"/>
          <text x="${w / 2}" y="${h / 2 + fs * .36}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="${t === '1' && s > 0 ? '#3d2c00' : '#fff'}" font-family="Fredoka,system-ui,sans-serif" font-style="${t === '1' ? 'normal' : 'italic'}">${lab}</text>`;
      };
      const mini = (t, s) => { const [w, h] = { x2: [22, 22], x: [34, 12], 1: [12, 12] }[t]; return `<svg viewBox="-2 -2 ${w + 4} ${h + 4}" aria-hidden="true">${DEFS}${tileSVG(t, s, w, h).replace(/<text[\s\S]*<\/text>/, '')}</svg>`; };
      const out = (ok, m) => { $('ag-r').className = ok ? 'ok' : 'bad'; $('ag-r').textContent = m; };

      // ================= Build & simplify =================
      const U = 30, X = 84, MW = 640;
      const dim = t => t === 'x2' ? [X, X] : t === 'x' ? [X, U] : [U, U];
      let MH = 380;
      const ORDER = ['x21', 'x2-1', 'x1', 'x-1', '11', '1-1'];
      const tidy = () => {
        let x = 16, y = 16, rowH = 0, prev = null;
        [...st.tiles].sort((a, b) => ORDER.indexOf(a.t + a.s) - ORDER.indexOf(b.t + b.s)).forEach(t => {
          const [w, h] = dim(t.t), g = t.t + t.s;
          if (prev && g !== prev) x += 18;
          if (x + w > MW - 12) { x = 16; y += rowH + 12; rowH = 0; }
          t.x = x; t.y = y; x += w + 8; rowH = Math.max(rowH, h); prev = g;
        });
        MH = Math.max(380, y + rowH + 20);
      };
      const free = t => {
        const [w, h] = dim(t.t);
        for (let y = 16; y + h < MH - 8; y += 12) for (let x = 16; x + w < MW - 8; x += 12)
          if (!st.tiles.some(o => { const [ow, oh] = dim(o.t); return x < o.x + ow + 6 && o.x < x + w + 6 && y < o.y + oh + 6 && o.y < y + h + 6; })) { t.x = x; t.y = y; return true; }
        return false;
      };
      const tileG = (t, cls = '') => {
        const [w, h] = dim(t.t), pad = t.t === 'x2' ? 0 : 8;
        return `<g class="ag-t" data-id="${t.id}" style="transform:translate(${t.x}px,${t.y}px)" role="img" aria-label="${t.s < 0 ? 'negative' : 'positive'} ${t.t === 'x2' ? 'x squared' : t.t} tile"><g class="${cls}">
          <rect x="${-pad}" y="${-pad}" width="${w + 2 * pad}" height="${h + 2 * pad}" fill="transparent"/>${tileSVG(t.t, t.s, w, h)}</g></g>`;
      };
      const drawMat = (fresh = []) => {
        $('ag-pic').innerHTML = `<svg class="ag-mat" id="ag-svg" viewBox="0 0 ${MW} ${MH}" aria-label="Tile mat: drag tiles; drop a tile on its opposite to cancel a zero pair">${DEFS}
          <rect x="2" y="2" width="${MW - 4}" height="${MH - 4}" rx="14" fill="url(#ag-grid)" stroke="#d5d9e3" stroke-width="2"/>
          ${st.tiles.map(t => tileG(t, fresh.includes(t) ? 'ag-in' : '')).join('')}</svg>`;
        const svg = $('ag-svg');
        const pt = e => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
        svg.onpointerdown = e => {
          const g = e.target.closest('[data-id]'); if (!g || st.busy) return;
          const t = st.tiles.find(x => x.id === +g.dataset.id), p = pt(e);
          drag = { t, g, dx: p.x - t.x, dy: p.y - t.y };
          g.classList.add('drag'); svg.appendChild(g); g.setPointerCapture(e.pointerId); e.preventDefault();
        };
        svg.onpointermove = e => {
          if (!drag) return;
          const p = pt(e), [w, h] = dim(drag.t.t);
          drag.t.x = Math.max(4, Math.min(MW - w - 4, p.x - drag.dx)); drag.t.y = Math.max(4, Math.min(MH - h - 4, p.y - drag.dy));
          drag.g.style.transform = `translate(${drag.t.x}px,${drag.t.y}px)`;
        };
        svg.onpointerup = svg.onpointercancel = () => {
          if (!drag) return;
          const { t, g } = drag; drag = null; g.classList.remove('drag');
          const [w, h] = dim(t.t);
          // Dropped on its opposite? Overlap of at least 40% of the tile cancels the pair.
          const hit = st.tiles.find(o => o !== t && o.t === t.t && o.s === -t.s && Math.max(0, Math.min(o.x + w, t.x + w) - Math.max(o.x, t.x)) * Math.max(0, Math.min(o.y + h, t.y + h) - Math.max(o.y, t.y)) > .4 * w * h);
          if (hit) cancel([[t, hit]]); else info();
        };
        info();
      };
      // Slide each pair together, fade them out, then take them off the mat.
      const cancel = pairs => {
        if (!pairs.length) return;
        st.busy = true;
        pairs.forEach(([a, b], i) => setTimeout(() => {
          if (!el.isConnected) return;
          const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
          [a, b].forEach(t => { t.x = mx; t.y = my; const g = el.querySelector(`[data-id="${t.id}"]`); if (g) { g.style.transform = `translate(${mx}px,${my}px)`; setTimeout(() => g.classList.add('gone'), still ? 0 : 420); } });
        }, still ? 0 : i * 180));
        setTimeout(() => {
          if (!el.isConnected) return;
          const gone = new Set(pairs.flat());
          st.tiles = st.tiles.filter(t => !gone.has(t)); st.busy = false;
          if (st.mode !== 'build') return; // the tutor switched mode mid-animation
          drawMat();
          $('ag-info').insertAdjacentHTML('afterbegin', `<p class="ok">${pairs.length} zero pair${pairs.length > 1 ? 's' : ''} removed: a tile and its opposite add to 0.</p>`);
        }, still ? 50 : pairs.length * 180 + 900);
      };
      const info = () => {
        if (st.mode !== 'build') return;
        const c = A.collect(st.tiles), zp = A.zeroPairs(st.tiles), n = (k, s) => st.tiles.filter(t => t.t === k && t.s === s).length;
        const nm = { x2: 'x²', x: 'x', 1: '1' };
        $('ag-big').textContent = A.str(c);
        const zps = Object.values(zp).reduce((a, b) => a + b, 0);
        $('ag-info').innerHTML = `<table class="ag-tab"><tr><th>Tile</th><th>Positive</th><th>Negative</th><th>Together</th></tr>
          ${['x2', 'x', '1'].map(k => `<tr><td><i>${nm[k]}</i></td><td>${n(k, 1)}</td><td>${n(k, -1)}</td><td><b>${n(k, 1) - n(k, -1)}${k === '1' ? '' : (k === 'x' ? 'x' : 'x²')}</b></td></tr>`).join('')}</table>
          <ol class="steps"><li>Like terms are the same shape of tile: only x² tiles combine with x² tiles, x with x, 1 with 1.</li>
          <li>${zps ? `There ${zps > 1 ? 'are' : 'is'} ${zps} zero pair${zps > 1 ? 's' : ''} on the mat. A positive and a negative tile of the same shape add to 0, so removing them leaves the value the same. Drag one onto the other, or press Remove zero pairs.` : 'No zero pairs left: this is the simplified expression.'}</li></ol>`;
      };
      const setBuild = tiles => { st.tiles = tiles.map(t => ({ ...t, id: st.id++ })); tidy(); drawMat(st.tiles); };
      const build = () => {
        $('ag-top').innerHTML = `<div class="ag-pal" role="group" aria-label="Add a tile">${[['x2', 1], ['x', 1], ['1', 1], ['x2', -1], ['x', -1], ['1', -1]].map(([t, s]) =>
          `<button data-t="${t}" data-s="${s}" aria-label="Add a ${s < 0 ? 'negative' : 'positive'} ${t === 'x2' ? 'x squared' : t} tile">${mini(t, s)} ${s < 0 ? '−' : '+'}${t === 'x2' ? 'x²' : t}</button>`).join('')}</div>`;
        $('ag-ctl').innerHTML = '<button class="pri" id="ag-zero">Remove zero pairs</button><button id="ag-tidy">Tidy up</button><button id="ag-rand">New expression</button><button id="ag-clear">Clear</button>';
        $('ag-top').querySelectorAll('[data-t]').forEach(b => b.onclick = () => {
          if (st.busy) return;
          if (st.tiles.length >= 40) return out(false, 'That is plenty of tiles: remove some first.');
          const t = { t: b.dataset.t, s: +b.dataset.s, id: st.id++ };
          if (!free(t)) { st.tiles.push(t); tidy(); drawMat([t]); return; }
          st.tiles.push(t); drawMat([t]);
        });
        $('ag-zero').onclick = () => {
          if (st.busy) return;
          const pairs = [];
          for (const k of ['x2', 'x', '1']) { const P = st.tiles.filter(t => t.t === k && t.s > 0), N = st.tiles.filter(t => t.t === k && t.s < 0); for (let i = 0; i < Math.min(P.length, N.length); i++) pairs.push([P[i], N[i]]); }
          if (!pairs.length) { $('ag-info').insertAdjacentHTML('afterbegin', '<p class="note">No zero pairs to remove.</p>'); return; }
          cancel(pairs);
        };
        $('ag-tidy').onclick = () => { if (st.busy) return; const h = MH; tidy(); if (MH !== h) drawMat(); else st.tiles.forEach(t => { const g = el.querySelector(`[data-id="${t.id}"]`); if (g) g.style.transform = `translate(${t.x}px,${t.y}px)`; }); };
        $('ag-clear').onclick = () => { if (st.busy) return; st.tiles = []; MH = 380; drawMat(); };
        $('ag-rand').onclick = () => { if (st.busy) return; const r = () => TT.rint(0, 3); setBuild([['x2', r(), TT.rint(0, 2)], ['x', r(), r()], ['1', r(), r()]].flatMap(([t, p, n]) => [...Array(p).fill({ t, s: 1 }), ...Array(n).fill({ t, s: -1 })])); };
        if (!st.tiles.length) setBuild([...A.tiles([2, 3, 2]), ...A.tiles([-1, -1, -4])]); else { tidy(); drawMat(); }
      };

      // ================= Area model (expand and factorise) =================
      const AU = 26, AX = 78, GAP = 3;
      // Draws (px+q) along the top and (rx+s) down the side. from: optional loose positions to slide in from.
      const areaSVG = (p, q, r, s, pile) => {
        const tiles = A.area(p, q, r, s), cw = i => i < p ? AX : AU, rh = j => j < r ? AX : AU;
        const cx = [], ry = [];
        let x = 90; for (let i = 0; i < p + Math.abs(q); i++) { cx.push(x); x += cw(i) + GAP; }
        let y = 74; for (let j = 0; j < r + Math.abs(s); j++) { ry.push(y); y += rh(j) + GAP; }
        const W = Math.max(x + 30, 420), Ht = y + 24;
        const topLab = cx.map((x0, i) => `<text x="${x0 + cw(i) / 2}" y="62" text-anchor="middle" font-size="16" font-weight="700" fill="${i < p ? '#16181f' : q < 0 ? '#d6336c' : '#16181f'}" font-family="Fredoka,system-ui,sans-serif">${i < p ? 'x' : q < 0 ? '−1' : '1'}</text>`).join('');
        const sideLab = ry.map((y0, j) => `<text x="76" y="${y0 + rh(j) / 2 + 6}" text-anchor="end" font-size="16" font-weight="700" fill="${j < r ? '#16181f' : s < 0 ? '#d6336c' : '#16181f'}" font-family="Fredoka,system-ui,sans-serif">${j < r ? 'x' : s < 0 ? '−1' : '1'}</text>`).join('');
        const head = `<text x="${(90 + x) / 2}" y="30" text-anchor="middle" font-size="22" font-weight="700" fill="#3653d4" font-family="Fredoka,system-ui,sans-serif">(${A.lin(p, q)})</text>
          <text x="30" y="${(74 + y) / 2}" text-anchor="middle" font-size="22" font-weight="700" fill="#5f3dc4" font-family="Fredoka,system-ui,sans-serif" transform="rotate(-90 30 ${(74 + y) / 2})">(${A.lin(r, s)})</text>
          <path d="M90 44H${x - GAP}" stroke="#3653d4" stroke-width="2" stroke-linecap="round"/><path d="M50 74V${y - GAP}" stroke="#5f3dc4" stroke-width="2" stroke-linecap="round"/>`;
        const order = { x2: 0, x: 1, 1: 2 };
        // Pile: match each rectangle tile to a loose tile of the same kind; the rest are added zero pairs.
        const left = pile ? pile.map(t => ({ ...t })) : null;
        const body = tiles.map((t, k) => {
          const w = cw(t.col), h = rh(t.row), X0 = cx[t.col], Y0 = ry[t.row];
          let from = `translate(${X0}px,${Y0}px)`, cls = 'ag-in', extra = '';
          if (left) {
            const i = left.findIndex(o => o.t === t.t && o.s === t.s && !o.used);
            if (i >= 0) { left[i].used = true; from = `translate(${left[i].x}px,${left[i].y}px)`; cls = ''; }
            else { cls = 'ag-zp'; extra = `<rect x="-3" y="-3" width="${w + 6}" height="${h + 6}" rx="7" fill="none" stroke="#16181f" stroke-width="1.5" stroke-dasharray="4 3"/>`; }
          }
          const delay = left ? '' : `animation-delay:${(order[t.t] * .35 + k * .03).toFixed(2)}s`;
          // Outer g moves (transition), inner g pops in (animation), so the two transforms never fight.
          return `<g class="ag-t" data-to="translate(${X0}px,${Y0}px)" style="transform:${from}"><g class="${cls}" style="${delay}">${tileSVG(t.t, t.s, w, h)}${extra}</g></g>`;
        }).join('');
        return { svg: `<svg viewBox="0 0 ${W} ${Ht}" style="max-height:520px">${DEFS}<g class="${pile ? 'ag-fade' : ''}">${head}${topLab}${sideLab}</g>${body}</svg>`, tiles };
      };
      const numIn = (id, v, lab, min, max) => `<span><label for="ag-${id}">${lab}</label><input id="ag-${id}" type="number" inputmode="numeric" min="${min}" max="${max}" value="${v}"></span>`;
      const wire = (keys, arr, lim, redraw) => keys.forEach((k, i) => $('ag-' + k).oninput = e => {
        const v = Math.round(+e.target.value);
        if (e.target.value === '' || !Number.isFinite(v)) return;
        if (v < lim[i][0] || v > lim[i][1]) { $('ag-big').textContent = `Use ${keys[i]} from ${lim[i][0]} to ${lim[i][1]}.`; return; }
        arr[i] = v; redraw();
      });

      const expand = () => {
        $('ag-top').innerHTML = `<div class="ag-in2"><span class="ag-op">(</span>${numIn('a', st.ex[0], 'a', 1, 3)}<span class="ag-op">x +</span>${numIn('b', st.ex[1], 'b', -6, 6)}<span class="ag-op">)(</span>${numIn('c', st.ex[2], 'c', 1, 3)}<span class="ag-op">x +</span>${numIn('d', st.ex[3], 'd', -6, 6)}<span class="ag-op">)</span></div>`;
        $('ag-ctl').innerHTML = '<button class="pri" id="ag-replay">Build it again</button>' + [[1, 2, 1, 3], [2, 1, 1, -3], [1, -4, 1, -4], [1, 5, 1, -5], [3, -1, 1, 2]].map(e => `<button class="chip" data-e="${e}">(${A.lin(e[0], e[1])})(${A.lin(e[2], e[3])})</button>`).join('');
        const draw = () => {
          const [a, b, c, d] = st.ex, r = A.expand(a, b, c, d);
          $('ag-pic').innerHTML = areaSVG(a, b, c, d).svg;
          $('ag-big').textContent = `(${A.lin(a, b)})(${A.lin(c, d)}) = ${A.str(r)}`;
          const xs = [a * d, b * c], mixed = xs[0] * xs[1] < 0;
          const tm = (m, u) => `${m < 0 ? '(−' + (Math.abs(m) === 1 && u ? '' : Math.abs(m)) + u + ')' : (m === 1 && u ? '' : m) + u}`;
          $('ag-info').innerHTML = `<ol class="steps">
            <li>The rectangle is (${TT.esc(A.lin(a, b))}) wide and (${TT.esc(A.lin(c, d))}) tall. Its area is the product.</li>
            <li>Each tile is width × height: x × x = x², x × 1 = x and 1 × 1 = 1. A negative side times a positive side gives a negative (rose) tile; negative × negative is positive.</li>
            <li>Multiply every term in the first bracket by every term in the second:<br><code>${a === 1 ? '' : a}x × ${c === 1 ? '' : c}x + ${tm(a, 'x')} × ${tm(d, '')} + ${tm(b, '')} × ${tm(c, 'x')} + ${tm(b, '')} × ${tm(d, '')}</code></li>
            <li>That gives <code>${TT.esc(A.str([a * c, 0, 0]))} ${xs.map(v => (v < 0 ? '− ' : '+ ') + (Math.abs(v) === 1 ? '' : Math.abs(v)) + 'x').join(' ')} ${b * d < 0 ? '− ' + Math.abs(b * d) : '+ ' + b * d}</code></li>
            <li>Collect like terms${mixed ? ` (the ${Math.min(Math.abs(xs[0]), Math.abs(xs[1]))} zero pair${Math.min(Math.abs(xs[0]), Math.abs(xs[1])) > 1 ? 's' : ''} of x tiles cancel)` : ''}: <code>${TT.esc(A.str(r))}</code></li></ol>`;
        };
        wire(['a', 'b', 'c', 'd'], st.ex, [[1, 3], [-6, 6], [1, 3], [-6, 6]], draw);
        $('ag-replay').onclick = draw;
        $('ag-ctl').querySelectorAll('[data-e]').forEach(b => b.onclick = () => { st.ex = b.dataset.e.split(',').map(Number); expand(); });
        draw();
      };

      const fact = () => {
        const [a0, b0, c0] = st.fq;
        $('ag-top').innerHTML = `<div class="ag-in2">${numIn('A', a0, 'x² tiles', 1, 3)}<span class="ag-op">x² +</span>${numIn('B', b0, 'x tiles', -12, 12)}<span class="ag-op">x +</span>${numIn('C', c0, 'unit tiles', -24, 24)}</div>`;
        $('ag-ctl').innerHTML = '<button class="pri" id="ag-arr">Arrange into a rectangle</button>' + [[1, 5, 6], [1, 1, -6], [1, 0, -9], [1, 4, 0], [2, 7, 3], [1, 1, 1]].map(e => `<button class="chip" data-e="${e}">${A.str(e)}</button>`).join('');
        let timer = null;
        const draw = () => {
          clearTimeout(timer);
          const [Aa, B, C] = st.fq, f = A.factorise(Aa, B, C);
          $('ag-big').textContent = A.str(st.fq) + (f ? ' = …' : '');
          // Loose pile in rows, the same size of picture as the rectangle so the tiles glide into place.
          const loose = A.tiles(st.fq);
          let x = 90, y = 74, rowH = 0;
          loose.forEach(t => { const w = t.t === '1' ? AU : AX, h = t.t === '1' ? AU : AX; if (x + w > 520) { x = 90; y += rowH + 10; rowH = 0; } t.x = x + TT.rint(-4, 4); t.y = y + TT.rint(-3, 3); x += w + 10; rowH = Math.max(rowH, h); });
          if (!f) {
            const W = 560, Ht = y + rowH + 30;
            $('ag-pic').innerHTML = `<svg viewBox="0 0 ${W} ${Ht}">${DEFS}${loose.map((t, k) => `<g style="transform:translate(${t.x}px,${t.y}px)"><g class="ag-in" style="animation-delay:${k * .04}s">${tileSVG(t.t, t.s, t.t === '1' ? AU : AX, t.t === 'x2' ? AX : AU)}</g></g>`).join('')}</svg>`;
            $('ag-info').innerHTML = `<ol class="steps"><li>Try every way of arranging these tiles into one rectangle, adding zero pairs of x tiles if needed.</li><li class="bad">No arrangement works: there are no two whole numbers that multiply to ${A.str([0, 0, C * Aa])} and add to ${B}${Aa > 1 ? ' (after allowing for the x² tiles)' : ''}. So ${TT.esc(A.str(st.fq))} does not factorise with whole numbers.</li></ol>`;
            return;
          }
          const [p, q, r, s] = f, res = areaSVG(p, q, r, s, loose), extra = res.tiles.length - loose.length;
          $('ag-pic').innerHTML = res.svg;
          const go = () => {
            if (!el.isConnected || st.mode !== 'fact') return;
            el.querySelectorAll('#ag-pic [data-to]').forEach(g => { g.style.transform = g.dataset.to; });
            el.querySelector('#ag-pic .ag-fade')?.classList.add('on');
            $('ag-big').textContent = `${A.str(st.fq)} = ${A.br(p, q)}${A.br(r, s)}`;
          };
          timer = setTimeout(go, still ? 0 : 700);
          $('ag-arr').onclick = () => { draw(); };
          const pairs = extra / 2;
          $('ag-info').innerHTML = `<ol class="steps">
            <li>Start with the tiles for ${TT.esc(A.str(st.fq))}. Put the x² tile${Aa > 1 ? 's' : ''} in the top-left corner and the unit tiles in the bottom-right corner.</li>
            <li>The unit tiles make a ${Math.abs(q)} by ${Math.abs(s)} block, so the two numbers multiply to ${q * s}${C === 0 ? ' (there are none here)' : ''}.</li>
            ${pairs ? `<li>To fill the gaps, add ${pairs} zero pair${pairs > 1 ? 's' : ''} of x tiles (dashed): ${pairs} positive and ${pairs} negative. Together they add 0, so the expression does not change.</li>` : `<li>The ${Math.abs(B)} x tile${Math.abs(B) === 1 ? '' : 's'} fill the two gaps exactly.</li>`}
            <li>Read the sides: the top is ${TT.esc(A.lin(p, q))} and the side is ${TT.esc(A.lin(r, s))}.</li>
            <li>So <code>${TT.esc(A.str(st.fq))} = ${TT.esc(A.br(p, q))}${TT.esc(A.br(r, s))}</code>. Check by expanding: ${TT.esc(A.str(A.expand(p, q, r, s)))}.</li></ol>`;
        };
        wire(['A', 'B', 'C'], st.fq, [[1, 3], [-12, 12], [-24, 24]], draw);
        $('ag-arr').onclick = draw;
        $('ag-ctl').querySelectorAll('[data-e]').forEach(b => b.onclick = () => { st.fq = b.dataset.e.split(',').map(Number); fact(); });
        draw();
      };

      const setMode = m => {
        st.mode = m; q = null; $('ag-q').textContent = 'Press New question.'; $('ag-r').textContent = ''; $('ag-ans').value = '';
        el.querySelectorAll('#ag-m button').forEach(x => x.setAttribute('aria-pressed', x.dataset.m === m));
        $('ag-ans').placeholder = m === 'fact' ? 'e.g. (x+3)(x-2)' : 'e.g. 2x^2 - 5x - 3';
        ({ build, exp: expand, fact })[m]();
      };
      el.querySelectorAll('#ag-m button').forEach(x => x.onclick = () => setMode(x.dataset.m));

      // ================= Challenge =================
      $('ag-new').onclick = () => {
        q = A.makeQ(st.mode, TT.level('ag'));
        $('ag-q').textContent = q.t; $('ag-ans').value = ''; $('ag-r').textContent = '';
      };
      $('ag-chk').onclick = () => {
        if (!q) return;
        const res = A.checkQ(q, $('ag-ans').value);
        out(res.ok, res.msg);
      };
      setMode('build');
    }
  };
})(globalThis.TT = globalThis.TT || {});
