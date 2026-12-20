// Networks and online safety (Computing, Sec 4): star and mesh routes, error checks, a lost packet, and spotting a scam.
// Pictures: the approved star and mesh drawings in kit-drawings.js.
(TT => {
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const POS = { star: { A: [90, 70], B: [430, 70], C: [90, 214], D: [430, 214], switch: [260, 142] }, mesh: { A: [100, 142], B: [260, 56], C: [260, 228], D: [420, 142] } };
  // Each link: the two nodes it joins. In a star the link name is the device.
  const EDGES = { star: { A: ['A', 'switch'], B: ['B', 'switch'], C: ['C', 'switch'], D: ['D', 'switch'] }, mesh: { AB: ['A', 'B'], AC: ['A', 'C'], BC: ['B', 'C'], BD: ['B', 'D'], CD: ['C', 'D'] } };
  const DEVICES = ['A', 'B', 'C', 'D'];
  const ARQ_CAPS = ['The sender sends a packet.', 'The packet is lost on the way.', 'No acknowledgement comes back before the time runs out.',
    'The sender sends the packet again, and it arrives.', 'The receiver sends an acknowledgement (ACK).'];
  const SCAMS = [
    { text: ['FastParcel: your parcel is held.', 'Pay $1.20 now.', 'fastparcel-sg.example/pay'], sus: [false, true, true],
      why: 'Hurry ("now"), a small payment, and a strange link that is not a known company address.' },
    { text: ['Hi, it\u2019s your bank.', 'Your account closes today.', 'Reply with your OTP.'], sus: [false, true, true],
      why: 'Hurry ("closes today"), and it asks for your OTP. Never share an OTP, even with someone who says they are from your bank.' },
    { text: ['School library: your book is due on Friday.', 'Return it at the counter.'], sus: [false, false],
      why: 'Safe: no link, no request for details, and nothing to hurry for.' },
  ];
  // Shortest route from one node to another over the links still working. Returns the node list, or null.
  const route = (kind, from, to, broken, switchOff) => {
    const adj = {};
    for (const [name, [a, b]] of Object.entries(EDGES[kind])) {
      if (broken.has(name)) continue;
      if (switchOff && (a === 'switch' || b === 'switch')) continue;
      (adj[a] = adj[a] || []).push(b); (adj[b] = adj[b] || []).push(a);
    }
    const prev = { [from]: null }, q = [from];
    while (q.length) { const n = q.shift(); if (n === to) break; for (const m of adj[n] || []) if (!(m in prev)) { prev[m] = n; q.push(m); } }
    if (!(to in prev)) return null;
    const out = []; for (let n = to; n !== null; n = prev[n]) out.unshift(n);
    return out;
  };
  const nm = n => n === 'switch' ? 'the switch' : 'device ' + n;
  // A point part-way along a route of nodes; f from 0 to 1 over the whole route.
  const along = (kind, nodes, f) => {
    const N = nodes.length - 1, k = Math.min(N - 1, Math.floor(f * N + 1e-9)), g = Math.min(1, Math.max(0, f * N - k));
    const [ax, ay] = POS[kind][nodes[k]], [bx, by] = POS[kind][nodes[k + 1]];
    return [ax + (bx - ax) * g, ay + (by - ay) * g];
  };
  TT.tools.netsafety = {
    name: 'Networks and online safety', subject: 'Computing', level: 'Sec 4', blurb: 'How data travels in a star or a mesh network, how errors are found, and how to spot a scam message.',
    mount(el) {
      let mode = 'route', kind = 'star', player = null, sendFrom = 'A', sendTo = 'D';
      const broken = new Set(), off = { v: false };
      const bits = [1, 0, 1, 1, 0, 0, 1, 0], sent = bits.slice();
      el.innerHTML = `<div class="split"><div>
        <div class="seg" role="group" aria-label="Topic"><button data-m="route" aria-pressed="true">Star and mesh</button><button data-m="errors" aria-pressed="false">Error checks</button><button data-m="arq" aria-pressed="false">Lost packet</button><button data-m="scam" aria-pressed="false">Spot the scam</button></div>
        <div id="ns-route">
          <div class="seg" role="group" aria-label="Network type"><button data-k="star" aria-pressed="true">Star</button><button data-k="mesh" aria-pressed="false">Mesh</button></div>
          <div class="row"><label>Sender <select id="ns-from">${DEVICES.map(d => `<option${d === 'A' ? ' selected' : ''}>${d}</option>`).join('')}</select></label><label>Receiver <select id="ns-to"></select></label></div>
          <div class="row"><label>Link <select id="ns-link"></select></label><button id="ns-break">Break this link</button><button id="ns-mend">Mend all links</button><button id="ns-sw">Break the switch</button></div>
          <p id="ns-broken" aria-live="polite"></p>
          <div id="ns-box"></div>
        </div>
        <div id="ns-errors" hidden>
          <p class="note">The last bit is an even parity bit: the total number of 1s, counting it, should be even. Tap a bit to flip it.</p>
          <div class="row" id="ns-bits"></div><p id="ns-pr" aria-live="polite"></p><div class="row"><button id="ns-reset">Reset to the sent byte</button></div>
        </div>
        <div id="ns-scam" hidden>
          <p class="note">Made-up messages. Nothing here is a real company, and no link works. Tap the parts you think are suspicious, then see why.</p>
          <div id="ns-msgs"></div><div class="row"><button id="ns-why" class="pri">See why</button></div><p id="ns-wr" aria-live="polite"></p>
        </div>
        <div id="ns-ctl">${TT.geoControls('ns')}</div>
        <p id="ns-cap" aria-live="polite"></p>
      </div>
      <div class="panel"><div class="card"><b>Challenge</b><p id="ns-q">Press New question.</p><div class="row" id="ns-o"></div><div class="row"><button class="pri" id="ns-new">New question</button>${TT.levelSel('ns')}</div><p id="ns-r" aria-live="polite"></p></div></div></div>`;
      const $ = id => el.querySelector('#' + id);
      const box = $('ns-box');
      const linkNames = () => Object.keys(EDGES[kind]);
      const stepIndex = (t, N) => t === 0 ? 0 : Math.ceil(t * N - 1e-9);
      // The receiver list never offers the sender; if the receiver became the sender, pick the next device.
      const syncReceivers = () => {
        const opts = DEVICES.filter(d => d !== sendFrom);
        if (!opts.includes(sendTo)) sendTo = opts[0];
        $('ns-to').innerHTML = opts.map(d => `<option${d === sendTo ? ' selected' : ''}>${d}</option>`).join('');
      };
      const brokenText = () => {
        const items = [...broken].map(n => kind === 'star' ? `link ${n}` : `link ${n}`);
        if (off.v) items.push('the switch');
        $('ns-broken').textContent = items.length ? `Broken: ${items.join(', ')}.` : 'No broken links.';
      };
      const fillLinks = () => { $('ns-link').innerHTML = linkNames().map(n => `<option>${n}</option>`).join(''); };
      // The picture, with the packet dot and an optional ACK dot.
      const scene = () => {
        TT.geoScene(box, TT.kitDrawings[kind], 1, [], { label: kind === 'star' ? 'Star network' : 'Mesh network' });
        const svg = box.querySelector('svg');
        const dot = (id, fill, txt) => { const c = document.createElementNS(SVG_NS, 'circle'); c.setAttribute('r', '9'); c.setAttribute('fill', fill); c.setAttribute('stroke', '#14161f'); c.setAttribute('stroke-width', '2'); c.setAttribute('data-packet', id); c.setAttribute('display', 'none'); svg.appendChild(c); if (txt) { const t = document.createElementNS(SVG_NS, 'text'); t.setAttribute('data-packet', id + '-label'); t.setAttribute('font-size', '12'); t.setAttribute('font-weight', '700'); t.setAttribute('text-anchor', 'middle'); t.setAttribute('display', 'none'); t.textContent = txt; svg.appendChild(t); } return c; };
        dot('pk', '#c92a2a'); dot('ack', '#2f6fe0', 'ACK');
        applyBreaks();
        return svg;
      };
      const applyBreaks = () => {
        const s = box.querySelector('svg'); if (!s) return;
        for (const n of linkNames()) { const g = s.querySelector(`[data-part="link-${n}"]`); if (g) g.setAttribute('opacity', broken.has(n) ? '0.15' : '1'); }
        const sw = s.querySelector('[data-part="switch"]'); if (sw) sw.setAttribute('opacity', off.v ? '0.15' : '1');
        brokenText();
      };
      const place = (id, x, y, opacity = 1) => {
        const s = box.querySelector('svg'); const c = s.querySelector(`[data-packet="${id}"]`), lb = s.querySelector(`[data-packet="${id}-label"]`);
        c.removeAttribute('display'); c.setAttribute('cx', x.toFixed(1)); c.setAttribute('cy', y.toFixed(1)); c.setAttribute('opacity', opacity.toFixed(2));
        if (lb) { lb.removeAttribute('display'); lb.setAttribute('x', x.toFixed(1)); lb.setAttribute('y', (y - 14).toFixed(1)); }
      };
      const hide = id => { const s = box.querySelector('svg'); if (!s) return; s.querySelector(`[data-packet="${id}"]`).setAttribute('display', 'none'); const lb = s.querySelector(`[data-packet="${id}-label"]`); if (lb) lb.setAttribute('display', 'none'); };
      // Route: one segment per step, then the packet is received.
      const routeDraw = t => {
        const r = route(kind, sendFrom, sendTo, broken, off.v);
        const s = box.querySelector('svg'); if (!s) return;
        if (!r) { hide('pk'); $('ns-cap').textContent = t === 0 ? 'Press Play or Step to start.' : `No route is left from ${sendFrom} to ${sendTo}, so the packet cannot get through.`; return; }
        if (t === 0) { hide('pk'); $('ns-cap').textContent = 'Press Play or Step to start.'; return; }
        // Step s (0-based) is the segment r[s] to r[s+1]; Step 1 finishes the first segment.
        const N = r.length - 1, seg = Math.min(N - 1, Math.max(0, Math.ceil(t * N - 1e-9) - 1)), f = Math.min(1, Math.max(0, t * N - seg));
        const [x, y] = along(kind, r.slice(seg, seg + 2), f);
        place('pk', x, y);
        $('ns-cap').textContent = t >= 1 ? `The packet is received by ${sendTo}.` : `Packet goes from ${nm(r[seg])} to ${nm(r[seg + 1])}.`;
      };
      // Lost packet on the star: A sends, the packet fades at the switch, nothing returns, A sends again, the ACK comes back.
      const ARQ_ROUTE = ['A', 'switch', 'D'];
      const arqDraw = t => {
        const k = stepIndex(t, ARQ_CAPS.length), s = box.querySelector('svg'); if (!s) return;
        const f = t === 0 ? 0 : Math.min(1, Math.max(0, t * ARQ_CAPS.length - (k - 1)));
        hide('pk'); hide('ack');
        if (k === 1) place('pk', ...along('star', ['A', 'switch'], f));
        else if (k === 2) place('pk', ...along('star', ['A', 'switch'], 1), 1 - f);
        else if (k === 3) { /* no packet: nothing comes back */ }
        else if (k === 4) place('pk', ...along('star', ARQ_ROUTE, f));
        else if (k === 5) { place('pk', 260, 142, 0); place('ack', ...along('star', ['D', 'switch', 'A'], f)); }
        $('ns-cap').textContent = t === 0 ? 'Press Play or Step to start.' : ARQ_CAPS[k - 1];
      };
      // Error checks: parity of the 8 bits, and whether it notices.
      const drawBits = () => {
        $('ns-bits').innerHTML = bits.map((b, i) => `<button data-b="${i}" aria-label="Bit ${i + 1}${i === 7 ? ' (parity)' : ''} is ${b}">${b}</button>`).join('');
        el.querySelectorAll('#ns-bits [data-b]').forEach(x => x.onclick = () => { bits[+x.dataset.b] ^= 1; drawBits(); reportBits(); });
      };
      const reportBits = () => {
        const ones = bits.reduce((a, b) => a + b, 0), changed = bits.some((b, i) => b !== sent[i]);
        $('ns-pr').textContent = ones % 2 ? 'Parity notices: the number of 1s is odd, so there is an error.'
          : changed ? 'Parity misses it: the number of 1s is still even. Flipping two bits can go unnoticed.'
          : 'The byte is as sent: the number of 1s is even.';
      };
      const drawFor = t => {
        if (mode === 'route') routeDraw(t);
        else if (mode === 'arq') arqDraw(t);
        else if (mode === 'errors') $('ns-cap').textContent = 'Tap a bit to flip it, and see whether parity notices.';
        else $('ns-cap').textContent = 'Tap the suspicious parts, then press See why.';
      };
      const stepCount = () => mode === 'route' ? (route(kind, sendFrom, sendTo, broken, off.v) || [0, 1]).length - 1 : mode === 'arq' ? ARQ_CAPS.length : 1;
      const setMode = m => {
        mode = m;
        el.querySelectorAll('[data-m]').forEach(y => y.setAttribute('aria-pressed', String(y.dataset.m === m)));
        $('ns-route').hidden = m !== 'route' && m !== 'arq';
        $('ns-errors').hidden = m !== 'errors'; $('ns-scam').hidden = m !== 'scam';
        $('ns-broken').hidden = m !== 'route';
        $('ns-ctl').hidden = m === 'errors' || m === 'scam';
        $('ns-cap').textContent = '';
        // Route and lost packet use the picture; the lost packet always uses the star.
        el.querySelector('#ns-route .seg').hidden = m === 'arq';
        el.querySelector('#ns-from').parentElement.parentElement.hidden = m === 'arq';
        $('ns-link').parentElement.parentElement.hidden = m === 'arq';
        if (m === 'arq') { kind = 'star'; broken.clear(); off.v = false; $('ns-sw').hidden = false; }
        el.querySelectorAll('[data-k]').forEach(y => y.setAttribute('aria-pressed', String(y.dataset.k === kind)));
        if (m === 'route' || m === 'arq') scene();
        if (m === 'errors') { drawBits(); reportBits(); }
        if (player) player.stop();
        player = TT.geoPlayer(el, 'ns', stepCount, drawFor, 6000);
      };
      // Route picks
      el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
        kind = b.dataset.k; broken.clear(); off.v = false;
        el.querySelectorAll('[data-k]').forEach(y => y.setAttribute('aria-pressed', String(y === b)));
        $('ns-sw').hidden = kind !== 'star'; fillLinks(); scene(); player.reset();
      });
      $('ns-from').onchange = e => { sendFrom = e.target.value; syncReceivers(); scene(); player.reset(); };
      $('ns-to').onchange = e => { sendTo = e.target.value; scene(); player.reset(); };
      $('ns-break').onclick = () => { broken.add($('ns-link').value); applyBreaks(); player.reset(); };
      $('ns-mend').onclick = () => { broken.clear(); off.v = false; applyBreaks(); player.reset(); };
      $('ns-sw').onclick = () => { off.v = true; applyBreaks(); player.reset(); };
      $('ns-reset').onclick = () => { bits.splice(0, 8, ...sent); drawBits(); reportBits(); };
      // Scam messages: each part is a button that can be pressed.
      $('ns-msgs').innerHTML = SCAMS.map((m, i) => `<div class="card" style="margin-bottom:8px">${m.text.map((s, j) => `<button data-s="${i}-${j}" aria-pressed="false">${TT.esc(s)}</button>`).join(' ')}</div>`).join('');
      el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')));
      $('ns-why').onclick = () => {
        let found = 0, total = 0, mistaken = 0;
        SCAMS.forEach((m, i) => m.sus.forEach((s, j) => {
          const tapped = el.querySelector(`[data-s="${i}-${j}"]`).getAttribute('aria-pressed') === 'true';
          if (s) { total++; if (tapped) found++; } else if (tapped) mistaken++;
        }));
        $('ns-wr').innerHTML = `<b>You found ${found} of ${total} suspicious parts. Tapped by mistake: ${mistaken}.</b>` + SCAMS.map((m, i) => `<br>Message ${'abc'[i]}: ${TT.esc(m.why)}`).join('');
      };
      el.querySelectorAll('[data-m]').forEach(x => x.onclick = () => setMode(x.dataset.m));
      // Starting picks: sender A, receiver D.
      fillLinks(); syncReceivers(); $('ns-sw').hidden = kind !== 'star';
      setMode('route');
      TT.geoQuiz(el, 'ns', 'netsafety', TT.kitBank);
    },
  };
})(globalThis.TT = globalThis.TT || {});
