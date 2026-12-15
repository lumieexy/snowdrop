(TT => {
  // ---- Pure logic: IPv4 addresses as unsigned 32-bit numbers (>>> 0 keeps them unsigned). ----
  const fail = m => { throw new Error(m); };
  const net = TT.net = {
    parseIP: s => {
      const p = String(s).trim().split('.');
      if (!String(s).trim()) fail('Type an IP address, e.g. 192.168.1.10.');
      if (p.length !== 4) fail(`An IPv4 address has exactly 4 numbers with dots between them; this has ${p.length}.`);
      return p.reduce((a, x, i) => {
        if (!/^\d{1,3}$/.test(x)) fail(x === '' ? `Part ${i + 1} is empty.` : `Part ${i + 1} ("${x}") must be a whole number from 0 to 255.`);
        if (+x > 255) fail(`Part ${i + 1} is ${x}, but each part is one byte, so it must be 0 to 255.`);
        return (a * 256 + +x) >>> 0;
      }, 0);
    },
    mask: p => p === 0 ? 0 : (0xFFFFFFFF << (32 - p)) >>> 0,   // << 32 does nothing in JS, so /0 is special
    // Accepts 24, /24 or 255.255.255.0; returns the prefix length.
    parsePrefix: s => {
      const t = String(s).trim().replace(/^\//, '');
      if (!t) fail('Type a prefix like /24 or a subnet mask like 255.255.255.0.');
      if (/^\d{1,2}$/.test(t)) { if (+t > 32) fail('The prefix must be from /0 to /32 (an IPv4 address has 32 bits).'); return +t; }
      if (!t.includes('.')) fail(`"${t}" is not a prefix (0 to 32) or a subnet mask.`);
      const m = net.parseIP(t), inv = (~m) >>> 0;
      if ((inv & (inv + 1)) !== 0) fail(`${t} is not a valid subnet mask: the 1s must all come first, then all the 0s (e.g. 255.255.240.0).`);
      return 32 - inv.toString(2).replace(/0/g, '').length;
    },
    calc: (ip, p) => {
      const m = net.mask(p), nw = (ip & m) >>> 0, bc = (nw | ~m) >>> 0, total = 2 ** (32 - p);
      return p >= 31 ? { mask: m, network: nw, broadcast: bc, first: nw, last: bc, total, hosts: total }
        : { mask: m, network: nw, broadcast: bc, first: nw + 1, last: bc - 1, total, hosts: total - 2 };
    },
    str: n => [24, 16, 8, 0].map(s => (n >>> s) & 255).join('.'),
    bin: n => [24, 16, 8, 0].map(s => ((n >>> s) & 255).toString(2).padStart(8, '0')).join('.'),
    inRange: (ip, base, p) => ((ip & net.mask(p)) >>> 0) === net.parseIP(base),
    kind: ip => {
      const r = (b, p) => net.inRange(ip, b, p);
      if (r('10.0.0.0', 8) || r('172.16.0.0', 12) || r('192.168.0.0', 16)) return ['Private', 'Used inside homes, schools and offices. Routers on the Internet do not forward it; the router swaps it for a public address (NAT).'];
      if (r('127.0.0.0', 8)) return ['Loopback', 'Means "this computer". Packets never leave the machine.'];
      if (r('169.254.0.0', 16)) return ['Link-local', 'A device gives itself this when it cannot get an address from DHCP.'];
      if (ip === 0xFFFFFFFF) return ['Broadcast', 'Sent to every device on the local network.'];
      if (r('224.0.0.0', 4)) return ['Multicast', 'Sent to a group of devices that asked for it, not to one host.'];
      if (r('192.0.2.0', 24) || r('198.51.100.0', 24) || r('203.0.113.0', 24)) return ['Documentation', 'Set aside for examples in books and lessons, so it never belongs to a real device. It works like a public address.'];
      if (r('0.0.0.0', 8) || r('240.0.0.0', 4)) return ['Reserved', 'Not given to ordinary devices.'];
      return ['Public', 'Unique on the whole Internet, so routers anywhere can deliver to it.'];
    },
    // Question for level 1 Easy, 2 Medium (the original three kinds), 3 Hard. type: 'ip' (an address), 'num' or 'yn'.
    makeQ: (level = 2, rng = Math.random) => {
      const int = (a, b) => a + Math.floor(rng() * (b - a + 1)), pick = a => a[Math.floor(rng() * a.length)];
      const priv = () => (pick([192 * 2 ** 24 + 168 * 65536, 10 * 2 ** 24, 172 * 2 ** 24 + 16 * 65536]) + int(0, 255) * 256 + int(1, 254)) >>> 0;
      const Q = (kind, text, type, answer, explain) => ({ kind, text, type, answer: String(answer), explain });
      if (level === 1) {
        if (rng() < 0.5) { const p = pick([8, 16, 24]), ip = priv(), c = net.calc(ip, p); return Q('enet', `What is the network address of ${net.str(ip)}/${p}?`, 'ip', net.str(c.network), `/${p} keeps the first ${p / 8} number${p > 8 ? 's' : ''} and sets the rest to 0.`); }
        const p = int(16, 30); return Q('ebits', `How many host bits does a /${p} network have?`, 'num', 32 - p, `An IPv4 address has 32 bits: 32 − ${p} = ${32 - p}.`);
      }
      if (level === 3) {
        const kind = pick(['hsame', 'hprefix', 'hmask', 'hlast', 'hsplit']);
        if (kind === 'hsame') {
          const p = int(20, 29), a = priv(), b = (a + pick([-1, 1]) * int(1, 2 ** (32 - p))) >>> 0, same = net.calc(a, p).network === net.calc(b, p).network;
          return Q(kind, `Are ${net.str(a)} and ${net.str(b)} on the same /${p} subnet? Answer yes or no.`, 'yn', same ? 'yes' : 'no', `Network addresses: ${net.str(net.calc(a, p).network)} and ${net.str(net.calc(b, p).network)}, so ${same ? 'yes' : 'no'}.`);
        }
        if (kind === 'hprefix') {
          const n = int(3, 2000); let h = 2; while (2 ** h - 2 < n) h++;
          return Q(kind, `A school network needs at least ${n} usable host addresses in one subnet. What is the longest prefix (the smallest subnet) that is big enough? Give the number after the /.`, 'num', 32 - h, `2^${h} − 2 = ${2 ** h - 2} ≥ ${n}${h > 2 ? ` but 2^${h - 1} − 2 = ${2 ** (h - 1) - 2} is too few` : ''}, so ${h} host bits: /${32 - h}.`);
        }
        if (kind === 'hmask') { const p = int(17, 30); return Q(kind, `Write the subnet mask for /${p} in dotted decimal.`, 'ip', net.str(net.mask(p)), `${p} ones then ${32 - p} zeros: ${net.bin(net.mask(p))}.`); }
        if (kind === 'hlast') { const p = int(18, 29), ip = priv(), c = net.calc(ip, p); return Q(kind, `What is the last usable host address in ${net.str(ip)}/${p}?`, 'ip', net.str(c.last), `Broadcast is ${net.str(c.broadcast)}, so the last host is one less: ${net.str(c.last)}.`); }
        const k = pick([2, 4, 8, 16]), j = int(2, k), third = int(0, 255), base = (192 * 2 ** 24 + 168 * 65536 + third * 256) >>> 0, size = 256 / k;
        return Q('hsplit', `192.168.${third}.0/24 is split into ${k} equal subnets. What is the network address of subnet number ${j} (counting the first as 1)?`, 'ip', net.str(base + (j - 1) * size), `${k} subnets = ${Math.log2(k)} borrowed bits, /${24 + Math.log2(k)}, each ${size} addresses. Subnet ${j} starts at ${(j - 1)} × ${size} = ${(j - 1) * size}.`);
      }
      const ip = priv(), p = int(18, 30), c = net.calc(ip, p), a = `${net.str(ip)}/${p}`;
      return [Q('net', `What is the network address of ${a}?`, 'ip', net.str(c.network), 'AND the IP with the mask: host bits become 0.'), Q('bc', `What is the broadcast address of ${a}?`, 'ip', net.str(c.broadcast), 'Set every host bit to 1.'), Q('hosts', `How many usable host addresses are there in ${a}?`, 'num', c.hosts, `2^${32 - p} − 2 = ${c.hosts}.`)][int(0, 2)];
    },
    check: (q, input) => {
      try {
        if (q.type === 'ip') return net.str(net.parseIP(input)) === q.answer;
        if (q.type === 'yn') return String(input).trim().toLowerCase().replace(/^y$/, 'yes').replace(/^n$/, 'no') === q.answer;
        return String(input).replace(/[,\s/]/g, '') !== '' && +String(input).replace(/[,\s/]/g, '') === +q.answer;
      } catch { return false; }
    },
  };

  // Packet journey steps: from → to arrows, packets {n, x, y}, the node to highlight.
  const NODES = { pc: [52, 135, 'Your computer'], rt: [150, 135, 'Home router'], dns: [150, 38, 'DNS server'], r1: [255, 78, 'Router'], r2: [255, 192, 'Router'], sv: [352, 135, 'Web server'] };
  const STEPS = [
    { t: 'You type www.example.com', d: 'Computers find each other by IP address, not by name. So first your computer must find the IP address of www.example.com.', hi: 'pc' },
    { t: 'DNS lookup: the question', d: 'Your computer asks a DNS server: "What is the IP address of www.example.com?" (It checks its own cache first.)', a: [['pc', 'dns', 'IP of www.example.com?']] },
    { t: 'DNS lookup: the answer', d: 'The DNS server replies with the address, here 203.0.113.10 (an example address). Your computer can now send to the web server.', a: [['dns', 'pc', '203.0.113.10']] },
    { t: 'TCP handshake 1: SYN', d: 'Before sending data, TCP sets up a connection. Your computer sends SYN ("synchronise"): "Can we talk? I will number my bytes from 100."', a: [['pc', 'sv', 'SYN  seq = 100']] },
    { t: 'TCP handshake 2: SYN-ACK', d: 'The server agrees. SYN-ACK: "Yes, I got your 100 (ack = 101). I will number mine from 300."', a: [['sv', 'pc', 'SYN-ACK  seq = 300, ack = 101']] },
    { t: 'TCP handshake 3: ACK', d: 'Your computer sends ACK: "Got your 300 (ack = 301)." Three messages, so it is the three-way handshake. The connection is open.', a: [['pc', 'sv', 'ACK  ack = 301']] },
    { t: 'The page is split into packets', d: 'Your computer asks for the page (an HTTP request). The server splits the page into packets. Each packet has a header (source IP, destination IP, sequence number) and a piece of the data.', a: [['pc', 'sv', 'GET the page']], p: [[1, 322, 104], [2, 340, 104], [3, 358, 104], [4, 376, 104]] },
    { t: 'Packets take different routes', d: 'Each router reads the destination IP address and sends the packet on by the best route it knows right now. Packets from the same page can go different ways.', a: [['sv', 'r1', ''], ['sv', 'r2', '']], p: [[1, 290, 90], [3, 230, 66], [2, 300, 172], [4, 222, 206]] },
    { t: 'They arrive out of order', d: 'Packets 2, 1 and 4 arrive, in that order. Packet 3 was lost. Your computer does not acknowledge 3, so the server sends packet 3 again.', a: [['r1', 'rt', ''], ['r2', 'rt', ''], ['rt', 'pc', '']], p: [[2, 22, 98], [1, 42, 98], [4, 62, 98], [3, 255, 52]], miss: 1 },
    { t: 'Reassembled by sequence number', d: 'Your computer puts the packets back in order using their sequence numbers: 1, 2, 3, 4. The page is complete and appears on screen.', p: [[1, 22, 98], [2, 42, 98], [3, 62, 98], [4, 82, 98]], hi: 'pc' },
  ];

  TT.tools.network = {
    name: 'IP addresses and packets', subject: 'Computing', level: 'JC1–2',
    blurb: 'Work out network and broadcast addresses, host ranges and host counts from an IP address and subnet mask in binary, then step through DNS, the TCP handshake and packets.',
    mount(el) {
      const s = { view: 'ip', ip: '192.168.1.37', pre: '/24', step: 0 };
      el.innerHTML = `<style>
        .nw-b{font-family:ui-monospace,Consolas,monospace;font-size:15px;letter-spacing:.5px;white-space:nowrap}
        .nw-n{color:var(--blue);font-weight:800}.nw-h{color:var(--red);font-weight:800}
        .nw-t td,.nw-t th{padding:6px 8px}
        .nw-svg{width:100%;display:block;border:2px solid var(--line);border-radius:16px;background:var(--bg);color:var(--ink)}
        .nw-pre{display:grid;grid-template-columns:44px 1fr 44px;gap:6px;align-items:center}
      </style>
      <div class="seg" role="group" aria-label="Section">${[['ip', 'Address and mask'], ['pk', 'How a packet travels']].map(([k, t]) => `<button data-v="${k}">${t}</button>`).join('')}</div>
      <div id="nw-body"></div>`;
      const $ = id => el.querySelector('#' + id);
      const bits = (n, p) => { const b = net.bin(n); let k = 0; return [...b].map(c => c === '.' ? '.' : `<span class="${k++ < p ? 'nw-n' : 'nw-h'}">${c}</span>`).join(''); };
      let ch = null;
      const ipView = () => {
        $('nw-body').innerHTML = `<div class="split"><div class="panel">
          <label for="nw-ip">IP address</label><input id="nw-ip" inputmode="decimal" autocomplete="off" spellcheck="false" value="${TT.esc(s.ip)}">
          <label for="nw-pre">Prefix or subnet mask</label><div class="nw-pre"><button id="nw-dn" aria-label="Shorter prefix">−</button><input id="nw-pre" inputmode="decimal" autocomplete="off" spellcheck="false" value="${TT.esc(s.pre)}"><button id="nw-up" aria-label="Longer prefix">+</button></div>
          <div class="row chips">${[['192.168.1.37', '/24'], ['10.20.30.40', '/8'], ['172.16.5.200', '/20'], ['203.0.113.77', '/27'], ['192.168.10.130', '255.255.255.192'], ['8.8.8.8', '/32']].map(([a, b]) => `<button class="chip" data-a="${a}" data-b="${b}">${a} ${b}</button>`).join('')}</div>
          <div id="nw-out" aria-live="polite"></div>
        </div><div class="panel"><ol class="steps" id="nw-w"></ol>
          <div class="card"><b>Try a question</b><p id="nw-q">Press New question.</p><label for="nw-a">Answer</label><input id="nw-a" inputmode="decimal" autocomplete="off">
            <div class="row"><button class="pri" id="nw-new">New question</button><button id="nw-chk">Check</button>${TT.levelSel('nw')}</div><p id="nw-r" aria-live="polite"></p><p class="note tt-teacher" id="nw-t"></p></div>
        </div></div>`;
        const go = () => {
          s.ip = $('nw-ip').value; s.pre = $('nw-pre').value;
          let ip, p;
          try { ip = net.parseIP(s.ip); p = net.parsePrefix(s.pre); } catch (e) { $('nw-out').innerHTML = `<p class="bad">${TT.esc(e.message)}</p>`; $('nw-w').innerHTML = ''; return; }
          const c = net.calc(ip, p), h = 32 - p, [kind, why] = net.kind(ip), row = (t, n, d) => `<tr><th>${t}</th><td><span class="nw-b">${bits(n, p)}</span><br><b>${net.str(n)}</b>${d ? ` <span class="note">${d}</span>` : ''}</td></tr>`;
          $('nw-out').innerHTML = `<div class="scroll"><table class="nw-t">${row('IP address', ip)}${row('Subnet mask', c.mask, '/' + p)}${row('Network', c.network, 'IP AND mask')}${row('Broadcast', c.broadcast, 'host bits all 1')}</table></div>
            <p class="note"><span class="nw-n">Blue</span> = ${p} network bits, <span class="nw-h">red</span> = ${h} host bits.</p>
            <ul class="facts"><li>Network address <b>${net.str(c.network)}/${p}</b></li><li>Broadcast address <b>${net.str(c.broadcast)}</b></li>
              <li>Hosts from <b>${net.str(c.first)}</b> to <b>${net.str(c.last)}</b></li><li>Usable hosts <b>${c.hosts.toLocaleString('en-GB')}</b></li>
              <li>${TT.esc(net.str(ip))} is <b>${kind}</b>. <span class="note">${why}</span></li></ul>`;
          const st = [[`/${p} means the first ${p} bits are the network part`, `${h} bit${h === 1 ? '' : 's'} left for hosts`],
            [`The mask is ${p} ones then ${h} zeros (see the table)`, net.str(c.mask)],
            ['Network address: AND the IP with the mask (host bits become 0)', net.str(c.network)],
            ['Broadcast address: set every host bit to 1', net.str(c.broadcast)]];
          if (p <= 30) st.push(['Usable hosts: all host patterns, minus the network and broadcast addresses', `2^${h} − 2 = ${c.total.toLocaleString('en-GB')} − 2 = ${c.hosts.toLocaleString('en-GB')}`], ['First host = network + 1, last host = broadcast − 1', `${net.str(c.first)} to ${net.str(c.last)}`]);
          else st.push([p === 31 ? '/31 is a special case: 2 addresses, both usable, for a link between two routers' : '/32 is a single address: one host only', `${c.hosts} address${c.hosts > 1 ? 'es' : ''}`]);
          $('nw-w').innerHTML = st.map(([t, x]) => `<li>${TT.esc(t)}<code>${TT.esc(x)}</code></li>`).join('');
        };
        $('nw-ip').oninput = go; $('nw-pre').oninput = go;
        const bump = d => { let p; try { p = net.parsePrefix($('nw-pre').value); } catch { p = 24; } $('nw-pre').value = '/' + Math.max(0, Math.min(32, p + d)); go(); };
        $('nw-dn').onclick = () => bump(-1); $('nw-up').onclick = () => bump(1);
        el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { $('nw-ip').value = b.dataset.a; $('nw-pre').value = b.dataset.b; go(); });
        $('nw-new').onclick = () => {
          ch = net.makeQ(TT.level('nw'));
          $('nw-q').textContent = ch.text; $('nw-r').textContent = ''; $('nw-a').value = ''; $('nw-a').inputMode = ch.type === 'yn' ? 'text' : 'decimal'; $('nw-t').textContent = 'Teacher: ' + ch.answer;
        };
        $('nw-lvl').onchange = () => $('nw-new').onclick();
        $('nw-chk').onclick = () => {
          const r = $('nw-r'); if (!ch) { r.className = 'bad'; r.textContent = 'Press New question first.'; return; }
          const ok = net.check(ch, $('nw-a').value);
          r.className = ok ? 'ok' : 'bad'; r.textContent = ok ? `Correct! ${ch.answer}. ${ch.explain}` : ch.type === 'ip' && /^(net|bc|enet)$/.test(ch.kind) ? 'Not yet. Write the last octets that the mask covers in binary, then set the host bits to all 0 (network) or all 1 (broadcast).' : ch.kind === 'hosts' ? 'Not yet. Count the host bits h = 32 − prefix, then work out 2^h − 2.' : `Not yet. The answer is ${ch.answer}. ${ch.explain}`;
        };
        go();
      };
      const pkView = () => {
        const S = STEPS[s.step], N = NODES;
        const node = k => { const [x, y, t] = N[k], on = S.hi === k || (S.a || []).some(a => a.includes(k)); return `<rect x="${x - 44}" y="${y - 17}" width="88" height="34" rx="9" style="fill:${on ? 'var(--sun)' : 'var(--soft)'};stroke:currentColor;stroke-width:${on ? 2.5 : 1.5}"/><text class="lbl" x="${x}" y="${y + 4}" style="font-size:11px;${on ? 'fill:#14161f' : ''}">${t}</text>`; };
        const link = (a, b) => `<line x1="${N[a][0]}" y1="${N[a][1]}" x2="${N[b][0]}" y2="${N[b][1]}" style="stroke:currentColor;opacity:.25;stroke-width:3"/>`;
        const lab = (x, y, t, anchor = 'middle') => t ? `<text x="${x}" y="${y}" text-anchor="${anchor}" style="font-size:11px;font-weight:700;fill:var(--blue);paint-order:stroke;stroke:var(--bg);stroke-width:4px">${t}</text>` : '';
        const arrow = ([a, b, t]) => {
          const [x1, y1] = N[a], [x2, y2] = N[b];
          // Computer and server talk across the whole network: draw a curve under the routers.
          if ((a === 'pc' && b === 'sv') || (a === 'sv' && b === 'pc')) return `<path d="M${x1} ${y1 + 17}Q${(x1 + x2) / 2} 300 ${x2} ${y2 + 17}" marker-end="url(#nw-ah)" style="fill:none;stroke:var(--blue);stroke-width:3"/><path d="M${x1} ${y1 + 17}Q${(x1 + x2) / 2} 300 ${x2} ${y2 + 17}" class="tt-flow"/>` + lab(200, 244, t);
          const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, k = Math.min(44 / Math.abs(ux || 1e-9), 17 / Math.abs(uy || 1e-9)) + 4;
          return `<line x1="${x1 + ux * k}" y1="${y1 + uy * k}" x2="${x2 - ux * k}" y2="${y2 - uy * k}" marker-end="url(#nw-ah)" style="stroke:var(--blue);stroke-width:3"/><line x1="${x1 + ux * k}" y1="${y1 + uy * k}" x2="${x2 - ux * k}" y2="${y2 - uy * k}" class="tt-flow"/>` + (a === 'dns' || b === 'dns' ? lab(198, 30, t, 'start') : lab((x1 + x2) / 2, (y1 + y2) / 2 - 8, t));
        };
        const pk = ([n, x, y]) => `<rect x="${x - 8}" y="${y - 8}" width="16" height="16" rx="3" style="fill:${S.miss && n === 3 ? 'var(--red)' : 'var(--ok)'};stroke:#14161f"/><text x="${x}" y="${y + 4}" text-anchor="middle" style="font-size:11px;font-weight:800;fill:#14161f">${n}</text>`;
        $('nw-body').innerHTML = `<div class="split"><div><svg class="nw-svg" viewBox="0 0 400 256" role="img" aria-label="${TT.esc(S.t)}">
            <defs><marker id="nw-ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" style="fill:var(--blue)"/></marker></defs>
            ${[['pc', 'rt'], ['rt', 'dns'], ['rt', 'r1'], ['rt', 'r2'], ['r1', 'sv'], ['r2', 'sv']].map(([a, b]) => link(a, b)).join('')}
            ${Object.keys(N).map(node).join('')}${(S.a || []).map(arrow).join('')}${(S.p || []).map(pk).join('')}
            ${S.miss ? '<text class="lbl" x="255" y="34" style="font-size:11px;fill:var(--red)">3 lost: sent again</text>' : ''}</svg>
            <p class="note">The arrows show messages. The cables between routers are simplified: the real Internet has many more routers.</p></div>
          <div class="panel"><p class="note">Step ${s.step + 1} of ${STEPS.length}</p><p class="big">${TT.esc(S.t)}</p><p>${TT.esc(S.d)}</p>
            <div class="row"><button id="nw-back" ${s.step ? '' : 'disabled'}>Back</button><button class="pri" id="nw-next">${s.step < STEPS.length - 1 ? 'Next' : 'Start again'}</button></div>
            <ol class="steps">${STEPS.map((x, i) => `<li style="${i === s.step ? 'font-weight:800' : 'opacity:.6'}">${TT.esc(x.t)}</li>`).join('')}</ol>
            <p class="note"><b>DNS</b> turns a name into an IP address. <b>TCP</b> sets up the connection, numbers the packets, and resends lost ones. <b>IP</b> addresses each packet so routers can deliver it.</p></div></div>`;
        $('nw-back').onclick = () => { s.step = Math.max(0, s.step - 1); pkView(); };
        $('nw-next').onclick = () => { s.step = (s.step + 1) % STEPS.length; pkView(); };
      };
      const show = () => { el.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === s.view)); s.view === 'ip' ? ipView() : pkView(); };
      el.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { if (s.view === 'ip') { s.ip = $('nw-ip').value; s.pre = $('nw-pre').value; } s.view = b.dataset.v; show(); });
      show();
    }
  };
  // Printable worksheet questions (worksheet.js): the challenge above as plain text.
  TT.qmakers.network = { make: lv => { const key = (a, w) => String(typeof a === 'number' && !Number.isInteger(a) ? +a.toPrecision(6) : a) + (w && w.length <= 200 ? ' — ' + w : ''); const Q = TT.net.makeQ(lv); return { q: Q.text, a: key(Q.answer, Q.explain) }; } };
})(globalThis.TT = globalThis.TT || {});
