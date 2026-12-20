// Adaptations (Science, P6): look closely at living things, sort adaptations, and play hide and seek with a bird.
// Pictures and questions are in tools/primary-kit.js. Nothing is typed, saved or sent.
(TT => {
  const tx = (x, y, s, z = 15, a = 'middle', c = '#14161f') => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="${z}" font-weight="700" fill="${c}">${s}</text>`;
  const ease = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  // A small bird: a body, head, beak and eye, so it reads as a bird at this size.
  const bird = (x, y) => `<g aria-hidden="true" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><ellipse cx="0" cy="0" rx="14" ry="9" fill="#ffcc29" stroke="#14161f" stroke-width="2"/><circle cx="12" cy="-6" r="6" fill="#ffcc29" stroke="#14161f" stroke-width="2"/><path d="M17 -8L26 -4L17 -2Z" fill="#c92a2a" stroke="#14161f" stroke-width="1"/><circle cx="13" cy="-7" r="1.6" fill="#14161f"/></g>`;
  const KIND_TEXT = { structural: 'a body part or feature', behavioural: 'an action' };
  TT.tools.adaptations = {
    name: 'Adaptations', subject: 'Science', level: 'P6',
    blurb: 'Find how living things suit the places they live in, sort them, and play hide and seek.',
    mount(el) {
      const { LIVING, pictures, KINDS, PURPOSES, SORT, hide, HIDE_SAY } = TT.primaryKit;
      const LKEYS = Object.keys(LIVING);
      let mode = 'look', lk = LKEYS[0], found = new Set(), last = null, chainTok = 0;
      let order = [], pos = 0, step = 'kind', ok = false, score = 0, back = 'leaves', guessMsg = '', stopA = null;
      el.innerHTML = `<div class="split"><div>
        <div class="seg" role="group" aria-label="Topic"><button data-m="look" aria-pressed="true">Look closely</button><button data-m="sort" aria-pressed="false">Sort it</button><button data-m="seek" aria-pressed="false">Hide and seek</button></div>
        <div id="adp-look">
          <div class="seg" role="group" aria-label="Living thing" id="adp-living">${LKEYS.map((k, i) => `<button data-l="${k}" aria-pressed="${i === 0}">${TT.esc(LIVING[k].name)}</button>`).join('')}</div>
          <p class="note" id="adp-place"></p>
          <div id="adp-box" role="img" style="margin-top:8px"></div>
          <p id="adp-count" aria-live="polite"></p>
          <div class="row" id="adp-parts"></div>
          <div class="card" id="adp-chain" aria-live="polite" style="min-height:3em"></div>
        </div>
        <div id="adp-sort" hidden>
          <p id="adp-scount" aria-live="polite"></p>
          <div class="card"><p id="adp-ctext" style="margin:0"></p><p id="adp-qtext"><b></b></p></div>
          <div class="row" id="adp-ans"></div>
          <p id="adp-fb" aria-live="polite"></p>
        </div>
        <div id="adp-seek" hidden>
          <div class="seg" role="group" aria-label="Background" id="adp-back"><button data-b="leaves" aria-pressed="true">Green leaves</button><button data-b="bark" aria-pressed="false">Brown bark</button></div>
          <div id="adp-hbox" role="img" style="margin-top:8px"></div>
          <p class="note" id="adp-hdesc"></p>
          <p><b>Which insects will be left?</b></p>
          <div class="row" id="adp-hq"><button data-g="green">Green</button><button data-g="brown">Brown</button></div>
          <p id="adp-hfb" aria-live="polite"></p>
          <div class="row"><button id="adp-send" class="pri">Send the bird</button></div>
          <p class="note">${HIDE_SAY.note}</p>
        </div>
      </div>
      <div class="panel"><div class="card"><b>Challenge</b><p id="padp-q">Press New question.</p><div class="row" id="padp-o"></div><div class="row"><button class="pri" id="padp-new">New question</button>${TT.levelSel('padp')}</div><p id="padp-r" aria-live="polite"></p></div></div></div>`;
      const $ = id => el.querySelector('#' + id);
      const mark = (box, attr, val) => el.querySelectorAll(`#${box} [${attr}]`).forEach(b => b.setAttribute('aria-pressed', String(b.getAttribute(attr) === String(val))));
      // One short movement. Reduced motion jumps to the end. Returns a cancel function.
      const anim = (ms, fn, done) => {
        if (TT.geoStill()) { fn(1); done(); return () => {}; }
        let raf = 0; const t0 = performance.now();
        const f = now => {
          if (!el.isConnected) return; // stops when the tool closes
          // The first frame's time can be a little before t0, so clamp at 0 as well as 1.
          const t = Math.max(0, Math.min(1, (now - t0) / ms)); fn(t);
          if (t < 1) raf = requestAnimationFrame(f); else { raf = 0; done(); }
        };
        raf = requestAnimationFrame(f);
        return () => cancelAnimationFrame(raf);
      };
      const stopAll = () => { chainTok++; if (stopA) stopA(); stopA = null; };
      // ---------- Look closely ----------
      const kindWord = k => (k === 'structural' ? 'structural (body part)' : 'behavioural (action)');
      const outline = () => {
        const svg = $('adp-box').querySelector('svg');
        svg.querySelectorAll('[data-ol]').forEach(n => n.remove());
        const g = last && svg.querySelector(`[id="${last}"]`); if (!g) return;
        const b = g.getBBox(), r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        r.setAttribute('x', b.x - 6); r.setAttribute('y', b.y - 6); r.setAttribute('width', b.width + 12); r.setAttribute('height', b.height + 12);
        r.setAttribute('fill', 'none'); r.setAttribute('stroke', '#14161f'); r.setAttribute('stroke-width', '3'); r.setAttribute('stroke-dasharray', '8 5');
        r.setAttribute('pointer-events', 'none'); r.setAttribute('data-ol', ''); svg.appendChild(r);
      };
      const renderParts = () => {
        $('adp-parts').innerHTML = LIVING[lk].parts.map(([id, feature]) => `<button data-id="${id}">${found.has(id) ? '✓ ' : ''}${TT.esc(feature)}</button>`).join('');
        $('adp-count').textContent = `Found ${found.size} of ${LIVING[lk].parts.length}`;
      };
      // The chain builds one box at a time: feature, how it helps, so it can. Reduced motion shows all three at once.
      const chain = p => {
        const tok = ++chainTok, box = $('adp-chain');
        const items = [`${p[1]}: ${kindWord(p[2])}`, `How it helps: ${p[3]}.`, `So it can ${p[4]}.`];
        box.innerHTML = '';
        const show = i => {
          if (tok !== chainTok || !el.isConnected) return;
          box.insertAdjacentHTML('beforeend', `<p style="margin:4px 0;padding:8px;border:2px solid var(--line);border-radius:12px;background:#fff">${i ? '↓ ' : ''}${TT.esc(items[i])}</p>`);
          if (i + 1 < items.length) setTimeout(() => show(i + 1), TT.geoStill() ? 0 : 450);
        };
        show(0);
      };
      const setLiving = k => {
        stopAll(); lk = k; found = new Set(); last = null;
        mark('adp-living', 'data-l', k);
        const L = LIVING[k];
        $('adp-place').textContent = `Where it lives: ${L.place}.`;
        $('adp-box').innerHTML = pictures[k];
        $('adp-box').setAttribute('aria-label', `${L.name}. Where it lives: ${L.place}. Parts: ${L.parts.map(p => p[1]).join('; ')}.`);
        $('adp-box').querySelector('svg').querySelectorAll('g[id]').forEach(g => {
          if (!L.parts.some(p => p[0] === g.id)) return;
          g.style.cursor = 'pointer';
          g.onclick = () => pick(g.id);
        });
        $('adp-chain').innerHTML = '';
        renderParts();
      };
      // After a pick the part buttons are drawn again, so keyboard focus goes back to the part just picked.
      const pick = id => {
        const p = LIVING[lk].parts.find(q => q[0] === id); if (!p) return;
        found.add(id); last = id;
        outline(); renderParts();
        $('adp-parts').querySelector(`[data-id="${id}"]`).focus({ preventScroll: true });
        chain(p);
      };
      $('adp-living').onclick = e => { const b = e.target.closest('[data-l]'); if (b) setLiving(b.dataset.l); };
      $('adp-parts').onclick = e => { const b = e.target.closest('[data-id]'); if (b) pick(b.dataset.id); };
      // ---------- Sort it ----------
      // Focus moves to an answer only after the student answers, or presses Next card or Try again.
      const renderCard = focus => {
        const c = SORT[order[pos]];
        $('adp-scount').textContent = `Card ${pos + 1} of ${SORT.length}`;
        $('adp-ctext').textContent = c[0];
        const kind = step === 'kind';
        $('adp-qtext').innerHTML = `<b>${kind ? 'Structural or behavioural?' : 'What does it help with?'}</b>`;
        const list = kind ? KINDS : PURPOSES;
        $('adp-ans').innerHTML = list.map((t, i) => `<button data-${kind ? 'k' : 'p'}="${i}">${TT.esc(t)}</button>`).join('');
        if (focus) $('adp-ans').querySelector('button').focus({ preventScroll: true });
      };
      const startSort = focus => {
        stopAll();
        order = [...SORT.keys()].sort(() => Math.random() - 0.5);
        pos = 0; step = 'kind'; score = 0; ok = false;
        $('adp-fb').textContent = '';
        renderCard(focus);
      };
      $('adp-ans').onclick = e => {
        const b = e.target.closest('button'); if (!b) return;
        const c = SORT[order[pos]];
        if (b.dataset.act === 'next') { pos++; step = 'kind'; ok = false; $('adp-fb').textContent = ''; renderCard(true); return; }
        if (b.dataset.act === 'again') { startSort(true); return; }
        if (b.dataset.k !== undefined) {
          const k = +b.dataset.k; ok = k === c[1];
          const right = KINDS[c[1]];
          $('adp-fb').textContent = ok ? `Right. It is ${right}.` : `Not quite. It is ${right}: ${KIND_TEXT[right]}.`;
          step = 'purpose'; renderCard(true); return;
        }
        const p = +b.dataset.p, right = p === c[2];
        if (right && ok) score++;
        $('adp-fb').textContent = (right ? 'Right. ' : `Not quite. It helps the living thing to ${PURPOSES[c[2]]}. `) + c[3];
        if (pos + 1 < SORT.length) {
          $('adp-ans').innerHTML = '<button data-act="next">Next card</button>';
        } else {
          $('adp-scount').textContent = `Score: ${score} of ${SORT.length}`;
          $('adp-ctext').textContent = 'That was the last card.';
          $('adp-qtext').innerHTML = '';
          $('adp-ans').innerHTML = '<button data-act="again">Try again</button>';
        }
        $('adp-ans').querySelector('button').focus({ preventScroll: true });
      };
      // ---------- Hide and seek ----------
      // The bird flies to each insect that does not match the background, and the insect goes just after it lands.
      // Phase 0 to 5: segment k flies to the k-th insect (first 60 % of it), then the insect goes at k + 0.9.
      const removedIdx = () => [...Array(10).keys()].filter(i => (i % 2 === 0) === (back !== 'leaves'));
      const drawPicture = gone => { $('adp-hbox').innerHTML = hide(back, gone); };
      const describe = gone => {
        const lg = back === 'leaves' ? 5 : 5 - gone, lb = back === 'leaves' ? 5 - gone : 5;
        const label = `${back === 'leaves' ? 'Green leaves' : 'Brown bark'}. Green: 5, brown: 5. Left now: green ${lg}, brown ${lb}.`;
        $('adp-hbox').setAttribute('aria-label', label);
        $('adp-hdesc').textContent = label;
      };
      const setBack = b => {
        stopAll(); back = b; guessMsg = '';
        mark('adp-back', 'data-b', b);
        $('adp-hfb').textContent = '';
        drawPicture(0); describe(0);
      };
      $('adp-back').onclick = e => { const b = e.target.closest('[data-b]'); if (b) setBack(b.dataset.b); };
      $('adp-hq').onclick = e => {
        const b = e.target.closest('[data-g]'); if (!b) return;
        const right = (b.dataset.g === 'green') === (back === 'leaves');
        guessMsg = right ? 'Right.' : 'Not quite.';
        $('adp-hfb').textContent = `${guessMsg} Send the bird to see why.`;
      };
      $('adp-send').onclick = () => {
        stopAll();
        // Where the bird lands: the centre of each insect that will go, read from the picture as it is now.
        drawPicture(0); describe(0); // the start state, once
        const svg = $('adp-hbox').querySelector('svg'), idx = removedIdx();
        const centre = i => { const b = svg.querySelector(`#insect${i}`).getBBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
        const targets = idx.map(centre), start = [30, 30];
        const gone = ph => (ph >= 0.9 ? Math.min(idx.length, Math.floor(ph - 0.9) + 1) : 0);
        const at = ph => {
          const k = Math.max(0, Math.min(Math.floor(ph), idx.length - 1)), f = ph - k;
          const from = k === 0 ? start : targets[k - 1], to = targets[k], e = f < 0.6 ? ease(f / 0.6) : 1;
          return [from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e];
        };
        const frame = ph => {
          let s = hide(back, gone(ph));
          if (ph < idx.length) s = s.replace(/<\/svg>$/, bird(...at(ph)) + '</svg>');
          $('adp-hbox').innerHTML = s;
        };
        stopA = anim(2000, t => frame(t * idx.length), () => {
          drawPicture(idx.length); describe(idx.length); stopA = null;
          $('adp-hfb').textContent = (guessMsg ? guessMsg + ' ' : '') + HIDE_SAY[back];
        });
      };
      // ---------- Modes ----------
      const setMode = m => {
        stopAll(); mode = m;
        el.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === m)));
        $('adp-look').hidden = m !== 'look'; $('adp-sort').hidden = m !== 'sort'; $('adp-seek').hidden = m !== 'seek';
        if (m === 'look') setLiving(LKEYS[0]);
        if (m === 'sort') startSort(false);
        if (m === 'seek') setBack('leaves');
      };
      el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => setMode(b.dataset.m));
      setMode('look');
      TT.geoQuiz(el, 'padp', 'adaptations', TT.primaryKit);
    },
  };
})(globalThis.TT = globalThis.TT || {});
