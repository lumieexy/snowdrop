// Inside a computer (Computing, Sec 3): reading and writing memory on the buses, switching off, units, and storage.
// Picture: the approved buses drawing in kit-drawings.js. No fetch-decode-execute here: the lesson does not teach it.
(TT => {
  const CELL_Y = { 20: 111, 21: 147, 22: 183 }, CELL_X = 380;
  const VALUE = { 20: '45', 21: '72', 22: '9' };
  const MULT = { kB: 1, MB: 2, GB: 3, TB: 4 };
  const STORAGE = [
    ['Magnetic hard disk', 'Cheapest per GB, large, has moving parts.'],
    ['Optical disc', 'Cheap and light, small, slow.'],
    ['Solid state', 'Fastest, most durable, costs the most per GB.'],
  ];
  // Path for each step: [x0, y0, x1, y1, caption, carried]. Buses: address on y 92 (left to right), data on y 162 (both ways).
  const READ = [
    [146, 92, 292, 92, 'The address goes to memory on the address bus.', 'addr'],
    [292, 92, 380, 0, 'Memory finds that address.', 'addr'],
    [380, 0, 292, 162, 'Memory puts the value on the data bus.', 'value'],
    [292, 162, 146, 162, 'The value reaches the processor.', 'value'],
  ];
  const WRITE = [
    [146, 92, 292, 92, 'The address goes to memory on the address bus.', 'addr'],
    [146, 162, 292, 162, 'The value goes to memory on the data bus.', 'typed'],
    [292, 162, 380, 0, 'Memory stores the value at that address.', 'typed'],
  ];
  TT.tools.insidepc = {
    name: 'Inside a computer', subject: 'Computing', level: 'Sec 3', blurb: 'How the processor reads and writes memory, why RAM is volatile, units of storage, and kinds of storage.',
    mount(el) {
      let mode = 'bus', op = 'read', addr = 21, player = null, powered = true, pk = null;
      const vals = { ...VALUE };
      el.innerHTML = `<div class="split"><div>
        <div class="seg" role="group" aria-label="Topic"><button data-m="bus" aria-pressed="true">Read and write</button><button data-m="units" aria-pressed="false">Units</button><button data-m="storage" aria-pressed="false">Storage</button></div>
        <div id="ip-bus">
          <div class="row"><div class="seg" role="group" aria-label="Operation"><button data-o="read" aria-pressed="true">Read</button><button data-o="write" aria-pressed="false">Write</button></div>
            <label>Address <select id="ip-addr"><option>20</option><option selected>21</option><option>22</option></select></label>
            <label id="ip-vl" hidden>Value <input id="ip-val" inputmode="numeric" value="99" maxlength="6"></label></div>
          <div class="row"><button id="ip-off">Power off</button><button id="ip-on" hidden>Power on</button></div>
          <div id="ip-box"></div>
        </div>
        <div id="ip-units" hidden>
          <p class="note">Type a number from 0 to 1000, pick a unit, and see the 1000 and the 1024 version.</p>
          <div class="row"><label>Number <input id="ip-num" inputmode="decimal" value="2"></label><label>Unit <select id="ip-unit"><option value="kB">kB or KiB</option><option value="MB">MB or MiB</option><option value="GB">GB or GiB</option><option value="TB">TB or TiB</option></select></label></div>
          <p id="ip-ur" aria-live="polite"></p>
        </div>
        <div id="ip-storage" hidden>
          <table><thead><tr><th>Type</th><th>What it is like</th></tr></thead><tbody>${STORAGE.map(([a, b]) => `<tr><td>${TT.esc(a)}</td><td>${TT.esc(b)}</td></tr>`).join('')}</tbody></table>
        </div>
        <div id="ip-ctl">${TT.geoControls('ip')}</div>
        <p id="ip-cap" aria-live="polite"></p>
      </div>
      <div class="panel"><div class="card"><b>Challenge</b><p id="ip-q">Press New question.</p><div class="row" id="ip-o"></div><div class="row"><button class="pri" id="ip-new">New question</button>${TT.levelSel('ip')}</div><p id="ip-r" aria-live="polite"></p></div></div></div>`;
      const $ = id => el.querySelector('#' + id);
      const box = $('ip-box');
      const SVG_NS = 'http://www.w3.org/2000/svg';
      const cellText = a => { const c = box.querySelector(`[data-part="cell-${a}"]`); return c ? c.querySelectorAll('text')[1] : null; };
      const paint = () => {
        for (const a of [20, 21, 22]) { const t = cellText(a); if (t) t.textContent = powered ? vals[a] : ''; }
      };
      // The value to write, or null if it is not a whole number up to 999999.
      const writeValue = () => { const v = $('ip-val').value.trim(); return /^\d{1,6}$/.test(v) ? v : null; };
      const mountBus = () => {
        TT.geoScene(box, TT.kitDrawings.buses, 1, [], { label: 'Processor, memory and buses' });
        const svg = box.querySelector('svg');
        pk = { rect: document.createElementNS(SVG_NS, 'rect'), txt: document.createElementNS(SVG_NS, 'text') };
        pk.rect.setAttribute('height', '22'); pk.rect.setAttribute('rx', '11'); pk.rect.setAttribute('fill', '#c92a2a'); pk.rect.setAttribute('stroke', '#14161f'); pk.rect.setAttribute('stroke-width', '2');
        pk.txt.setAttribute('font-size', '13'); pk.txt.setAttribute('font-weight', '700'); pk.txt.setAttribute('fill', '#ffffff'); pk.txt.setAttribute('text-anchor', 'middle'); pk.txt.setAttribute('dominant-baseline', 'central');
        svg.appendChild(pk.rect); svg.appendChild(pk.txt);
        pk.rect.setAttribute('display', 'none'); pk.txt.setAttribute('display', 'none');
        paint();
      };
      const hidePk = () => { if (pk) { pk.rect.setAttribute('display', 'none'); pk.txt.setAttribute('display', 'none'); } };
      const showPk = (x, y, label) => {
        const w = 18 + 9 * label.length;
        pk.rect.removeAttribute('display'); pk.txt.removeAttribute('display');
        pk.rect.setAttribute('x', (x - w / 2).toFixed(1)); pk.rect.setAttribute('y', (y - 11).toFixed(1)); pk.rect.setAttribute('width', w);
        pk.txt.setAttribute('x', x.toFixed(1)); pk.txt.setAttribute('y', y.toFixed(1)); pk.txt.textContent = label;
      };
      const steps = () => op === 'read' ? READ : WRITE;
      const carried = kind => kind === 'addr' ? String(addr) : kind === 'value' ? vals[addr] : writeValue();
      const draw = t => {
        const S = steps(), N = S.length;
        if (!box.querySelector('svg')) return;
        if (!powered) { hidePk(); $('ip-cap').textContent = 'The computer is off. Press Power on.'; return; }
        if (op === 'write' && writeValue() === null) { hidePk(); $('ip-cap').textContent = 'Type a whole number from 0 to 999999 to write.'; return; }
        if (t === 0) { hidePk(); $('ip-cap').textContent = 'Press Play or Step to start.'; paint(); return; }
        // Step s (0-based) is finished when t reaches (s+1)/N, the same rule as the other tools.
        const k = Math.min(N - 1, Math.max(0, Math.ceil(t * N - 1e-9) - 1)), f = Math.min(1, Math.max(0, t * N - k));
        const [x0, y0, x1, y1, cap, kind] = S[k];
        const yAt = y => y === 0 ? CELL_Y[addr] - 5 : y;
        const ax = x0, ay = yAt(y0), bx = x1, by = yAt(y1);
        showPk(ax + (bx - ax) * f, ay + (by - ay) * f, carried(kind));
        $('ip-cap').textContent = cap;
        if (op === 'write' && t >= 1) { vals[addr] = writeValue(); paint(); }
      };
      const setMode = m => {
        mode = m;
        el.querySelectorAll('[data-m]').forEach(y => y.setAttribute('aria-pressed', String(y.dataset.m === m)));
        $('ip-bus').hidden = m !== 'bus'; $('ip-units').hidden = m !== 'units'; $('ip-storage').hidden = m !== 'storage';
        $('ip-ctl').hidden = m !== 'bus';
        $('ip-cap').textContent = '';
        if (player) player.stop();
        if (m === 'bus') { mountBus(); player = TT.geoPlayer(el, 'ip', () => steps().length, draw, 6000); }
        else player = null;
      };
      el.querySelectorAll('[data-m]').forEach(x => x.onclick = () => setMode(x.dataset.m));
      el.querySelectorAll('[data-o]').forEach(x => x.onclick = () => {
        op = x.dataset.o; el.querySelectorAll('[data-o]').forEach(y => y.setAttribute('aria-pressed', String(y === x)));
        $('ip-vl').hidden = op !== 'write'; mountBus(); player.reset();
      });
      $('ip-addr').onchange = e => { addr = +e.target.value; mountBus(); player.reset(); };
      $('ip-val').oninput = () => { mountBus(); player.reset(); };
      // Power: RAM is wiped when the power goes off, and starts again from storage when it comes back on.
      const setPower = on => {
        powered = on;
        if (on) Object.assign(vals, VALUE);
        $('ip-off').hidden = !on; $('ip-on').hidden = on;
        for (const b of [$('ip-play'), $('ip-step')]) { b.disabled = !on; b.style.opacity = on ? '' : '.45'; b.style.cursor = on ? '' : 'not-allowed'; }
        mountBus(); player.reset();
        $('ip-cap').textContent = on ? 'Programs and data are loaded from storage into RAM again.'
          : 'RAM is volatile: its data is lost when the power is off. Storage keeps its data.';
      };
      $('ip-off').onclick = () => setPower(false);
      $('ip-on').onclick = () => setPower(true);
      // Units: 1000 and 1024 versions, each with its name and working.
      const fmt = v => v.toLocaleString('en', { maximumFractionDigits: 2 }).replace(/,/g, ' ');
      const unitsDraw = () => {
        const n = $('ip-num').value.trim(), u = $('ip-unit').value, k = MULT[u];
        if (!/^\d{1,4}(\.\d{1,2})?$/.test(n) || +n > 1000) { $('ip-ur').textContent = 'Type a number from 0 to 1000 with at most 2 decimal places.'; return; }
        const x = +n, a = x * 1000 ** k, b = x * 1024 ** k;
        const m10 = Array(k).fill('1000').join(' × '), m24 = Array(k).fill('1024').join(' × ');
        $('ip-ur').innerHTML = `<b>${TT.esc(n)} ${TT.esc(u)} = ${TT.esc(n)} × ${m10} = ${fmt(a)} bytes</b>`
          + `<br><b>${TT.esc(n)} ${TT.esc(u === 'kB' ? 'KiB' : u.replace('B', 'iB'))} = ${TT.esc(n)} × ${m24} = ${fmt(b)} bytes</b>`;
      };
      $('ip-num').oninput = unitsDraw; $('ip-unit').onchange = unitsDraw;
      setMode('bus');
      unitsDraw();
      TT.geoQuiz(el, 'ip', 'insidepc', TT.kitBank);
    },
  };
})(globalThis.TT = globalThis.TT || {});
