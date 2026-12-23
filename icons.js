(TT => {
  // Toolbox card icons: inner SVG for a 0 0 36 36 viewBox, keyed by tool id. site.js falls back to its own IC map.
  // Inside each icon "$" becomes "<id>-" so gradient/clip/pattern ids stay unique on the page. Motion classes live in icons.css.
  TT.icons = TT.icons || {};
  const P = { ice: ['#DDF3FC', '#6FB6D8'], violet: ['#DCD1FB', '#8A70E0'], pink: ['#F6D3DD', '#C9708A'], mint: ['#D3F6E6', '#4FB48A'],
    amber: ['#FBE3AE', '#D9952F'], ink: ['#FFFFFF', '#BDB7B0'], navy: ['#363C54', '#1B1F2C'] };
  const ICE = '#A9DDF3', VIO = '#B7A1F2', PNK = '#E3A1B4', MNT = '#9FE3C4', AMB = '#F2C46D', INK = 'var(--ic-ink,#ECE8E3)', DK = '#14161f';
  const o = 'stroke="#0F1117" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"';
  const G = (n, k) => `<linearGradient id="$${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P[k][0]}"/><stop offset="1" stop-color="${P[k][1]}"/></linearGradient>`;
  const R = (n, k) => `<radialGradient id="$${n}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="${P[k][0]}"/><stop offset="1" stop-color="${P[k][1]}"/></radialGradient>`;
  const F = n => `fill="url(#$${n})"`;
  const ln = (d, c, w = 1.4, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
  const draw = (d, c, w = 1.6, cls = '', x = '') => ln(d, c, w, `pathLength="1" class="ic-draw ${cls}" ${x}`);
  const hl = d => `<path d="${d}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.1" stroke-linecap="round"/>`;
  const sh = (rx = 11, cy = 32.6) => `<ellipse cx="18" cy="${cy}" rx="${rx}" ry="1.6" fill="#000" opacity=".3"/>`;
  const T = (x, y, s, t, c = DK, x2 = '') => `<text x="${x}" y="${y}" font-size="${s}" font-family="Fredoka,system-ui,sans-serif" font-weight="600" text-anchor="middle" fill="${c}" ${x2}>${t}</text>`;
  const add = (id, defs, body) => { TT.icons[id] = `<defs>${defs}</defs>${body}`.replace(/\$/g, id + '-'); };

  // ---------- existing tools ----------
  add('algorithms', G('a', 'violet') + G('b', 'ice') + G('c', 'pink') + G('d', 'mint'),
    sh(13) + `<rect x="5" y="23" width="5.5" height="8" rx="1.5" ${F('a')} ${o} class="ic-grow"/><rect x="12" y="19" width="5.5" height="12" rx="1.5" ${F('b')} ${o} class="ic-grow d1"/><rect x="19" y="14" width="5.5" height="17" rx="1.5" ${F('c')} ${o} class="ic-grow d2"/><rect x="26" y="9" width="5.5" height="22" rx="1.5" ${F('d')} ${o} class="ic-grow d3"/>` +
    draw('M7.5 19.5c0-6 6-8 8.5-3.5', AMB, 1.4) + ln('M13.8 16.2l2.3.5.2-2.3', AMB) + hl('M6.8 25v3.5M13.8 21v7'));

  add('angles', G('p', 'ice'),
    `<path d="M4 28a14 14 0 0 1 28 0z" ${F('p')} opacity=".45" ${o}/>` + ln('M30.1 21l-2.2 1.3M25 15.9l-1.3 2.2M18 14v2.5M11 15.9l1.3 2.2M5.9 21l2.2 1.3', '#0F1117', 1) +
    ln('M18 28h15', INK, 1.8) + `<g class="ic-swing" style="--o:18px 28px">${ln('M18 28L27 15.6', INK, 1.8)}</g>` + draw('M24 28A6 6 0 0 0 21.5 23.1', AMB, 1.8) + `<circle cx="18" cy="28" r="1.8" fill="${PNK}" ${o}/>`);

  add('areagrid', G('n', 'navy') + G('m', 'mint'),
    `<rect x="5.5" y="5.5" width="25" height="25" rx="3" ${F('n')} ${o}/>` + ln('M10.5 5.5v25M15.5 5.5v25M20.5 5.5v25M25.5 5.5v25M5.5 10.5h25M5.5 15.5h25M5.5 20.5h25M5.5 25.5h25', ICE, .7, 'opacity=".3"') +
    `<path d="M10.5 10.5h10v10h5v5h-15z" ${F('m')} opacity=".9"/>` + draw('M10.5 10.5h10v10h5v5h-15z', AMB, 1.6));

  add('atom', R('n', 'pink'),
    `<g class="ic-orbit"><g fill="none" stroke="${ICE}" stroke-width="1.4" opacity=".9"><ellipse cx="18" cy="18" rx="14" ry="5.5"/><ellipse cx="18" cy="18" rx="14" ry="5.5" transform="rotate(60 18 18)"/><ellipse cx="18" cy="18" rx="14" ry="5.5" transform="rotate(-60 18 18)"/></g>` +
    `<circle cx="32" cy="18" r="2.2" fill="${VIO}" ${o}/><circle cx="11" cy="5.9" r="2.2" fill="${MNT}" ${o}/><circle cx="25" cy="30.1" r="2.2" fill="${AMB}" ${o}/></g>` +
    `<circle cx="18" cy="18" r="4.8" ${F('n')} ${o} class="ic-pulse"/><circle cx="16.6" cy="16.6" r="1.2" fill="#fff" opacity=".7"/>`);

  add('balance', G('a', 'amber') + G('b', 'ice') + G('c', 'violet'),
    sh(9) + `<path d="M11 31.5h14l-2.5-3.5h-9z" ${F('b')} ${o}/><rect x="16.8" y="9" width="2.4" height="19.5" rx="1" ${F('b')} ${o}/>` +
    `<g class="ic-tilt" style="--o:18px 10px">${ln('M7 11l-3.5 9M7 11l3.5 9M29 11l-3.5 9M29 11l3.5 9', INK, .9)}<rect x="4.5" y="9" width="27" height="2.4" rx="1.2" ${F('a')} ${o}/>` +
    `<path d="M2.5 20h9a4.5 3.2 0 0 1-9 0z" ${F('a')} ${o}/><path d="M24.5 20h9a4.5 3.2 0 0 1-9 0z" ${F('a')} ${o}/><rect x="5" y="15.6" width="4" height="4.2" rx=".8" ${F('c')} ${o}/></g>` +
    `<circle cx="18" cy="10.2" r="2" fill="${PNK}" ${o}/>`);

  add('barmodel', G('a', 'pink') + G('b', 'violet') + G('c', 'ice') + G('d', 'mint'),
    ln('M5 9V6.5h26V9M18 6.5V4.5', AMB) + `<g class="ic-growx"><rect x="5" y="11" width="8.7" height="7.5" rx="1.5" ${F('a')} ${o}/><rect x="13.7" y="11" width="8.7" height="7.5" rx="1.5" ${F('b')} ${o}/><rect x="22.4" y="11" width="8.6" height="7.5" rx="1.5" ${F('c')} ${o}/></g>` +
    `<rect x="5" y="22" width="17.4" height="7.5" rx="1.5" ${F('d')} ${o} class="ic-growx d1"/>` + hl('M7 13.5h4M7 24.5h12') + T(28, 28.6, 9, '?', AMB, 'class="ic-bob"'));

  add('binary', G('n', 'navy') + G('m', 'mint') + G('b', 'ice'),
    `<path d="M13.5 28h9l1.2 4h-11.4z" ${F('b')} ${o}/><rect x="3" y="5" width="30" height="23" rx="3.5" ${F('n')} ${o}/>` +
    [[7, 10, 1], [13, 10, 0], [19, 10, 1], [25, 10, 1], [7, 18, 0], [13, 18, 1], [19, 18, 1], [25, 18, 0]].map(([x, y, on], i) => on
      ? `<rect x="${x}" y="${y}" width="4.5" height="5.5" rx="1.3" ${F('m')} ${o}${i % 3 ? '' : ` class="ic-blink d${i % 4}"`}/>`
      : `<rect x="${x + .5}" y="${y + .5}" width="3.5" height="4.5" rx="1" fill="none" stroke="${ICE}" stroke-width="1" opacity=".5"/>`).join(''));

  add('board', G('w', 'ink') + G('p', 'pink'),
    ln('M10 27l-3 5.5M26 27l3 5.5', INK) + `<rect x="3" y="5" width="30" height="21" rx="2.5" ${F('w')} ${o}/>` + ln('M5.5 23.5h25', '#8C8F9F', 1) +
    draw('M7 19c3-6 6-8 9-4s5 2 8-5', '#7C62D6', 1.8) + `<g class="ic-bob"><path d="M24.5 9.5l4.5-4.5 2.2 2.2-4.5 4.5z" ${F('p')} ${o}/><path d="M24.5 9.5l-1 3.2 3.2-1z" fill="${DK}"/></g>`);

  add('bonds', R('a', 'violet') + R('b', 'ice') + R('c', 'pink'),
    ln('M15 13L10.5 21.5M21 13l4.5 8.5', INK, 1.6) + `<circle cx="18" cy="9" r="6.2" ${F('a')} ${o}/>` + T(18, 11.6, 7, '10') +
    `<g class="ic-pulse"><circle cx="9" cy="26" r="5.5" ${F('b')} ${o}/>${T(9, 28.5, 7, '6')}</g><g class="ic-pulse d2"><circle cx="27" cy="26" r="5.5" ${F('c')} ${o}/>${T(27, 28.5, 7, '4')}</g>`);

  add('calculus', '',
    ln('M5 31V5M5 31h26', INK, 1.2, 'opacity=".6"') + `<path d="M6 28C14 27 18 22 21 15V31H6z" fill="${VIO}" opacity=".18"/>` + draw('M6 28C14 27 18 22 21 15s6-9 10-10', VIO, 1.8) +
    `<g class="ic-swing" style="--o:21px 15px">${ln('M15.5 27L26.5 3', AMB)}</g><circle cx="21" cy="15" r="2.3" fill="${PNK}" ${o}/>`);

  add('cells', R('c', 'pink') + R('n', 'violet') + G('m', 'amber'),
    `<path d="M18 4c7.5 0 13.5 5 13 12.5-.5 8-6.5 15-14.5 14.5S4.5 25.5 5 18 10 4 18 4z" ${F('c')} ${o} class="ic-pulse"/>` + hl('M9.5 10.5c2-2.5 4.5-3.8 7.5-4') +
    `<circle cx="16" cy="17" r="5.2" ${F('n')} ${o}/><circle cx="17" cy="16" r="1.7" fill="#6B4FC4"/><ellipse cx="24" cy="24.5" rx="3.8" ry="2" ${F('m')} ${o}/>` + ln('M21.5 24.5c.8-1 1.6 1 2.4 0s1.6 1 2.4 0', '#8A5A14', .8) +
    `<g fill="#7C62D6"><circle cx="25" cy="12" r=".9"/><circle cx="10" cy="24" r=".9"/><circle cx="27" cy="18" r=".9"/><circle cx="12" cy="10.5" r=".9"/></g>`);

  add('circuit', R('b', 'amber') + G('c', 'amber') + G('r', 'violet'),
    ln('M10 9h16a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H10a3 3 0 0 1-3-3V12a3 3 0 0 1 3-3z', ICE, 1.6) +
    `<rect x="4" y="14" width="6" height="8" rx="1.2" ${F('c')} ${o}/>` + ln('M5.8 12.5v1.5M8.2 12.5v1.5', INK, 1.2) + `<rect x="26" y="15" width="6" height="7" rx="1.2" ${F('r')} ${o}/>` +
    `<circle cx="18" cy="9" r="7.5" fill="${AMB}" opacity=".22" class="ic-glow"/><rect x="16" y="12.2" width="4" height="2.6" rx=".6" fill="${INK}" ${o}/><circle cx="18" cy="8.6" r="4.3" ${F('b')} ${o}/>` +
    ln('M16.4 9.5l1-1.6 1.2 1.6 1-1.6', '#8A5A14', .9) + `<circle cx="18" cy="27" r="1.5" fill="${MNT}" ${o}/>`);

  add('clock', G('b', 'violet') + R('f', 'ink'),
    sh(10, 33.2) + `<circle cx="18" cy="18" r="15" ${F('b')} ${o}/><circle cx="18" cy="18" r="12" ${F('f')} ${o}/>` + ln('M18 6.8v2M29.2 18h-2M18 29.2v-2M6.8 18h2', '#4A4F66', 1.4) +
    ln('M18 18h5.5', DK, 1.8) + `<g class="ic-orbit">${ln('M18 18V9.5', '#7C62D6', 1.6)}</g><circle cx="18" cy="18" r="1.6" fill="${PNK}" ${o}/>` + hl('M10 11.5a10 10 0 0 1 5-3.6'));

  add('code', G('n', 'navy'),
    `<rect x="3" y="6" width="30" height="24" rx="3" ${F('n')} ${o}/><path d="M3.7 11V9a2.3 2.3 0 0 1 2.3-2.3h24A2.3 2.3 0 0 1 32.3 9v2z" fill="${VIO}" opacity=".35"/>` +
    `<circle cx="7" cy="8.9" r=".9" fill="${PNK}"/><circle cx="10" cy="8.9" r=".9" fill="${AMB}"/><circle cx="13" cy="8.9" r=".9" fill="${MNT}"/>` +
    ln('M7 15.5l3 2.5-3 2.5', MNT, 1.6) + draw('M13 18h8', ICE, 1.4) + draw('M7 25h5', VIO, 1.4, 'd1') + draw('M14.5 25h10', PNK, 1.4, 'd2') + `<rect x="23" y="15.5" width="2.2" height="5" rx=".5" fill="${INK}" class="ic-caret"/>`);

  add('datagraph', G('a', 'pink') + G('b', 'amber') + G('c', 'mint'),
    ln('M6 12h26M6 19h26', ICE, .7, 'opacity=".2"') + `<rect x="9" y="14" width="5" height="16" rx="1" ${F('a')} ${o} class="ic-grow"/><rect x="16" y="8" width="5" height="22" rx="1" ${F('b')} ${o} class="ic-grow d1"/><rect x="23" y="17" width="5" height="13" rx="1" ${F('c')} ${o} class="ic-grow d2"/>` +
    hl('M10.6 16.5v4M17.6 10.5v4M24.6 19.5v3') + ln('M6 5v25h26', INK, 1.4));

  add('density', G('v', 'violet') + G('i', 'ice') + G('c', 'amber'),
    sh(10, 33) + `<path d="M8 6h20v22a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4z" fill="${ICE}" opacity=".12"/>` +
    `<path d="M8.7 17h18.6v7H8.7z" ${F('i')} opacity=".85"/><path d="M8.7 24h18.6v4a3.3 3.3 0 0 1-3.3 3.3H12A3.3 3.3 0 0 1 8.7 28z" ${F('v')}/>` +
    `<rect x="14" y="12.5" width="6.5" height="6.5" rx="1" ${F('c')} ${o} class="ic-bob"/>` + `<path d="M8 6h20v22a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4z" fill="none" ${o}/>` + ln('M6.5 6h23', INK, 1.6) + hl('M10.6 9v15'));

  add('diagrams', G('l', 'mint') + G('t', 'ink'),
    `<path d="M4 27C4 16 11 9 22 9c0 11-7 18-18 18z" ${F('l')} ${o}/>` + ln('M4 27L18 13M9 22l-1-4M12 19l3 1M14 17l-.6-4', '#2F7D5B', 1) +
    ln('M13 17.5L24 19M9 22.5L24 26.5', INK, 1) + `<rect x="24" y="17" width="9" height="4.4" rx="1.2" ${F('t')} ${o}/><rect x="24" y="24.3" width="9" height="4.4" rx="1.2" ${F('t')} ${o}/>` +
    ln('M26 19.2h5M26 26.5h4', '#6B6F82', 1) + `<circle cx="13" cy="17.5" r="1.4" fill="${AMB}" class="ic-pulse"/><circle cx="9" cy="22.5" r="1.4" fill="${PNK}" class="ic-pulse d2"/>`);

  add('energy', G('n', 'navy') + G('a', 'amber'),
    `<circle cx="18" cy="18" r="14" ${F('n')} ${o}/><circle cx="18" cy="18" r="11.5" fill="none" stroke="${AMB}" stroke-width="1" opacity=".35"/>` +
    `<path d="M20 5.5L10.5 20h7l-2 10.5L25.5 16h-7z" ${F('a')} ${o} class="ic-pulse"/>` + ln('M6 9l2 1.5M30 9l-2 1.5M5 26l2-1M31 26l-2-1', AMB, 1.2, 'class="ic-blink"'));

  add('enzymes', G('e', 'violet') + G('s', 'amber'),
    sh(12, 33) + `<path d="M4 23c0-6 5-10 9.5-10H14l2 4h4l2-4h.5C27 13 32 17 32 23s-6 9-14 9S4 29 4 23z" ${F('e')} ${o}/>` + hl('M7.5 20c1-2 2.5-3.5 4.5-4') +
    `<path d="M12 4h12v4l-2 4.5-2 4h-4l-2-4L12 8z" ${F('s')} ${o} class="ic-bob"/>` + ln('M10 26h3M22 27h4', '#4B3699', 1.2));

  add('equation', G('c', 'violet') + G('b', 'amber'),
    `<rect x="3" y="7" width="30" height="22" rx="4.5" ${F('c')} ${o}/>` + hl('M6.5 10.5h8') + T(11.5, 23, 11, 'x =') +
    `<g class="ic-bob"><rect x="20" y="12" width="10" height="12.5" rx="2.5" ${F('b')} ${o}/>${T(25, 22, 9.5, '?')}</g>`);

  add('foodweb', R('l', 'mint') + R('b', 'amber') + R('v', 'violet') +
    `<marker id="$m" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0l6 3-6 3z" fill="${INK}"/></marker>`,
    draw('M13 27.5h9.5', INK, 1.4, '', 'marker-end="url(#$m)"') + draw('M10 22.5L15.5 13.5', INK, 1.4, 'd1', 'marker-end="url(#$m)"') + draw('M25.5 20.5L20.5 13.5', INK, 1.4, 'd2', 'marker-end="url(#$m)"') +
    `<circle cx="8" cy="27" r="4.8" ${F('l')} ${o}/><circle cx="28" cy="27" r="4.8" ${F('b')} ${o}/><circle cx="18" cy="8" r="4.8" ${F('v')} ${o} class="ic-pulse"/>` +
    ln('M6 29c0-3 2-4.5 4.5-4.5-.2 2.6-2 4.5-4.5 4.5', '#2F7D5B', 1) + ln('M26 27h4M28 25v4', '#8A5A14', 1) + ln('M15.5 8.5l2.5-1.5 2.5 1.5', '#4B3699', 1.1));

  add('formulas', G('p', 'ink'),
    sh(9, 33.4) + `<g class="ic-bob"><path d="M8 4h14l6 6v22H8z" ${F('p')} ${o}/><path d="M22 4v6h6z" fill="#BDB7B0" ${o}/>` + T(17.5, 19, 8, 'F=ma', '#5B44B8') + ln('M11 23.5h14M11 27.5h9', '#8C8F9F', 1.2) + `</g>`);

  add('fractions', G('p', 'pink') + G('a', 'amber'),
    sh(11, 33.4) + `<path d="M17 19V6A13 13 0 1 0 30 19z" ${F('p')} ${o}/>` + ln('M17 19V6M17 19h13', '#0F1117', 1.2) + hl('M8.5 11a12 12 0 0 1 5-3.8') +
    `<path d="M19 17V4A13 13 0 0 1 32 17z" ${F('a')} ${o} class="ic-pop"/>`);

  add('genetics', '',
    `<g class="ic-flip">${ln('M12 6h12M13.5 15h9M11.5 18h13M13.5 21h9M12 30h12', MNT, 1.4, 'opacity=".9"')}${ln('M11 3.5c0 6 14 8 14 14.5S11 26 11 32.5', VIO, 2.2)}${ln('M25 3.5c0 6-14 8-14 14.5S25 26 25 32.5', PNK, 2.2)}</g>`);

  add('graph', '',
    ln('M6 12h25M6 19h25M13 5v25M20 5v25M27 5v25', ICE, .6, 'opacity=".18"') + ln('M6 30V5M6 30h25', INK, 1.3, 'opacity=".75"') + draw('M7 24c4-10 8-14 12-8s8 4 12-9', VIO, 1.9) +
    `<circle cx="19" cy="16" r="2.4" fill="${AMB}" ${o} class="ic-pulse"/>`);

  add('lifecycles', G('v', 'violet') + G('p', 'pink'),
    `<g class="ic-float"><g class="ic-flap"><path d="M17 16C12 6 4 6 5 13s7 6 12 5z" ${F('v')} ${o}/><path d="M17 19c-6 1-11 4-9 9s7 1 9-6z" ${F('p')} ${o}/>` +
    `<path d="M19 16c5-10 13-10 12-3s-7 6-12 5z" ${F('v')} ${o}/><path d="M19 19c6 1 11 4 9 9s-7 1-9-6z" ${F('p')} ${o}/><circle cx="10" cy="12" r="1.5" fill="${AMB}"/><circle cx="26" cy="12" r="1.5" fill="${AMB}"/></g>` +
    `<ellipse cx="18" cy="18.5" rx="1.7" ry="8" fill="#2A2F44" ${o}/>` + ln('M17.5 11C16 7.5 14.5 6.5 13 6.5M18.5 11C20 7.5 21.5 6.5 23 6.5', INK, 1) + `</g>`);

  add('light', G('g', 'ice'),
    ln('M2 20.5L12.5 17.4', INK, 1.8) + `<path d="M18 6L29 27H7z" ${F('g')} opacity=".55" ${o}/>` + hl('M16.5 10.5l-5.5 10.5') + ln('M12.5 17.4l10.8.6', INK, 1.2, 'opacity=".6"') +
    draw('M23.3 18L34 14', PNK, 1.5) + draw('M23.3 18L34 17.3', AMB, 1.5, 'd1') + draw('M23.3 18L34 20.6', MNT, 1.5, 'd2') + draw('M23.3 18L34 24', VIO, 1.5, 'd3'));

  add('logic', G('g', 'violet'),
    ln('M3 13h6M3 23h6M27 18h3', ICE, 1.6) + `<circle cx="3" cy="13" r="1.4" fill="${MNT}"/><circle cx="3" cy="23" r="1.4" fill="${MNT}"/>` +
    `<path d="M9 8.5h9a9.5 9.5 0 0 1 0 19H9z" ${F('g')} ${o}/>` + hl('M11.5 11h6') + T(17, 21.5, 9, '&amp;') +
    `<circle cx="32" cy="18" r="3.6" fill="${AMB}" opacity=".3" class="ic-blink"/><circle cx="32" cy="18" r="2.2" fill="${AMB}" ${o}/>`);

  add('magnets', G('m', 'pink') + G('t', 'ink'),
    ln('M10.5 9c0-7 15-7 15 0M8.5 9c0-10 19-10 19 0', ICE, 1.1, 'stroke-dasharray="1.5 2" class="ic-march" opacity=".8"') +
    `<g class="ic-shake"><path d="M7 10v9a11 11 0 0 0 22 0v-9h-7v9a4 4 0 0 1-8 0v-9z" ${F('m')} ${o}/><rect x="7" y="10" width="7" height="5" ${F('t')} ${o}/><rect x="22" y="10" width="7" height="5" ${F('t')} ${o}/>` +
    T(10.5, 14, 4.5, 'N') + T(25.5, 14, 4.5, 'S') + hl('M9 21a9 9 0 0 0 3.5 6') + `</g>`);

  add('measure', G('r', 'amber'),
    draw('M6 8h24', ICE, 1.3) + ln('M6 6v4M30 6v4', ICE, 1.3) +
    `<g class="ic-slide"><rect x="3" y="14" width="30" height="10" rx="2" ${F('r')} ${o}/>` + ln('M6 14v4.5M9 14v2.5M12 14v4.5M15 14v2.5M18 14v5.5M21 14v2.5M24 14v4.5M27 14v2.5M30 14v4.5', '#5E3C0C', 1) + hl('M5 22h26') + `</g>`);

  add('moles', G('v', 'violet') + G('t', 'ink'),
    sh(11, 33.2) + `<path d="M14 4h8v9l8 14a3 3 0 0 1-2.6 4.5H8.6A3 3 0 0 1 6 27l8-14z" fill="${ICE}" opacity=".12"/>` +
    `<path d="M10.3 20h15.4l3.6 6.4a2 2 0 0 1-1.7 3H8.4a2 2 0 0 1-1.7-3z" ${F('v')}/>` + `<path d="M14 4h8v9l8 14a3 3 0 0 1-2.6 4.5H8.6A3 3 0 0 1 6 27l8-14z" fill="none" ${o}/>` + ln('M13 4h10', INK, 1.6) +
    `<rect x="12.5" y="23" width="11" height="5" rx="1.2" ${F('t')} ${o}/>` + T(18, 26.9, 4.4, 'mol') +
    `<circle cx="17" cy="16.5" r="1.2" fill="none" stroke="${ICE}" class="ic-rise"/><circle cx="19.5" cy="13" r=".9" fill="none" stroke="${ICE}" class="ic-rise d2"/>`);

  const coin = y => `<path d="M6 ${y}v2.6a8 3 0 0 0 16 0V${y}" fill="#C7841F" ${o}/><ellipse cx="14" cy="${y}" rx="8" ry="3" fill="url(#$a)" ${o}/>`;
  add('money', G('a', 'amber') + G('n', 'mint'),
    sh(12, 32.8) + `<rect x="17" y="6" width="16" height="10" rx="1.5" ${F('n')} ${o}/><circle cx="25" cy="11" r="2.6" fill="none" stroke="#2F7D5B" stroke-width="1.1"/>` +
    coin(27) + coin(23.5) + `<g class="ic-bob">${coin(20)}${hl('M10 19.3h4')}</g>`);

  add('motion', R('b', 'pink'),
    ln('M3 28.5h30', INK, 1.2, 'opacity=".5"') + draw('M3 15h8', ICE, 1.4) + draw('M5 20h7', ICE, 1.4, 'd1') + draw('M3 25h8', ICE, 1.4, 'd2') +
    `<g class="ic-spin"><circle cx="23" cy="21" r="7.2" ${F('b')} ${o}/>${ln('M17 18c4 1 8 4 10.5 8.5', '#fff', 1.2, 'opacity=".55"')}</g>` + ln('M15 8.5h12M24 5.5l3 3-3 3', AMB, 1.6));

  add('numberline', '',
    ln('M3 25h30', INK, 1.6) + ln('M6 22.5v5M12 23.5v3M18 22.5v5M24 23.5v3M30 22.5v5', INK, 1.2) +
    draw('M6 22c2-8 10-8 12 0', AMB, 1.6) + draw('M18 22c2-8 10-8 12 0', AMB, 1.6, 'd2') + `<circle cx="30" cy="19.5" r="2.8" fill="${VIO}" ${o} class="ic-bob"/>`);

  add('particles', G('n', 'navy') + R('a', 'ice') + R('b', 'pink') + R('c', 'mint'),
    `<rect x="4" y="4" width="28" height="28" rx="4.5" ${F('n')} ${o}/>` +
    [[11, 11, 'a', ''], [22, 9, 'b', 'd1'], [27, 18, 'c', 'd2'], [16, 19, 'a', 'd3'], [9, 25, 'b', 'd2'], [21, 27, 'c', ''], [27, 27, 'a', 'd1']]
      .map(([x, y, g, d]) => `<circle cx="${x}" cy="${y}" r="3" ${F(g)} ${o} class="ic-jitter ${d}"/>`).join(''));

  add('percent', '',
    `<circle cx="18" cy="18" r="13" fill="none" stroke="#2A2F44" stroke-width="4"/>` + draw('M18 5a13 13 0 1 1-12.4 17', MNT, 4) + T(18, 22.5, 12, '%', INK));

  add('periodic', G('t', 'violet'),
    sh(11, 33) + `<g class="ic-pulse"><rect x="5" y="4.5" width="26" height="26" rx="4" ${F('t')} ${o}/>` + hl('M8.5 7.5h8') + T(9.5, 12, 5.5, '11') + T(18, 23, 12.5, 'Na') + ln('M12.5 27h11', DK, 1, 'opacity=".45"') + `</g>`);

  add('ph', G('m', 'mint'),
    `<path d="M8 4h8v22a4 4 0 0 1-8 0z" fill="${ICE}" opacity=".12"/><path d="M8.7 15h6.6v11a3.3 3.3 0 0 1-6.6 0z" ${F('m')}/><path d="M8 4h8v22a4 4 0 0 1-8 0z" fill="none" ${o}/>` + ln('M7 4h10', INK, 1.6) +
    `<circle cx="11" cy="20" r=".9" fill="none" stroke="#fff" class="ic-rise"/><circle cx="13" cy="23" r=".7" fill="none" stroke="#fff" class="ic-rise d2"/>` +
    [PNK, '#EFB38A', AMB, MNT, ICE, VIO].map((c, i) => `<rect x="24" y="${4 + i * 4.6}" width="8" height="4.6" fill="${c}"/>`).join('') + `<rect x="24" y="4" width="8" height="27.6" rx="1" fill="none" ${o}/>` +
    `<path d="M19.5 17.2l3 1.6-3 1.6z" fill="${INK}" ${o} class="ic-bob"/>`);

  add('photosynthesis', R('s', 'amber') + G('l', 'mint'),
    `<g class="ic-spin">${ln('M9 1.5v2M9 14.5v2M1.5 9h2M14.5 9h2M3.7 3.7l1.4 1.4M12.9 12.9l1.4 1.4M3.7 14.3l1.4-1.4M12.9 5.1l1.4-1.4', AMB, 1.4)}</g><circle cx="9" cy="9" r="4.3" ${F('s')} ${o}/>` +
    draw('M14.5 14.5l4 4', AMB, 1.2) + `<path d="M10 32C10 20 19 13 32 13c0 12-8 19-22 19z" ${F('l')} ${o}/>` + ln('M10 32L26.5 17M17 25l-1-4M21 21.5l3.5.6', '#2F7D5B', 1.1) + hl('M28 16.5c-.8 3-2 5.5-4 7.5'));

  add('placevalue', G('h', 'ice') + G('t', 'violet') + G('u', 'pink'),
    sh(14, 33) + `<rect x="3" y="11" width="15" height="15" rx="1" ${F('h')} ${o}/>` + ln('M6 11v15M9 11v15M12 11v15M15 11v15M3 14h15M3 17h15M3 20h15M3 23h15', '#0F1117', .6, 'opacity=".4"') +
    `<rect x="20" y="11" width="3.5" height="15" rx=".8" ${F('t')} ${o}/><rect x="24.5" y="11" width="3.5" height="15" rx=".8" ${F('t')} ${o}/>` + ln('M20 14h8M20 17h8M20 20h8M20 23h8', '#0F1117', .6, 'opacity=".4"') +
    `<rect x="29.5" y="22.5" width="3.5" height="3.5" rx=".7" ${F('u')} ${o} class="ic-bob"/><rect x="29.5" y="18" width="3.5" height="3.5" rx=".7" ${F('u')} ${o} class="ic-bob d1"/><rect x="29.5" y="13.5" width="3.5" height="3.5" rx=".7" ${F('u')} ${o} class="ic-bob d2"/>`);

  add('probability', '',
    sh(11, 33.4) + `<path d="M18 19V6A13 13 0 0 1 31 19z" fill="${VIO}"/><path d="M18 19h13A13 13 0 0 1 18 32z" fill="${PNK}"/><path d="M18 19v13A13 13 0 0 1 5 19z" fill="${MNT}"/><path d="M18 19H5A13 13 0 0 1 18 6z" fill="${AMB}"/>` +
    `<circle cx="18" cy="19" r="13" fill="none" ${o}/>` + hl('M9 11a12 12 0 0 1 5-3.6') + `<g class="ic-orbit" style="--o:18px 19px">${ln('M18 19l6-7.5', DK, 2)}<path d="M25.5 10l-.6 3.6-2.6-2z" fill="${DK}"/></g><circle cx="18" cy="19" r="2" fill="${INK}" ${o}/>`);

  add('ptable', `<pattern id="$p" width="3.8" height="3.7" patternUnits="userSpaceOnUse"><path d="M3.8 0V3.7H0" fill="none" stroke="#0F1117" stroke-width=".7"/></pattern>`,
    `<rect x="3.8" y="3.7" width="3.8" height="22.2" fill="${PNK}"/><rect x="7.6" y="7.4" width="3.8" height="18.5" fill="${PNK}"/><rect x="11.4" y="14.8" width="11.4" height="11.1" fill="${ICE}"/>` +
    `<rect x="22.8" y="7.4" width="7.6" height="18.5" fill="${MNT}"/><rect x="30.4" y="3.7" width="3.8" height="22.2" fill="${VIO}"/><rect x="11.4" y="29.6" width="18.9" height="3.7" fill="${AMB}"/>` +
    `<rect x="3.8" y="3.7" width="30.4" height="29.6" fill="url(#$p)"/><rect x="15.2" y="18.5" width="3.8" height="3.7" fill="#fff" class="ic-blink"/><rect x="26.6" y="11.1" width="3.8" height="3.7" fill="#fff" opacity=".8" class="ic-blink d2"/>`);

  add('quiz', G('a', 'violet') + G('b', 'pink') + G('c', 'amber') + G('d', 'mint'),
    `<rect x="4" y="4" width="13" height="13" rx="3.5" ${F('a')} ${o}/><rect x="19" y="4" width="13" height="13" rx="3.5" ${F('b')} ${o}/><rect x="4" y="19" width="13" height="13" rx="3.5" ${F('c')} ${o}/>` +
    `<path d="M10.5 7.5l3.5 6h-7z" fill="${DK}" opacity=".5"/><path d="M25.5 7l3.5 3.5-3.5 3.5-3.5-3.5z" fill="${DK}" opacity=".5"/><circle cx="10.5" cy="25.5" r="3" fill="${DK}" opacity=".5"/>` +
    `<g class="ic-pulse"><rect x="19" y="19" width="13" height="13" rx="3.5" ${F('d')} ${o}/>${ln('M22 25.5l2.6 2.6 4.6-5', DK, 1.9)}</g>` + hl('M6.5 6.5h4M21.5 6.5h4M6.5 21.5h4'));

  add('rates', G('p', 'pink') + R('w', 'ink'),
    `<path d="M8 8h6v7l6 11a2.5 2.5 0 0 1-2.2 3.7H4.2A2.5 2.5 0 0 1 2 26l6-11z" fill="${ICE}" opacity=".12"/><path d="M5.3 21h11.4l2.6 4.8a1.6 1.6 0 0 1-1.4 2.4H4.1a1.6 1.6 0 0 1-1.4-2.4z" ${F('p')}/>` +
    `<path d="M8 8h6v7l6 11a2.5 2.5 0 0 1-2.2 3.7H4.2A2.5 2.5 0 0 1 2 26l6-11z" fill="none" ${o}/>` + ln('M7 8h8', INK, 1.6) +
    `<circle cx="10" cy="17.5" r="1.1" fill="none" stroke="${INK}" class="ic-rise"/><circle cx="12" cy="13" r=".8" fill="none" stroke="${INK}" class="ic-rise d2"/>` +
    `<rect x="24.8" y="3" width="2.4" height="2.4" rx=".6" fill="${AMB}" ${o}/><circle cx="26" cy="13" r="7" ${F('w')} ${o}/><g class="ic-orbit" style="--o:26px 13px">${ln('M26 13V8.5', '#C9708A', 1.6)}</g><circle cx="26" cy="13" r="1.1" fill="${DK}"/>`);

  add('ratio', G('a', 'violet') + G('b', 'pink'),
    `<rect x="4" y="8" width="5.5" height="7" rx="1.2" ${F('a')} ${o} class="ic-grow"/><rect x="10.5" y="8" width="5.5" height="7" rx="1.2" ${F('a')} ${o} class="ic-grow d1"/>` +
    `<rect x="4" y="20" width="5.5" height="7" rx="1.2" ${F('b')} ${o} class="ic-grow"/><rect x="10.5" y="20" width="5.5" height="7" rx="1.2" ${F('b')} ${o} class="ic-grow d1"/><rect x="17" y="20" width="5.5" height="7" rx="1.2" ${F('b')} ${o} class="ic-grow d2"/>` +
    hl('M5.5 10v3M5.5 22v3') + T(29, 21, 9, '2:3', AMB));

  add('shapes', G('t', 'violet') + R('c', 'pink') + G('s', 'mint') + G('a', 'amber'),
    `<path d="M10 4l8 14H2z" ${F('t')} ${o} class="ic-spin"/><circle cx="25.5" cy="11" r="6.5" ${F('c')} ${o} class="ic-pulse"/><rect x="5" y="21" width="11" height="11" rx="1.6" ${F('s')} ${o} class="ic-bob"/>` +
    `<path d="M26 20l1.8 3.7 4 .6-2.9 2.8.7 4-3.6-1.9-3.6 1.9.7-4-2.9-2.8 4-.6z" ${F('a')} ${o} class="ic-spin d1"/>` + hl('M23 7.5a4 4 0 0 1 2.5-1.5'));

  add('stats', G('b', 'ice'),
    [[6, 4], [11, 10], [16, 16], [21, 10], [26, 4]].map(([x, h], i) => `<rect x="${x}" y="${30 - h}" width="4.4" height="${h}" rx=".8" ${F('b')} opacity=".75" class="ic-grow d${i % 3}"/>`).join('') +
    ln('M3 30h30', INK, 1.3) + ln('M18.2 8v22', AMB, 1.2, 'stroke-dasharray="1.6 1.6"') + draw('M3 28.5C10 28.5 12 10 18.2 10s8.2 18.5 14.8 18.5', PNK, 1.9));

  add('timestables', G('a', 'violet') + R('b', 'pink'),
    [0, 1, 2].map(r => [0, 1, 2].map(c => `<rect x="${4 + c * 7}" y="${13 + r * 7}" width="6" height="6" rx="1.3" ${F('a')} ${o} class="ic-pulse d${(r + c) % 4}"/>`).join('')).join('') +
    `<circle cx="28" cy="8.5" r="6" ${F('b')} ${o}/>` + T(28, 11.8, 9.5, '×'));

  add('transform', G('t', 'violet'),
    ln('M4 10h28M4 17h28M4 24h28M11 4v28M25 4v28', ICE, .6, 'opacity=".18"') + ln('M18 3v30', AMB, 1.2, 'stroke-dasharray="2 2"') +
    `<path d="M30 26l-6-12-3 12z" fill="${PNK}" fill-opacity=".3" stroke="${PNK}" stroke-width="1.2" stroke-dasharray="1.6 1.4" stroke-linejoin="round"/>` +
    `<path d="M6 26l6-12 3 12z" ${F('t')} ${o} class="ic-mirror"/>`);

  add('trig', G('t', 'ice'),
    sh(11, 32) + `<path d="M6 29h22V9z" ${F('t')} ${o}/>` + hl('M9.5 26.2L25 14.5') + ln('M24.5 29v-3.5H28', DK, 1.1) + draw('M12.2 29A6.2 6.2 0 0 0 10.6 24.8', AMB, 1.8) + T(14.5, 27.3, 5, 'θ', '#8A5A14'));

  add('watercycle', R('s', 'amber') + G('c', 'ink') + G('w', 'ice'),
    `<circle cx="8" cy="8" r="6" fill="${AMB}" opacity=".2" class="ic-pulse"/><circle cx="8" cy="8" r="4" ${F('s')} ${o}/>` +
    `<path d="M13 18a4 4 0 0 1 .8-7.9A6 6 0 0 1 25 8.5a4.8 4.8 0 0 1 5 9.5z" ${F('c')} ${o}/>` +
    [16, 21, 26].map((x, i) => `<path d="M${x} 20.5l1.2 2a1.2 1.2 0 1 1-2.4 0z" fill="${ICE}" class="ic-fall d${i + 1}"/>`).join('') +
    draw('M7 27c0-5 2-8 4.5-9', AMB, 1.2) + `<path d="M2 30c3-2 5-2 8 0s5 2 8 0 5-2 8 0 5 2 8 0v4H2z" ${F('w')} ${o}/>`);

  add('waves', G('n', 'navy') + `<clipPath id="$c"><rect x="3" y="5" width="30" height="26" rx="4"/></clipPath>`,
    `<rect x="3" y="5" width="30" height="26" rx="4" ${F('n')} ${o}/>` +
    `<g clip-path="url(#$c)">${ln('M3 18h30', INK, .8, 'opacity=".25"')}<g class="ic-wave">${ln('M-12 15q3-7 6 0t6 0t6 0t6 0t6 0t6 0t6 0t6 0t6 0t6 0', ICE, 1.8)}</g><g class="ic-wave d2">${ln('M-12 23q3-4 6 0t6 0t6 0t6 0t6 0t6 0t6 0t6 0t6 0t6 0', VIO, 1.6)}</g></g>`);

  // ---------- new tools ----------
  add('timer', G('b', 'violet') + R('f', 'ink') + G('a', 'amber'),
    sh(10, 33.4) + `<rect x="15.5" y="3" width="5" height="3" rx="1" ${F('a')} ${o}/>` + ln('M18 6v2M27.5 10.5l2-2', INK, 1.8) +
    `<circle cx="18" cy="20" r="12" ${F('b')} ${o}/><circle cx="18" cy="20" r="9.5" ${F('f')} ${o}/><path d="M18 20V10.5A9.5 9.5 0 0 1 27.2 22.5z" fill="${PNK}" opacity=".35"/>` +
    ln('M18 11.3v1.5M26.7 20h-1.5M18 28.7v-1.5M9.3 20h1.5', '#4A4F66', 1.2) + `<g class="ic-orbit" style="--o:18px 20px">${ln('M18 20v-7.5', '#C9708A', 1.7)}</g><circle cx="18" cy="20" r="1.5" fill="${DK}"/>`);

  add('picker', G('b', 'violet') + G('c', 'ink') + G('a', 'amber'),
    `<rect x="8.5" y="9" width="9" height="12" rx="1.5" ${F('c')} ${o}/>` +
    `<g class="ic-bob"><rect x="16" y="5" width="13" height="9.5" rx="1.6" ${F('a')} ${o}/>${ln('M18.5 8.5h8M18.5 11.3h5', DK, 1.2, 'opacity=".6"')}</g>` +
    `<path d="M6.5 19h23l-2.5 12a2 2 0 0 1-2 1.6H11a2 2 0 0 1-2-1.6z" ${F('b')} ${o}/><rect x="5" y="17" width="26" height="4" rx="1.6" ${F('b')} ${o}/>` + hl('M10 25.5l1 4') +
    `<path d="M6 7l.8 1.7L8.5 9.5l-1.7.8L6 12l-.8-1.7L3.5 9.5l1.7-.8z" fill="${AMB}" class="ic-twinkle"/>`);

  const person = (x, y, c) => `<circle cx="${x}" cy="${y}" r="2.3" fill="${c}" ${o}/><path d="M${x - 3.4} ${y + 7}a3.4 3.4 0 0 1 6.8 0z" fill="${c}" ${o}/>`;
  add('groups', '',
    [[9.5, 10, VIO, ''], [26.5, 10, PNK, 'd1'], [18, 26, MNT, 'd2']].map(([x, y, c, d]) =>
      `<circle cx="${x}" cy="${y}" r="7.3" fill="${c}" fill-opacity=".1" stroke="${c}" stroke-width="1" stroke-dasharray="1.6 1.6"/><g class="ic-bob ${d}">${person(x - 2.4, y - 3, c)}${person(x + 2.4, y - 2.4, c)}</g>`).join(''));

  add('dice', G('l', 'violet') + G('t', 'ink') + R('c', 'amber'),
    sh(12, 32.6) + `<g class="ic-shake"><path d="M15 4l10 5-10 5-10-5z" ${F('t')} ${o}/><path d="M5 9l10 5v12L5 21z" ${F('l')} ${o}/><path d="M25 9l-10 5v12l10-5z" fill="#6E58C4" ${o}/>` +
    `<ellipse cx="15" cy="9" rx="1.5" ry=".85" fill="${DK}"/><circle cx="8" cy="14.5" r="1.1" fill="#fff"/><circle cx="12" cy="20.5" r="1.1" fill="#fff"/><circle cx="22.5" cy="13.8" r="1" fill="#fff"/><circle cx="20" cy="17.5" r="1" fill="#fff"/><circle cx="17.5" cy="21.2" r="1" fill="#fff"/></g>` +
    `<g class="ic-flip"><circle cx="28.5" cy="27" r="5.3" ${F('c')} ${o}/><circle cx="28.5" cy="27" r="3.2" fill="none" stroke="#8A5A14" stroke-width=".9"/></g>`);

  add('scoreboard', G('n', 'navy') + G('a', 'amber'),
    ln('M11 27v5M25 27v5', INK, 1.4) + `<rect x="3" y="8" width="30" height="19" rx="3" ${F('n')} ${o}/>` + ln('M6 12h24', ICE, .7, 'opacity=".3"') +
    T(10.5, 24, 11.5, '3', PNK, 'class="ic-pulse"') + T(25.5, 24, 11.5, '2', ICE) + `<circle cx="18" cy="17" r=".9" fill="${INK}"/><circle cx="18" cy="21" r=".9" fill="${INK}"/>` +
    `<path d="M18 1.5l1.4 2.8 3 .5-2.2 2.1.5 3-2.7-1.4-2.7 1.4.5-3-2.2-2.1 3-.5z" ${F('a')} ${o} class="ic-spin"/>`);

  add('exitticket', G('t', 'pink'),
    sh(11, 32) + `<g class="ic-shake"><path d="M6 8h24a2 2 0 0 1 2 2v4a3 3 0 0 0 0 6v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-4a3 3 0 0 0 0-6v-4a2 2 0 0 1 2-2z" ${F('t')} ${o}/>` +
    ln('M23.5 9.5v15', DK, 1, 'stroke-dasharray="1.4 1.4" opacity=".4"') + ln('M8 13h12M8 17h9', DK, 1.2, 'opacity=".45"') + draw('M8 21.5l1.8 1.8 3.6-3.8', '#2F6B4F', 1.6) +
    `<path d="M27.2 14l.9 1.9 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3z" fill="${AMB}" ${o}/>` + hl('M7 10h6') + `</g>`);

  add('flashcards', G('b', 'violet') + G('f', 'ink'),
    sh(12, 32.5) + `<rect x="9" y="4" width="23" height="16" rx="2.5" ${F('b')} ${o}/>` + ln('M13 9h10M13 12.5h7', DK, 1.1, 'opacity=".4"') +
    `<g class="ic-flip"><rect x="4" y="12" width="23" height="17" rx="2.5" ${F('f')} ${o}/>${T(15.5, 25, 11, '?', '#C9708A')}${hl('M6.5 14.5h6')}</g>`);

  add('columns', G('n', 'navy'),
    `<rect x="4" y="3" width="28" height="30" rx="3" ${F('n')} ${o}/>` + ln('M15.6 6v25M20.4 6v25', ICE, .6, 'opacity=".18"') + T(18, 9, 5, '1', AMB, 'class="ic-bob"') +
    T(18, 16, 7.5, '4', INK) + T(22.8, 16, 7.5, '7', INK) + T(10, 23, 7.5, '+', INK) + T(18, 23, 7.5, '3', INK) + T(22.8, 23, 7.5, '8', INK) + ln('M8 25h20', INK, 1.3) +
    `<g class="ic-pulse">${T(18, 31, 7.5, '8', MNT)}${T(22.8, 31, 7.5, '5', MNT)}</g>`);

  add('factors', R('a', 'violet') + R('b', 'ice') + R('c', 'pink'),
    draw('M15.5 10.5L12 15M20.5 10.5L24 15', INK, 1.2) + draw('M9.5 21L7.5 25.5M12.5 21l2.5 4.5M22.5 21l-1.5 4.5M26.5 21l2 4.5', INK, 1.2, 'd1') +
    `<g font-family="Fredoka,system-ui,sans-serif" font-weight="600" font-size="5" text-anchor="middle" fill="${DK}"><circle cx="18" cy="7" r="4.8" ${F('a')} ${o}/><text x="18" y="8.8" font-size="4.8">36</text>` +
    `<circle cx="11" cy="18" r="4" ${F('b')} ${o}/><circle cx="25" cy="18" r="4" ${F('b')} ${o}/><text x="11" y="19.8">4</text><text x="25" y="19.8">9</text>` +
    [[7, 'd1', '2'], [15, 'd2', '2'], [21, 'd3', '3'], [29, '', '3']].map(([x, d, n]) => `<g class="ic-pulse ${d}"><circle cx="${x}" cy="29" r="3.5" ${F('c')} ${o}/><text x="${x}" y="30.8">${n}</text></g>`).join('') + '</g>');

  add('algtiles', G('s', 'violet') + G('x', 'ice') + G('u', 'pink'),
    `<rect x="4" y="4" width="14" height="14" rx="1.5" ${F('s')} ${o}/>` + T(11, 13.5, 6.5, 'x²') + hl('M6.5 6.5h4') +
    `<rect x="20" y="4" width="4.5" height="14" rx="1" ${F('x')} ${o}/><rect x="26.5" y="4" width="4.5" height="14" rx="1" ${F('x')} ${o}/><rect x="4" y="20" width="14" height="4.5" rx="1" ${F('x')} ${o}/><rect x="4" y="26.5" width="14" height="4.5" rx="1" ${F('x')} ${o}/>` +
    [[20, 20, ''], [26.5, 20, 'd1'], [20, 26.5, 'd2'], [26.5, 26.5, 'd3']].map(([x, y, d]) => `<rect x="${x}" y="${y}" width="4.5" height="4.5" rx="1" ${F('u')} ${o} class="ic-bob ${d}"/>`).join(''));

  add('inequal', G('b', 'violet'),
    `<rect x="5" y="4" width="18" height="10" rx="3" ${F('b')} ${o}/>` + T(14, 11.4, 6.5, 'x &gt; 2') + ln('M3 25h30', INK, 1.4) + ln('M6 23v4M12 23v4M18 23v4M24 23v4M30 23v4', INK, 1) +
    `<g class="ic-slide">${ln('M14.8 25H29.5', MNT, 3)}${ln('M27.5 21.5L31.5 25l-4 3.5', MNT, 2)}</g><circle cx="12" cy="25" r="2.6" fill="#1B1F2C" stroke="${MNT}" stroke-width="1.6"/>`);

  add('simeq', '',
    ln('M4 10h28M4 18h28M4 26h28M10 4v28M18 4v28M26 4v28', ICE, .6, 'opacity=".15"') + draw('M5 28L30 8', PNK, 1.9) + draw('M5 10L31 27', ICE, 1.9, 'd1') +
    `<circle cx="17.4" cy="18.1" r="4.6" fill="none" stroke="${AMB}" stroke-width="1" class="ic-ping"/><circle cx="17.4" cy="18.1" r="2.4" fill="${AMB}" ${o} class="ic-pulse"/>`);

  add('quadratic', '',
    ln('M3 20h30M18 3v30', INK, 1, 'opacity=".45"') + ln('M18 6v24', PNK, 1.1, 'stroke-dasharray="1.6 1.6" opacity=".8"') + draw('M6 6C10 34 26 34 30 6', VIO, 2) +
    `<circle cx="9.9" cy="20" r="1.6" fill="${MNT}" ${o}/><circle cx="26.1" cy="20" r="1.6" fill="${MNT}" ${o}/><circle cx="18" cy="27" r="2.3" fill="${AMB}" ${o} class="ic-pulse"/>`);

  add('nets', G('c', 'ice') + G('s', 'violet') + G('t', 'pink'),
    sh(9, 33.2) + `<rect x="14.5" y="9.5" width="7" height="21" ${F('c')} ${o}/><rect x="7.5" y="9.5" width="7" height="7" ${F('s')} ${o}/><rect x="21.5" y="9.5" width="7" height="7" ${F('s')} ${o}/>` +
    ln('M14.5 16.5h7M14.5 23.5h7', '#0F1117', 1, 'stroke-dasharray="1.2 1.2"') + `<rect x="14.5" y="2.5" width="7" height="7" ${F('t')} ${o} class="ic-fold"/>`);

  add('bearings', G('n', 'navy') + G('p', 'pink'),
    T(18, 5.6, 5.5, 'N', INK) + `<circle cx="18" cy="19.5" r="12.5" ${F('n')} ${o}/>` + ln('M18 7.5v2M30 19.5h-2M18 31.5v-2M6 19.5h2', ICE, 1.2) +
    ln('M18 19.5L28.8 13.3', AMB, 1.2, 'stroke-dasharray="1.6 1.4"') + draw('M18 10.5A9 9 0 0 1 25.8 15', AMB, 1.6) +
    `<g class="ic-swing" style="--o:18px 19.5px"><path d="M15.6 19.5L18 10l2.4 9.5z" ${F('p')} ${o}/><path d="M15.6 19.5L18 29l2.4-9.5z" fill="${INK}" ${o}/></g><circle cx="18" cy="19.5" r="1.3" fill="${AMB}"/>`);

  add('piechart', G('a', 'amber'),
    sh(11, 33.2) + `<path d="M18 18V5A13 13 0 0 1 24.5 29.26z" fill="${VIO}" ${o}/><path d="M18 18L24.5 29.26A13 13 0 0 1 5.78 22.45z" fill="${ICE}" ${o}/><path d="M18 18L5.78 22.45A13 13 0 0 1 9.64 8.04z" fill="${MNT}" ${o}/>` +
    hl('M21.5 7.5a11 11 0 0 1 6 5') + `<path d="M17.3 16.1L8.94 6.14A13 13 0 0 1 17.3 3.1z" ${F('a')} ${o} class="ic-pop" style="--dx:-.7px;--dy:-1.8px"/>`);

  add('stdform', G('b', 'violet'),
    sh(12, 31.6) + `<rect x="3" y="8" width="30" height="20" rx="5" ${F('b')} ${o}/>` + hl('M7 11h8') + T(15.5, 23, 9.5, '4×10') + T(29, 16.5, 6.5, '6', '#7A2E48', 'class="ic-bob"'));

  add('body', G('b', 'ice') + G('h', 'pink'),
    sh(7, 33) + `<circle cx="18" cy="6.5" r="3.6" ${F('b')} ${o}/><path d="M13.5 11.5h9a3 3 0 0 1 3 3V22h-2.5v10.5h-3.6v-8h-.8v8h-3.6V22h-2.5v-7.5a3 3 0 0 1 3-3z" ${F('b')} ${o}/>` +
    ln('M15.5 14v7', '#5A8FB0', .9, 'opacity=".6"') + `<path d="M19.6 20l-2.6-2.6a1.5 1.5 0 0 1 2.6-1.8 1.5 1.5 0 0 1 2.6 1.8z" ${F('h')} stroke="#0F1117" stroke-width=".9" stroke-linejoin="round" class="ic-pulse"/>`);

  add('plants', G('l', 'mint') + G('p', 'amber'),
    `<g class="ic-sway" style="--o:18px 22px">${ln('M18 22V9', '#4FB48A', 1.6)}<path d="M18 17.5c-4 0-7-2-8-6 4 0 7 2 8 6z" ${F('l')} ${o}/><path d="M18 13.5c4 0 7-2 8-6-4 0-7 2-8 6z" ${F('l')} ${o}/><circle cx="18" cy="7" r="2.6" fill="${PNK}" ${o}/></g>` +
    `<circle cx="18" cy="20" r=".9" fill="${ICE}" class="ic-rise"/><path d="M11 24h14l-2 8.5H13z" ${F('p')} ${o}/><rect x="10" y="21.8" width="16" height="3.2" rx="1" fill="#C7841F" ${o}/>` + hl('M13.5 27l.6 3.5'));

  add('microscope', G('v', 'violet') + G('i', 'ice') + R('l', 'amber'),
    `<rect x="7" y="29.5" width="20" height="3.5" rx="1.5" ${F('v')} ${o}/><path d="M20 29.5v-11a4 4 0 0 0-4-4h-1v-3h1a7 7 0 0 1 7 7v11z" ${F('v')} ${o}/>` +
    `<rect x="11" y="4" width="5" height="12" rx="1" ${F('i')} ${o}/><rect x="10.2" y="2.5" width="6.6" height="3" rx="1" fill="${INK}" ${o}/><path d="M12 16h3l-.5 3h-2z" fill="${INK}" ${o}/>` +
    `<rect x="8" y="20" width="12" height="2" rx=".8" fill="${INK}" ${o}/><rect x="10" y="19" width="8" height="1" fill="${ICE}"/>` + hl('M12.5 6v8') +
    `<circle cx="13.5" cy="25.5" r="3.5" fill="${AMB}" opacity=".25" class="ic-pulse"/><circle cx="13.5" cy="25.5" r="2" ${F('l')} ${o}/><g class="ic-spin"><circle cx="23" cy="19" r="2.2" fill="${AMB}" ${o}/>${ln('M23 17.6v1.4', DK, 1)}</g>`);

  add('quadrat', G('g', 'mint'),
    `<rect x="6" y="6" width="24" height="24" rx="1" ${F('g')} fill-opacity=".22"/>` + ln('M9 28l1-3 1 3M24 12l1-3 1 3M14.5 20l1-3 1 3M25 27l1-3 1 3M8 15l1-3 1 3', MNT, 1) +
    [[10, 10, PNK, ''], [26, 18, AMB, 'd1'], [18, 26, VIO, 'd2'], [19.5, 11, PNK, 'd3']].map(([x, y, c, d]) => `<circle cx="${x}" cy="${y}" r="1.7" fill="${c}" ${o} class="ic-pulse ${d}"/>`).join('') +
    ln('M14 6v24M22 6v24M6 14h24M6 22h24', AMB, .8, 'opacity=".7"') + `<rect x="6" y="6" width="24" height="24" rx="1" fill="none" stroke="${AMB}" stroke-width="2"/>`);

  add('heatflow', R('f', 'amber'),
    ln('M5 14h22', INK, 1.3, 'opacity=".75"') + draw('M5 21c4-5 7 5 11 0s6-4 7-1', PNK, 1.8) +
    `<path d="M16 4c-2.5 0-4 1.6-4 3.6 0 2.4 2.2 3.4 2.5 6 1.6-1 2.2-2.4 2-3.8.6.4 1 1.1 1.1 2 1.3-1.2 2.4-2.6 2.4-4.3 0-2-1.6-3.5-4-3.5z" ${F('f')} ${o} class="ic-flicker"/>`);
  add('heating', R('f', 'amber'),
    ln('M5 4v27h27', INK, 1.3, 'opacity=".75"') + draw('M6 28L11 21h6l4-8h5l4-7', PNK, 1.8) + ln('M11 21h6M21 13h5', MNT, 2.2) +
    `<path d="M27 30.5c-2.5 0-4-1.6-4-3.6 0-2.4 2.2-3.4 2.5-6 1.6 1 2.2 2.4 2 3.8.6-.4 1-1.1 1.1-2 1.3 1.2 2.4 2.6 2.4 4.3 0 2-1.6 3.5-4 3.5z" ${F('f')} ${o} class="ic-flicker"/>`);

  add('separation', G('p', 'ink') + G('w', 'ice'),
    `<path d="M10 22h16v9a2 2 0 0 1-2 2H12a2 2 0 0 1-2-2z" fill="${ICE}" opacity=".12"/><path d="M10.7 27h14.6v4a1.4 1.4 0 0 1-1.4 1.4H12.1a1.4 1.4 0 0 1-1.4-1.4z" ${F('w')}/><path d="M10 22h16v9a2 2 0 0 1-2 2H12a2 2 0 0 1-2-2z" fill="none" ${o}/>` +
    `<path d="M8 5h20l-8 11v5h-4v-5z" fill="${ICE}" fill-opacity=".15" ${o}/><path d="M10.5 6h15L18 15.5z" ${F('p')} ${o}/><path d="M14 9h8l-2.4 3h-3.2z" fill="#A8742A"/>` +
    `<path d="M18 22.5l1 1.6a1 1 0 1 1-2 0z" fill="${ICE}" class="ic-fall"/>`);

  add('bonding', R('a', 'violet') + R('b', 'pink'),
    `<circle cx="12" cy="18" r="8.5" fill="${VIO}" fill-opacity=".18" stroke="${VIO}" stroke-width="1.3"/><circle cx="24" cy="18" r="8.5" fill="${PNK}" fill-opacity=".18" stroke="${PNK}" stroke-width="1.3"/>` +
    `<circle cx="11" cy="18" r="3.6" ${F('a')} ${o}/><circle cx="25" cy="18" r="3.6" ${F('b')} ${o}/>` +
    `<g class="ic-orbit" style="--o:12px 18px"><circle cx="3.5" cy="18" r="1.4" fill="${ICE}" ${o}/></g><g class="ic-orbit d2" style="--o:24px 18px"><circle cx="32.5" cy="18" r="1.4" fill="${ICE}" ${o}/></g>` +
    `<g class="ic-pulse"><circle cx="18" cy="14.5" r="1.6" fill="${AMB}" ${o}/><circle cx="18" cy="21.5" r="1.6" fill="${AMB}" ${o}/></g>`);

  add('electrolysis', G('w', 'ice') + G('e', 'ink') + G('a', 'amber'),
    ln('M11.5 9V4h13v5', INK, 1.2) + `<rect x="15" y="2" width="6" height="4" rx="1" ${F('a')} ${o}/>` + T(13, 3.8, 4, '+', INK) + T(23, 3.8, 4, '−', INK) +
    `<path d="M5 12h26v17a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z" fill="${ICE}" opacity=".12"/><path d="M5.7 16h24.6v13a2.3 2.3 0 0 1-2.3 2.3H8A2.3 2.3 0 0 1 5.7 29z" ${F('w')} opacity=".8"/><path d="M5 12h26v17a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z" fill="none" ${o}/>` +
    `<rect x="10" y="8" width="3" height="18" rx=".8" ${F('e')} ${o}/><rect x="23" y="8" width="3" height="18" rx=".8" ${F('e')} ${o}/>` +
    [[14.6, 24, ''], [8.5, 21, 'd2'], [21.4, 22, 'd1'], [27.6, 25, 'd3']].map(([x, y, d]) => `<circle cx="${x}" cy="${y}" r="1" fill="none" stroke="#fff" stroke-width=".9" class="ic-rise ${d}"/>`).join(''));

  add('moments', G('v', 'violet') + G('a', 'amber') + G('p', 'pink') + G('m', 'mint'),
    ln('M6 31.5h24', INK, 1.2, 'opacity=".5"') + `<path d="M18 21.5l-5.5 10h11z" ${F('v')} ${o}/>` +
    `<g class="ic-tilt" style="--o:18px 21px"><rect x="3" y="19" width="30" height="3" rx="1.5" ${F('a')} ${o}/><rect x="5" y="12.5" width="6.5" height="6.5" rx="1" ${F('p')} ${o}/><rect x="26" y="15" width="4" height="4" rx=".8" ${F('m')} ${o}/>${ln('M8.2 4v5M6.2 7.4l2 2 2-2', ICE, 1.3)}</g>`);

  add('spectrum', '<linearGradient id="$s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#E77A8E"/><stop offset=".25" stop-color="#F2C46D"/><stop offset=".5" stop-color="#9FE3C4"/><stop offset=".75" stop-color="#A9DDF3"/><stop offset="1" stop-color="#B7A1F2"/></linearGradient><clipPath id="$c"><rect x="3" y="22" width="30" height="8" rx="2"/></clipPath>',
    draw('M3 14c3-8 6-8 9 0s5 7 7 0 3-6 5 0 2.5 5 4 0 2-4 3 0 1.5 3 2 0', INK, 1.5) + `<rect x="3" y="22" width="30" height="8" rx="2" ${F('s')} ${o}/>` +
    `<g clip-path="url(#$c)"><rect x="1" y="21" width="3" height="10" fill="#fff" opacity=".45" class="ic-sweep"/></g>`);

  add('halflife', '',
    ln('M5 4v27h27', INK, 1.3, 'opacity=".75"') + ln('M5 17.5h5V31M5 24.2h11.5V31', AMB, 1, 'stroke-dasharray="1.4 1.4" opacity=".8"') + draw('M5.5 5C9 17 15 26 31 29', PNK, 1.9) +
    [[21, 7, ICE, ''], [25.5, 7, VIO, 'ic-blink'], [30, 7, ICE, ''], [23.2, 11.5, VIO, 'ic-blink d2'], [27.8, 11.5, ICE, 'ic-blink d1']].map(([x, y, c, k]) => `<circle cx="${x}" cy="${y}" r="2" fill="${c}" ${o} class="${k}"/>`).join(''));

  add('flowchart', G('s', 'mint') + G('d', 'amber') + G('b', 'violet'),
    draw('M18 8.5V11.5', INK, 1.3) + draw('M18 22v3', INK, 1.3, 'd1') + draw('M24 17h4.5v8', INK, 1.3, 'd2') + ln('M16.5 10.3L18 12l1.5-1.7M16.5 23.8L18 25.5l1.5-1.7M27 23.8l1.5 1.7 1.5-1.7', INK, 1.1) +
    `<rect x="11" y="2.5" width="14" height="6" rx="3" ${F('s')} ${o}/><path d="M18 12l6 5-6 5-6-5z" ${F('d')} ${o} class="ic-pulse"/>` +
    `<rect x="11" y="25.5" width="14" height="7" rx="1.6" ${F('b')} ${o}/><rect x="25.5" y="25.5" width="7" height="7" rx="1.6" ${F('b')} ${o}/>` + hl('M13.5 4.5h5'));

  add('pixels', G('n', 'navy') + G('p', 'pink') + `<pattern id="$g" width="4" height="4" y="2" patternUnits="userSpaceOnUse"><path d="M4 0V4H0" fill="none" stroke="${ICE}" stroke-width=".5" opacity=".35"/></pattern>`,
    `<rect x="4" y="4" width="28" height="28" rx="3" ${F('n')} ${o}/><path d="M8 6h8v4H8zM20 6h8v4h-8zM4.7 10h26.6v8H4.7zM8 18h20v4H8zM12 22h12v4H12zM16 26h4v4h-4z" ${F('p')}/>` +
    `<rect x="4" y="4" width="28" height="28" rx="3" fill="url(#$g)"/><rect x="8" y="10" width="4" height="4" fill="#fff" opacity=".6" class="ic-blink"/><rect x="12" y="6" width="4" height="4" fill="#fff" opacity=".45" class="ic-blink d2"/>`);

  add('spreadsheet', G('w', 'ink'),
    sh(12, 33) + `<rect x="3" y="5" width="30" height="26" rx="2.5" ${F('w')} ${o}/><path d="M3.7 7.5a1.8 1.8 0 0 1 1.8-1.8h25a1.8 1.8 0 0 1 1.8 1.8V10H3.7z" fill="${VIO}"/><path d="M3.7 10H8v20.3H5.5a1.8 1.8 0 0 1-1.8-1.8z" fill="#DCD1FB"/>` +
    ln('M8 10v21M16.5 10v21M25 10v21M3 15.5h30M3 21h30M3 26h30', '#8C8F9F', .7) + T(12.2, 9, 3.8, 'fx') +
    `<g class="ic-pulse"><rect x="16.5" y="21" width="8.5" height="5" fill="${MNT}" fill-opacity=".6" stroke="#2F9A6C" stroke-width="1.2"/>${T(20.75, 25, 4.2, 'Σ')}</g>`);
  // ---------- rules and labs ----------
  add('handrules', G('h', 'pink') + G('b', 'ice'),
    sh(11) + `<path d="M9 29c-2-3-2-9 1-12l5-4c1.5-1.2 3.6-.2 3.6 1.7V18h6.5c2 0 2 3 0 3H20" ${F('h')} ${o}/>` + hl('M11 26c-1-2-1-5 .5-7') +
    `<g class="ic-pulse">${ln('M15 13V4', '#2F9A6C', 2)}${ln('M12.6 6.4L15 4l2.4 2.4', '#2F9A6C', 2)}</g>` +
    draw('M25 19.5h7', '#2F54EB', 2) + ln('M29.6 17.1l2.4 2.4-2.4 2.4', '#2F54EB', 2) +
    draw('M20 21l-6 7', '#E4002B', 2, 'd1') + ln('M14 24.7l0 3.3 3.3-.4', '#E4002B', 2) +
    T(15, 3.4, 3.6, 'F', '#2F9A6C') + T(33, 17, 3.6, 'B', '#2F54EB'));
  add('mathrules', G('c', 'ink') + G('a', 'amber'),
    sh(12) + `<rect x="5" y="4" width="26" height="27" rx="3" ${F('c')} ${o}/><rect x="5" y="4" width="26" height="6" rx="3" fill="${AMB}" ${o}/>` +
    T(18, 9, 4, 'RULES') + `<g class="ic-pulse">${T(11.5, 18.5, 7, '×')}${T(24.5, 18.5, 7, '÷')}</g>` + `<g class="ic-pulse d1">${T(11.5, 28, 7, '+')}${T(24.5, 28, 7, '−')}</g>` +
    ln('M18 12v17M7 21h22', '#BDB7B0', .9));
  add('chemrules', G('t', 'ice') + G('p', 'mint'),
    sh(9) + `<path d="M12 4h8v21a4 4 0 0 1-8 0z" fill="#fff" fill-opacity=".55" ${o}/><path d="M12.6 16h6.8v9a3.4 3.4 0 0 1-6.8 0z" ${F('t')}/>` +
    `<g class="ic-fall"><circle cx="16" cy="25" r="1.4" fill="#2F54EB"/><circle cx="14.5" cy="22.6" r="1" fill="#2F54EB"/><circle cx="17.4" cy="21.8" r="1.1" fill="#2F54EB"/></g>` + ln('M10.5 4h11', '#0F1117', 1.6) +
    `<rect x="23" y="8" width="9" height="20" rx="2" ${F('p')} ${o}/>` + T(27.5, 13, 3.4, 'K') + T(27.5, 18.5, 3.4, 'Mg') + T(27.5, 24, 3.4, 'Cu') + draw('M34 26V10', '#D9952F', 1.4) + ln('M32.8 11.4L34 10l1.2 1.4', '#D9952F', 1.4));
  add('biorules', G('a', 'violet') + G('b', 'mint'),
    sh(10) + draw('M10 4c12 6 4 10 16 14S14 28 26 32', '#8A70E0', 2.2) + draw('M26 4C14 10 22 14 10 18s12 10 0 14', '#2F9A6C', 2.2, 'd1') +
    `<g class="ic-pulse">${ln('M13 7.5h10M15.6 11h4.8M13 22h10M15.4 25.2h5.2', '#E3A1B4', 1.6)}</g>`);
  add('chemlab', G('l', 'pink') + G('g', 'ice'),
    sh(12) + `<path d="M14 4h8v9l8 15a2.5 2.5 0 0 1-2.2 3.6H8.2A2.5 2.5 0 0 1 6 28l8-15z" fill="#fff" fill-opacity=".55" ${o}/><path d="M10.4 21h15.2l3.4 6.8a1.6 1.6 0 0 1-1.4 2.4H8.4a1.6 1.6 0 0 1-1.4-2.4z" ${F('l')}/>` +
    ln('M12.6 4h10.8', '#0F1117', 1.6) + hl('M15.5 6v7') +
    `<g class="ic-rise"><circle cx="15" cy="25" r="1.2" fill="#fff"/><circle cx="20" cy="23.5" r=".9" fill="#fff"/><circle cx="18" cy="18" r="1" fill="#fff" fill-opacity=".8"/></g>` +
    `<path d="M24 9l5-5 2.5 2.5-5 5z" fill="${AMB}" ${o} class="ic-glow"/>`);
  add('physlab', G('s', 'amber') + G('w', 'ink'),
    sh(12) + ln('M4 5h16', '#0F1117', 1.8) + `<g class="ic-swing" style="--o:12px 5px">${ln('M12 5v17', '#6B6F80', 1.2)}<circle cx="12" cy="24" r="3.6" ${F('s')} ${o}/></g>` +
    `<circle cx="26" cy="22" r="7" ${F('w')} ${o}/><rect x="24.6" y="12.4" width="2.8" height="2.6" rx=".6" fill="${VIO}" ${o}/>` +
    `<g class="ic-spin" style="--o:26px 22px">${ln('M26 22v-4.6', '#E4002B', 1.4)}</g>` + `<circle cx="26" cy="22" r="1" fill="${DK}"/>`);
  add('biolab', G('a', 'ice') + G('b', 'mint') + G('c', 'amber') + G('d', 'pink'),
    sh(13) + ['a', 'b', 'c', 'd'].map((k, i) => `<path d="M${6 + i * 7} 5h4.6v20a2.3 2.3 0 0 1-4.6 0z" fill="#fff" fill-opacity=".5" ${o}/><path d="M${6.5 + i * 7} 15h3.6v10a1.8 1.8 0 0 1-3.6 0z" ${F(k)} class="ic-pulse d${i}"/>`).join('') +
    `<rect x="3" y="19" width="30" height="3" rx="1" fill="${VIO}" ${o}/>`);
  // ---------- JC (A-Level) ----------
  add('vectors3d', G('p', 'ice'),
    `<path d="M4 24l11-6 17 4-11 7z" ${F('p')} ${o} opacity=".9"/>` + ln('M15 25V5M15 25L4 31M15 25h17', INK, 1.1, 'opacity=".55"') +
    `<g class="ic-pop" style="--dx:1px;--dy:-1.5px">${ln('M15 25L27 9', VIO, 2)}<path d="M28.6 7l-.6 4.4-3.2-2.4z" fill="${VIO}"/></g>` +
    `<g class="ic-pop" style="--dx:-1.5px;--dy:-1px">${ln('M15 25L6 13', PNK, 2)}<path d="M4.8 11.2l4 1.6-2.9 2.3z" fill="${PNK}"/></g><circle cx="15" cy="25" r="1.8" fill="${AMB}" ${o}/>`);

  add('series', G('a', 'violet') + G('b', 'ice'),
    sh(13) + [[5, 6], [10, 11], [15, 15], [20, 18], [25, 20]].map(([x, h], i) => `<rect x="${x}" y="${31 - h}" width="4" height="${h}" rx="1" ${F(i % 2 ? 'b' : 'a')} ${o} class="ic-grow d${i % 3 + 1}"/>`).join('') +
    ln('M3 9h30', AMB, 1.1, 'stroke-dasharray="2 2"') + draw('M7 24C12 14 18 11 31 9.6', PNK, 1.8));

  add('graphtransform', '',
    ln('M4 18h28M18 4v28', INK, 1.1, 'opacity=".55"') + ln('M7 6c2 14 7 18 11 18s9-4 11-18', INK, 1.4, 'stroke-dasharray="2 2" opacity=".7"') +
    `<g class="ic-slide">${draw('M10 3c2 11 6 14 9 14s7-3 9-14', VIO, 2)}</g>` + `<path d="M19 22.5v-3.5M17.4 20.6l1.6-1.8 1.6 1.8" fill="none" stroke="${AMB}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>`);

  add('circular', R('e', 'ice') + G('s', 'amber'),
    `<ellipse cx="18" cy="18" rx="14" ry="14" fill="none" stroke="${INK}" stroke-width="1" stroke-dasharray="2 2.5" opacity=".6"/><circle cx="18" cy="18" r="6" ${F('e')} ${o}/>` + hl('M14.5 15.5a4 4 0 0 1 2.5-2') +
    `<g class="ic-orbit"><rect x="29" y="15.5" width="5" height="5" rx="1" ${F('s')} ${o}/>${ln('M29 18h-4.5', PNK, 1.6)}<path d="M23.4 18l2.4-1.6v3.2z" fill="${PNK}"/>${ln('M31.5 15v-5', VIO, 1.6)}<path d="M31.5 8.8l1.6 2.4h-3.2z" fill="${VIO}"/></g>`);

  add('shm', G('m', 'amber'),
    `<rect x="9" y="3" width="18" height="2.6" rx="1" fill="${INK}" opacity=".7"/>` +
    `<g class="ic-bob">${ln('M18 5.6v1.6l-4 1.4 8 2-8 2 8 2-8 2 4 1.4v1.6', INK, 1.3)}<rect x="12" y="20" width="12" height="9" rx="2.5" ${F('m')} ${o}/>${hl('M14 22.5h4')}</g>` +
    draw('M2 24.5q2-6 4 0t4 0', VIO, 1.4) + draw('M26 24.5q2-6 4 0t4 0', PNK, 1.4));

  add('complex', R('p', 'amber'),
    ln('M3 20h30M14 33V3', INK, 1.1, 'opacity=".55"') + `<circle cx="14" cy="20" r="11" fill="none" stroke="${INK}" stroke-width="1" stroke-dasharray="2 2" opacity=".6"/>` +
    `<g class="ic-pop" style="--dx:1px;--dy:-1px">${ln('M14 20L22 12', VIO, 2)}<path d="M23.8 10.2l-.8 4.2-3.4-3.4z" fill="${VIO}"/></g>` + ln('M14 20L22 28', PNK, 1.6, 'stroke-dasharray="2 2"') +
    `<circle cx="22" cy="12" r="2.6" ${F('p')} ${o} class="ic-pulse"/><circle cx="22" cy="28" r="2" fill="${PNK}" ${o}/>` + T(29, 9, 7, 'z', INK));

  add('normaldist', G('t', 'ice'),
    sh(13) + `<path d="M24 31V17.5c2 3.6 4 8 9 10.5V31z" ${F('t')} class="ic-grow"/>` + ln('M3 31h30', INK, 1.2) +
    draw('M3 30c5 0 7-1.5 9-8s3-16 6-16 4 9.5 6 16 4 8 9 8', AMB, 1.8) + ln('M24 31V17', PNK, 1.4) + ln('M18 6v25', INK, .9, 'stroke-dasharray="1.5 1.5" opacity=".6"'));

  add('ecell', G('a', 'ice') + G('b', 'mint'),
    sh(15) + `<path d="M3 17v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V17" fill="none" stroke="${INK}" stroke-width="1.3"/><rect x="3.6" y="21" width="10.8" height="9.4" rx="1.5" ${F('a')}/>` +
    `<path d="M21 17v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V17" fill="none" stroke="${INK}" stroke-width="1.3"/><rect x="21.6" y="21" width="10.8" height="9.4" rx="1.5" ${F('b')}/>` +
    `<rect x="7.6" y="11" width="2.8" height="16" fill="#9aa0a6" ${o}/><rect x="25.6" y="11" width="2.8" height="16" fill="#C87533" ${o}/>` + ln('M12 25v-6h12v6', VIO, 2.2, 'opacity=".8"') +
    ln('M9 11V5h7M20 5h7v6', INK, 1.2) + `<circle cx="18" cy="5" r="3" fill="${AMB}" ${o} class="ic-pulse"/>` + T(18, 7, 4.5, 'V'));

  add('quantum', '',
    ln('M4 29h17M4 17h17M4 10.5h17M4 7.5h17', INK, 1.4) + `<g class="ic-pop" style="--dx:0px;--dy:1.5px">${ln('M12 10.5v16', PNK, 2)}<path d="M12 29l-2.2-3.6h4.4z" fill="${PNK}"/></g>` +
    draw('M14 20q1.5-3 3 0t3 0 3 0 3 0 3 0 3 0', AMB, 1.6) + `<path d="M33.5 20l-3.4 2v-4z" fill="${AMB}"/>`);
  // ---------- JC chemistry and biology (energetics, equilibrium, vsepr, celldivision, dnaprotein) ----------
  add('energetics', G('r', 'ice') + G('p', 'mint'),
    ln('M5 4v27h27', INK, 1.3) + `<rect x="6.5" y="13" width="8" height="2.6" rx="1" ${F('r')} ${o}/><rect x="22.5" y="24" width="8.5" height="2.6" rx="1" ${F('p')} ${o}/>` +
    draw('M7 14.3h4c4 0 4-9 8-9s4 20 6 20h5', AMB, 1.7) + ln('M27 15.5v7', PNK, 1.6) + ln('M25.3 20.6l1.7 2.2 1.7-2.2', PNK, 1.6) + T(29.6, 11, 6, '&#916;H', INK));

  add('equilibrium', G('a', 'violet') + G('b', 'amber'),
    sh(11) + `<rect x="7" y="14" width="7" height="17" rx="1.5" ${F('a')} ${o} class="ic-grow"/><rect x="22" y="20" width="7" height="11" rx="1.5" ${F('b')} ${o} class="ic-grow d1"/>` +
    ln('M8 6.5h20M25 4l3 2.5', ICE, 1.6) + ln('M28 10.5H8M11 13l-3-2.5', MNT, 1.6));

  add('vsepr', R('c', 'amber') + R('a', 'mint'),
    `<g class="ic-orbit">` + ln('M18 18V5.5M18 18L7 25M18 18l11 7', INK, 1.8) + ln('M18 18l1 5', INK, 1.2, 'opacity=".6"') +
    `<circle cx="18" cy="5.5" r="3.4" ${F('a')} ${o}/><circle cx="7" cy="25" r="3.4" ${F('a')} ${o}/><circle cx="29" cy="25" r="3.4" ${F('a')} ${o}/><circle cx="19" cy="24" r="2.6" ${F('a')} ${o} opacity=".85"/></g>` +
    `<circle cx="18" cy="18" r="4.6" ${F('c')} ${o} class="ic-pulse"/><circle cx="16.6" cy="16.6" r="1.2" fill="#fff" opacity=".7"/>`);

  add('celldivision', G('c', 'amber'),
    `<path d="M18 7.5c-3-3-14-3-14 10.5s11 13.5 14 10.5c3 3 14 3 14-10.5S21 4.5 18 7.5z" ${F('c')} opacity=".55" ${o}/>` + ln('M18 8v20', '#0F1117', .9, 'stroke-dasharray="1.5 1.5"') +
    `<g class="ic-bob">${ln('M9 13v8M12 15v6', PNK, 2.2)}</g><g class="ic-bob d1">${ln('M24 13v8M27 15v6', ICE, 2.2)}</g>` +
    `<circle cx="9" cy="17" r=".9" fill="#fff"/><circle cx="24" cy="17" r=".9" fill="#fff"/>`);

  add('dnaprotein', R('a', 'violet') + R('b', 'mint') + R('c', 'amber'),
    draw('M5 4c6 4 6 10 0 14s-6 10 0 14', ICE, 1.6) + draw('M15 4c-6 4-6 10 0 14s6 10 0 14', PNK, 1.6) +
    ln('M6.5 7h7M8.3 11h3.4M6.5 25h7M8.3 21h3.4', INK, 1, 'opacity=".8"') + ln('M17.5 18h3M19.5 16.4l1.6 1.6-1.6 1.6', AMB, 1.3) +
    `<g class="ic-bob"><circle cx="25" cy="11" r="2.8" ${F('a')} ${o}/><circle cx="29.5" cy="16.5" r="2.8" ${F('b')} ${o}/><circle cx="25.5" cy="22" r="2.8" ${F('c')} ${o}/><circle cx="30" cy="27" r="2.8" ${F('a')} ${o}/></g>`);
  // ---------- New JC and Computing tools ----------
  add('datastruct', G('a', 'violet') + G('b', 'ice') + G('c', 'mint'),
    sh(11) + `<rect x="5" y="24" width="12" height="6" rx="1.5" ${F('a')} ${o}/><rect x="5" y="17" width="12" height="6" rx="1.5" ${F('a')} ${o}/><g class="ic-fall"><rect x="5" y="10" width="12" height="6" rx="1.5" ${F('c')} ${o}/></g>` +
    `<circle cx="27" cy="9" r="4" ${F('b')} ${o}/><circle cx="22" cy="19" r="3.6" ${F('b')} ${o}/><circle cx="31" cy="19" r="3.6" ${F('b')} ${o}/><circle cx="26" cy="28.5" r="3.2" ${F('c')} ${o} class="ic-pulse"/>` +
    ln('M25.2 12.4l-1.8 3.4M28.8 12.4l1.6 3.4M23.6 22.2l1.4 3.3', INK, 1.2) + ln('M3 13.5h2', AMB, 1.6));
  add('recursion', G('a', 'violet') + G('b', 'amber'),
    sh(12) + `<rect x="5" y="24" width="26" height="6" rx="2" ${F('a')} ${o} class="ic-grow"/><rect x="8" y="17" width="20" height="6" rx="2" ${F('a')} ${o} class="ic-grow d1"/><rect x="11" y="10" width="14" height="6" rx="2" ${F('a')} ${o} class="ic-grow d2"/>` +
    `<rect x="14" y="3.5" width="8" height="5.5" rx="2" ${F('b')} ${o} class="ic-pop" style="--dx:0;--dy:-1.5px"/>` +
    draw('M32 6c2.5 4 2 10-1 13', AMB, 1.5) + ln('M29.6 17.4l1.5 1.8 1.9-1.4', AMB, 1.4));
  add('bigo', G('p', 'navy'),
    `<rect x="4" y="4" width="28" height="28" rx="4" ${F('p')} ${o}/>` + ln('M8 8v20h21', INK, 1.2, 'opacity=".6"') +
    ln('M8 26.5h20', MNT, 1.4) + ln('M8 28c5-4 12-5.5 20-6.5', ICE, 1.4) + ln('M8 28l20-11', VIO, 1.4) +
    draw('M8 28c8-1 15-6 19-19', PNK, 2) + `<circle cx="27" cy="9" r="1.8" fill="${AMB}" ${o} class="ic-ping"/>`);
  add('hashing', G('a', 'ice') + G('b', 'mint') + G('c', 'amber'),
    sh(10) + [7, 13, 19, 25].map((y, i) => `<rect x="17" y="${y}" width="14" height="5" rx="1.3" ${F(i === 2 ? 'b' : 'a')} ${o} ${i === 2 ? 'class="ic-pulse"' : ''}/>`).join('') +
    `<g class="ic-slide"><rect x="3" y="9" width="10" height="7" rx="2" ${F('c')} ${o}/>${T(8, 14.3, 5.5, '#')}</g>` +
    draw('M8 17c0 4 3 5.5 8.5 4.5', AMB, 1.5) + ln('M14.4 19.8l2.3 1.7-1.6 2.2', AMB, 1.4));
  add('sql', G('a', 'ice') + G('b', 'violet'),
    sh(10) + `<path d="M8 9v19c0 2.2 4.5 4 10 4s10-1.8 10-4V9" ${F('a')} ${o}/><ellipse cx="18" cy="9" rx="10" ry="4" ${F('b')} ${o}/>` +
    ln('M8 15.5c0 2.2 4.5 4 10 4s10-1.8 10-4M8 21.8c0 2.2 4.5 4 10 4s10-1.8 10-4', DK, 1.1, 'opacity=".5"') +
    `<g class="ic-pop" style="--dx:1px;--dy:-1px"><rect x="19" y="22" width="15" height="9" rx="2.5" fill="${AMB}" ${o}/>${T(26.5, 29, 6.5, 'SQL')}</g>`);
  add('network', G('a', 'mint') + G('b', 'ice'),
    sh(12) + ln('M9 10L18 24M27 10L18 24M9 10h18', INK, 1.6, 'opacity=".7"') +
    `<circle cx="9" cy="10" r="4.5" ${F('b')} ${o}/><circle cx="27" cy="10" r="4.5" ${F('b')} ${o}/><rect x="12" y="20" width="12" height="9" rx="2.5" ${F('a')} ${o}/>` +
    `<g class="ic-pop" style="--dx:1.5px;--dy:-1px"><rect x="14.5" y="6.5" width="7" height="7" rx="1.5" fill="${AMB}" ${o}/></g>`);
  add('crypto', G('a', 'amber') + G('b', 'violet'),
    sh(10) + ln('M12 16v-4a6 6 0 0 1 12 0v4', INK, 2.4) +
    `<rect x="8" y="16" width="20" height="15" rx="3.5" ${F('a')} ${o}/><circle cx="18" cy="22.5" r="2.2" fill="${DK}"/><path d="M17 23.5h2l.6 4h-3.2z" fill="${DK}"/>` +
    `<g class="ic-pop" style="--dx:1px;--dy:-1.5px"><circle cx="29" cy="9" r="3.4" ${F('b')} ${o}/>${ln('M26.6 11.4L21 17M22.6 15.4l1.6 1.6', VIO, 1.8)}</g>`);
  add('volrev', G('a', 'ice') + G('b', 'amber'),
    sh(12) + `<path d="M6 8c7 0 13 4 22 4v16c-9 0-15 4-22 4z" ${F('a')} ${o} opacity=".85"/><ellipse cx="28" cy="20" rx="3" ry="8" ${F('b')} ${o}/>` +
    `<g class="ic-swing" style="--o:6px 20px">${ln('M6 8c0 3 1.2 6 1.2 12S6 29 6 32', INK, 1.1, 'opacity=".7"')}</g>` + ln('M3 20h30', '#0F1117', 1.1, 'stroke-dasharray="2 2"') + draw('M13 9.6v20.8M20 10.8v18.4', AMB, 1.2));
  add('slopefield', G('n', 'navy'),
    `<rect x="4.5" y="4.5" width="27" height="27" rx="4" ${F('n')} ${o}/>` +
    ln('M8 27l3-1M15 27l3-1M22 26l3-2M8 20l3-1M15 19l3-2M22 17l3-3M8 13l3-2M15 11l3-3M22 9l3-3', ICE, 1.1, 'opacity=".6"') +
    draw('M7 28C14 26 21 20 29 7', AMB, 2) + `<circle cx="11" cy="26.6" r="2" fill="${PNK}" ${o}/>`);
  add('binomial', G('a', 'violet') + G('b', 'ice'),
    sh(13) + [[5, 27], [9.5, 20], [14, 12], [18.5, 9], [23, 14], [27.5, 22]].map(([x, y], i) => `<rect x="${x}" y="${y}" width="3.6" height="${31 - y}" rx="1" ${F(i >= 2 && i <= 3 ? 'a' : 'b')} ${o} class="ic-grow d${i % 4}"/>`).join('') +
    draw('M4 28C10 26 13 9 18 8s9 15 15 20', AMB, 1.4));
  add('regression', G('n', 'navy'),
    `<rect x="4.5" y="4.5" width="27" height="27" rx="4" ${F('n')} ${o}/>` + ln('M10 25v-2.6M14.5 18.5v3.4M20 18.4v-3.6M24.5 12.2v2.6', PNK, 1, 'opacity=".8"') +
    draw('M7 27L29 9', AMB, 1.8) + [[10, 22.4], [14.5, 22], [20, 14.8], [24.5, 12.2], [27, 11.5]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.9" fill="${MNT}" ${o}/>`).join(''));
  add('efield', R('p', 'pink') + R('n', 'ice'),
    ln('M12 18C16 10 20 10 24 18M12 18C16 26 20 26 24 18M12 18C15 4 21 4 24 18M12 18C15 32 21 32 24 18', INK, 1.1, 'opacity=".7"') + draw('M12 18h12', AMB, 1.4) +
    `<circle cx="9" cy="18" r="5" ${F('p')} ${o} class="ic-pulse"/>${ln('M7 18h4M9 16v4', DK, 1.3)}<circle cx="27" cy="18" r="5" ${F('n')} ${o}/>${ln('M25 18h4', DK, 1.3)}`);
  add('induction', G('m', 'pink') + G('s', 'ice'),
    [0, 1, 2, 3].map(i => `<ellipse cx="${21 + i * 3.4}" cy="15" rx="2.4" ry="8" fill="none" stroke="${AMB}" stroke-width="1.6"/>`).join('') +
    `<g class="ic-slide"><rect x="3" y="11.5" width="7" height="7" rx="1" ${F('s')} ${o}/><rect x="10" y="11.5" width="7" height="7" rx="1" ${F('m')} ${o}/>${T(13.5, 17.4, 5.5, 'N')}</g>` +
    draw('M4 30h5l2-5 2 9 2-9 2 5h15', VIO, 1.5));
  add('binding', '',
    ln('M5 4v27h27', INK, 1.3, 'opacity=".75"') + draw('M6 29C7 12 10 8 14 7.5S26 9 31 12', PNK, 1.9) +
    `<circle cx="14" cy="7.5" r="2.4" fill="${AMB}" ${o} class="ic-pulse"/>` +
    `<g class="ic-pop" style="--dx:-1px;--dy:-1px">${ln('M28 17l-6-4', VIO, 1.6)}<path d="M20.5 12l3.6.2-1.6 2.6z" fill="${VIO}"/></g>` +
    `<g class="ic-pop" style="--dx:1px;--dy:-1px">${ln('M8 22l2-7', ICE, 1.6)}<path d="M10.6 13l.9 3.4-2.9-.8z" fill="${ICE}"/></g>`);
  add('titration', G('f', 'pink'),
    ln('M4 4v28h28', INK, 1.1, 'opacity=".55"') + `<rect x="7" y="17" width="8" height="15" fill="${VIO}" opacity=".18"/>` +
    draw('M5 26c4-1 7-3 9-4s4-1 5-4l1-8c1-3 4-4 11-5', PNK, 2) + `<circle cx="19.6" cy="16" r="2" fill="${AMB}" ${o} class="ic-pulse"/>`);
  add('organic', G('a', 'ice') + G('b', 'violet') + G('c', 'mint'),
    ln('M11 10l7 8M18 18l7-8M18 18v8', INK, 1.4, 'opacity=".7"') +
    `<rect x="4" y="4" width="11" height="8" rx="3" ${F('a')} ${o}/><rect x="21" y="4" width="11" height="8" rx="3" ${F('b')} ${o} class="ic-pop" style="--dx:1px;--dy:-1px"/>` +
    `<rect x="12.5" y="25" width="11" height="8" rx="3" ${F('c')} ${o}/><circle cx="18" cy="18" r="2.2" fill="${AMB}" ${o} class="ic-pulse"/>`);
  add('transition', G('w', 'ice'),
    ln('M4 26h12M20 12h5M27 12h5M20 26h3.5M25.5 26h3.5M31 26h1.5', INK, 1.8) + ln('M16 26l4-14M16 26l4 0', INK, .9, 'stroke-dasharray="1.5 1.5" opacity=".6"') +
    `<g class="ic-bob">${ln('M21.8 24v-8M20.2 17.6l1.6-1.8 1.6 1.8', AMB, 1.5)}</g>` +
    `<circle cx="9" cy="10" r="6" fill="#2f6fe0" ${o}/><path d="M9 4a6 6 0 0 1 0 12z" fill="#f7901e"/>`);
  add('chisquare', G('o', 'violet') + G('e', 'mint'),
    sh(13) + [[5, 18, 'o'], [10, 16, 'e'], [17, 8, 'o'], [22, 7, 'e']].map(([x, h, k], i) => `<rect x="${x}" y="${31 - h}" width="4.4" height="${h}" rx="1" ${F(k)} ${o} class="ic-grow d${i + 1}"/>`).join('') +
    T(29, 12, 10, 'χ²', AMB));
  add('hardyweinberg', '',
    ln('M4 4v28h28', INK, 1.1, 'opacity=".55"') + ln('M5 18h26', INK, .9, 'stroke-dasharray="2 2" opacity=".5"') +
    draw('M5 18c4-3 6 2 9-2s5-6 8-4 5-5 9-8', VIO, 1.8) + draw('M5 18c4 2 6 6 9 5s5 4 8 6 5 1 9 2', PNK, 1.8, 'd1') +
    `<circle cx="31" cy="4" r="1.8" fill="${MNT}" ${o}/><circle cx="31" cy="29" r="1.8" fill="${AMB}" ${o}/>`);
  // ---------- English, Chinese and study tools ----------
  const page = (k, x = '') => `<path d="M7 4.5h16l6 6V31H7z" ${F('p')} ${o}/><path d="M23 4.5v6h6" fill="#fff" fill-opacity=".5" ${o}/>` + x;
  const tile = (x, y, w, c, t, s = 10, cls = '') => `<g class="${cls}"><rect x="${x}" y="${y}" width="${w}" height="13" rx="3" ${F(c)} ${o}/>${T(x + w / 2, y + 9.8, s, t)}</g>`;
  const Z = (x, y, s, t, c = DK) => `<text x="${x}" y="${y}" font-size="${s}" font-family="KaiTi,STKaiti,'Noto Sans SC','PingFang SC','Microsoft YaHei',sans-serif" font-weight="700" text-anchor="middle" fill="${c}">${t}</text>`;
  const grid = (c, t) => `<rect x="5" y="5" width="26" height="26" rx="3" ${F('p')} ${o}/><path d="M18 5v26M5 18h26" stroke="#C9708A" stroke-width=".8" stroke-dasharray="2 2"/>` + Z(18, 26, 21, t, c);
  add('grammar', G('p', 'ice') + G('b', 'mint'), sh() + page(0, ln('M11 14h9M11 19h13', '#0F1117', 1.4)) + `<circle cx="23" cy="25" r="6" ${F('b')} ${o}/>` + draw('M20 25l2.2 2.3 4-4.6', DK, 2));
  add('vocab', G('a', 'violet') + G('b', 'amber'), sh(13) + tile(3, 18, 13, 'a', 'w', 11) + `<rect x="18" y="18" width="13" height="13" rx="3" fill="none" stroke="${INK}" stroke-width="1.6" stroke-dasharray="3 2"/>` + tile(18, 4, 13, 'b', 'o', 11, 'ic-float'));
  add('synthesis', G('a', 'ice') + G('b', 'pink') + G('c', 'violet'), sh(12) + `<rect x="3" y="4" width="13" height="8" rx="3" ${F('a')} ${o}/><rect x="20" y="4" width="13" height="8" rx="3" ${F('b')} ${o}/>` + draw('M9.5 13v4q0 3 8.500 3t8.500-3v-4', AMB, 1.8) + `<rect x="5" y="22" width="26" height="9" rx="3" ${F('c')} ${o}/>` + ln('M9 26.500h18', DK));
  add('wordorder', G('a', 'ice') + G('b', 'amber') + G('c', 'pink'), sh(13) + tile(3, 5, 9, 'a', '2', 9) + tile(13.500, 5, 9, 'b', '3', 9) + tile(24, 5, 9, 'c', '1', 9) + draw('M28 21q-9 9-20 3M8 24l4.500-1.500M8 24l2 4', MNT, 1.8));
  add('editing', G('p', 'ice') + G('b', 'amber'), sh() + page(0, ln('M11 13h8M11 18h13M11 23h6', '#0F1117', 1.4)) + draw('M11 25.500q1.500-2 3 0t3 0', '#e4002b', 1.6) + `<path d="M20 27l9-9 3 3-9 9-4 1z" ${F('b')} ${o}/>`);
  add('spelling', G('a', 'mint') + G('b', 'violet'), sh(12) + `<path d="M4 14h5l7-6v19l-7-6H4z" ${F('a')} ${o}/>` + draw('M20 13q3 4.500 0 9M24 10q5 7.500 0 15', ICE, 2, 'ic-pulse') + `<circle cx="28" cy="28" r="5" ${F('b')} ${o}/>` + T(28, 31, 8, 'a'));
  add('summary', G('p', 'ice') + G('b', 'amber'), sh() + `<path d="M4 4h14v17H4z" ${F('p')} ${o}/>` + ln('M7 8h8M7 11h8M7 14h8M7 17h5', '#0F1117', 1.200) + draw('M20 13h5v6M22.500 17l2.500 3 2.500-3', MNT, 1.8) + `<rect x="17" y="22" width="15" height="9" rx="2" ${F('b')} ${o}/>` + ln('M20 26.500h9', DK));
  add('oral', G('a', 'pink') + G('b', 'ice'), sh(9) + `<rect x="13" y="3.500" width="10" height="17" rx="5" ${F('a')} ${o}/>` + ln('M9 15q0 9 9 9t9-9M18 24v6M13 30.500h10', INK, 2) + draw('M4 10q-2 4 0 8M32 10q2 4 0 8', ICE, 1.8, 'ic-pulse'));
  add('pinyin', G('p', 'ice'), sh() + `<rect x="4" y="5" width="28" height="26" rx="5" ${F('p')} ${o}/>` + draw('M8 11h5M16 13l4-4', '#e4002b', 1.8) + ln('M23 9l2.500 3.500L28 9', '#2f54eb', 1.8) + T(18, 27, 17, 'a'));
  add('duanju', G('a', 'ice') + G('b', 'pink') + G('c', 'mint'), sh(13) + [['a', 2.500, '我'], ['b', 13, '喜'], ['c', 23.500, '欢']].map(([c, x, t]) => `<rect x="${x}" y="12" width="10" height="13" rx="2.500" ${F(c)} ${o}/>` + Z(x + 5, 22, 8.500, t)).join('') + draw('M5 8h25M27 5l3.500 3-3.500 3', AMB, 1.8));
  add('planner', G('p', 'ice') + G('b', 'violet'), sh() + `<rect x="5" y="7" width="26" height="24" rx="3" ${F('p')} ${o}/><path d="M5 13V10q0-3 3-3h20q3 0 3 3v3z" ${F('b')} ${o}/>` + ln('M11 4.500v5M25 4.500v5', INK, 2) + draw('M9.500 18l1.500 1.700 2.800-3M9.500 25l1.500 1.700 2.800-3', '#0a8754', 1.8) + ln('M18 18.500h9M18 25.500h6', '#0F1117', 1.4));

  // ---------- 38 tools that only showed a letter ----------
  const lens = (x, y, c = '') => `<g class="ic-slide ${c}"><path d="M${x + 3.6} ${y + 3.6}l4.6 4.6" stroke="#0F1117" stroke-width="3.6" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="5" fill="#fff" fill-opacity=".75" stroke="#0F1117" stroke-width="1.8"/>${hl(`M${x - 2.6} ${y - .6}q.6-2 2.4-2.4`)}</g>`;
  const axes = ln('M5 4v27h27', INK, 1.6);

  add('adaptations', G('s', 'amber') + G('c', 'mint') + R('u', 'amber'),
    `<circle cx="28" cy="8.5" r="4.5" ${F('u')} ${o} class="ic-pulse"/><path d="M2.5 31q15.500-6 31 0v2h-31z" ${F('s')} ${o}/>` +
    `<g class="ic-tilt" style="--o:16px 30px">${ln('M16 23h-5q-2.500 0-2.500-2.500V16M16 20h5q2.500 0 2.500-2.500V13', '#0F1117', 5.4) + ln('M16 23h-5q-2.500 0-2.500-2.500V16M16 20h5q2.500 0 2.500-2.500V13', '#6FCBA3', 3)}<path d="M12.500 30V9.500a3.500 3.500 0 0 1 7 0V30z" ${F('c')} ${o}/>${ln('M14.500 12l1.500 1 1.500-1M14.500 17l1.500 1 1.500-1M14.500 25l1.500 1 1.500-1', '#0F1117', 1)}</g>`);

  add('airquality', G('b', 'violet') + G('c', 'pink') + G('s', 'ice'),
    sh(14) + `<circle cx="10" cy="9" r="3" ${F('s')} ${o} class="ic-rise"/><circle cx="18" cy="11" r="2.500" ${F('s')} ${o} class="ic-rise d2"/><circle cx="14" cy="6.500" r="2.200" ${F('s')} ${o} class="ic-rise d3"/>` +
    `<path d="M8 32l1-19h4.500l1 19z" ${F('c')} ${o}/><path d="M16 32l.8-16H21l1 16z" ${F('c')} ${o}/><path d="M4 32V22l7 4v-4l7 4v-4l7 4v-4l7 4v6z" ${F('b')} ${o}/><g fill="#FFE39A" stroke="#0F1117" stroke-width=".8"><rect x="8" y="28" width="3.500" height="2.600"/><rect x="16" y="28" width="3.500" height="2.600"/><rect x="24" y="28" width="3.500" height="2.600"/></g>`);

  add('arcsectors', G('c', 'ice') + G('s', 'violet'),
    `<circle cx="17" cy="19" r="13" ${F('c')} ${o}/><g class="ic-pop" style="--dx:2px;--dy:-1.500px"><path d="M17 19V6a13 13 0 0 1 11.260 19.500z" ${F('s')} ${o}/>${draw('M17 12a7 7 0 0 1 6.060 10.500', AMB, 2)}</g><circle cx="17" cy="19" r="1.600" fill="${PNK}" ${o}/>`);

  add('average', G('a', 'amber') + G('b', 'ice') + G('c', 'violet'),
    sh(13) + `<rect x="5" y="22" width="7" height="10" rx="1.500" ${F('a')} ${o} class="ic-grow"/><rect x="14.500" y="15" width="7" height="17" rx="1.500" ${F('b')} ${o} class="ic-grow d1"/><rect x="24" y="8" width="7" height="24" rx="1.500" ${F('c')} ${o} class="ic-grow d2"/>` + draw('M3 16.500h30', '#D2335C', 2.2, 'd3'));

  add('binexp', R('a', 'amber') + R('b', 'ice') + R('c', 'violet'),
    [[18, 7, 'a', '1', ''], [12.5, 17.5, 'b', '1', 'd1'], [23.5, 17.5, 'b', '1', 'd1'], [7, 28, 'c', '1', 'd2'], [18, 28, 'c', '2', 'd2'], [29, 28, 'c', '1', 'd2']].map(([x, y, c, t, d]) => `<g class="ic-pulse ${d}"><circle cx="${x}" cy="${y}" r="5" ${F(c)} ${o}/>${T(x, y + 2.8, 8, t)}</g>`).join(''));

  add('circles', G('c', 'ice') + G('t', 'violet'),
    `<circle cx="18" cy="18" r="14" ${F('c')} ${o}/><path d="M18 4L6.500 26h23z" ${F('t')} opacity=".55"/>` + draw('M18 4L6.500 26h23z', '#0F1117', 1.6) + draw('M15.600 8.600q2.400 1.600 4.800 0', '#D2335C', 1.8, 'd2') +
    `<g fill="${AMB}" stroke="#0F1117" stroke-width="1.200"><circle cx="18" cy="4" r="2.200" class="ic-pulse"/><circle cx="6.500" cy="26" r="2.200" class="ic-pulse d1"/><circle cx="29.500" cy="26" r="2.200" class="ic-pulse d2"/></g>`);

  add('climategraph', G('b', 'ice'),
    axes + [[7.5, 10], [13.5, 15], [19.5, 18], [25.5, 8]].map(([x, h], i) => `<rect x="${x}" y="${30.2 - h}" width="4.600" height="${h}" rx="1" ${F('b')} ${o} class="ic-grow d${i}"/>`).join('') + draw('M8 13q5-7 11-6t12 5', '#D2335C', 2.2, 'd2') + `<circle cx="19" cy="7" r="1.800" fill="#D2335C" class="ic-pulse"/>`);

  add('cloze', G('p', 'ice') + G('w', 'amber'),
    sh() + page(0, ln('M10.500 13h10M10.500 18h4M24 18h2M10.500 28h14', '#0F1117', 1.5) + `<rect x="10.500" y="21" width="12" height="4.500" rx="1" fill="#fff" stroke="#0F1117" stroke-width="1" stroke-dasharray="1.800 1.400"/>`) + `<g class="ic-bob"><rect x="14.500" y="14" width="19" height="9" rx="2.500" ${F('w')} ${o}/>${T(24, 20.4, 6, 'word')}</g>`);

  add('comprehension', G('p', 'violet') + G('h', 'amber'),
    sh() + page(0, `<rect x="10" y="15.800" width="13" height="4.200" rx="1" ${F('h')} class="ic-growx"/>` + ln('M10.500 13h9M10.500 18h12M10.500 23h7M10.500 27.500h9', '#0F1117', 1.3)) + lens(24, 22));

  add('validation', G('p', 'ice') + G('g', 'mint') + G('r', 'pink'),
    sh(12) + `<rect x="4" y="5" width="28" height="26" rx="3" ${F('p')} ${o}/><rect x="7" y="9" width="15" height="7" rx="1.500" fill="#fff" ${o}/><rect x="7" y="20" width="15" height="7" rx="1.500" fill="#fff" ${o}/>` + T(13.5, 14.8, 6.5, '15') + T(14.5, 25.8, 6.5, 'abc') +
    `<circle cx="27" cy="12.500" r="3.600" ${F('g')} ${o}/><g class="ic-shake"><circle cx="27" cy="23.500" r="3.600" ${F('r')} ${o}/>${ln('M25.700 22.200l2.600 2.600M28.300 22.200l-2.600 2.600', '#0F1117', 1.4)}</g>` + draw('M25.200 12.600l1.300 1.300 2.400-2.800', '#0F1117', 1.5));

  add('tectonics', G('m', 'violet') + G('l', 'pink') + G('g', 'mint'),
    `<circle cx="14" cy="8" r="2" ${F('l')} ${o} class="ic-rise"/><circle cx="18.500" cy="6" r="2.400" ${F('l')} ${o} class="ic-rise d2"/><circle cx="22" cy="8.500" r="1.700" ${F('l')} ${o} class="ic-rise d3"/>` +
    `<path d="M4 30L14 11.500h8L32 30z" ${F('m')} ${o}/><path d="M14 11.500h8l2.600 5-2.800 1-1.600 5-2.400-4.500-2.600 2-1.500-4.500z" ${F('l')} ${o}/><g class="ic-jitter"><path d="M2.500 29h31v4h-31z" ${F('g')} ${o}/>${ln('M17 29l1.800 1.400-1.600 1 1.400 1.600', '#0F1117', 1.2)}</g>`);

  add('emailreport', G('e', 'ice') + G('p', 'ink') + G('f', 'violet'),
    sh(14) + `<g class="ic-bob"><rect x="8" y="5" width="20" height="18" rx="2" ${F('p')} ${o}/>${ln('M11.500 9.500h9M11.500 13h13', '#5B3FC4', 1.5)}</g><path d="M3.500 14.500L18 24l14.500-9.500V30q0 1.500-1.500 1.500H5q-1.500 0-1.500-1.500z" ${F('e')} ${o}/>` + ln('M4.200 30.800L14.500 22M31.800 30.800L21.500 22', '#0F1117', 1.2));

  add('fairtest', G('p', 'amber') + G('l', 'mint'),
    sh(14) + `<g class="ic-grow">${ln('M10 23v-7', '#1F7A52', 2)}<path d="M10 18q-5 0-5-4.500 5 0 5 4.500zM10 16q0-4 4.500-4 0 4-4.500 4z" ${F('l')} ${o}/></g><g class="ic-grow d2">${ln('M26 23V9', '#1F7A52', 2)}<path d="M26 18q-6 0-6-5 6 0 6 5zM26 14q0-5 6-5 0 5-6 5zM26 9q-4 0-4-5 4 1 4 5z" ${F('l')} ${o}/></g>` +
    `<path d="M4.500 22.500h11L14 32H6z" ${F('p')} ${o}/><path d="M20.500 22.500h11L30 32h-8z" ${F('p')} ${o}/>` + ln('M16.800 26h2.400M16.800 28.500h2.400', INK, 1.4));

  add('forces6', G('w', 'violet') + G('b', 'ice'),
    `<g class="ic-bob">${ln('M14 4.600v1.400l-4.500 1.800 9 3-9 3 9 3-4.500 1.800V22', '#2458C5', 2)}<path d="M8.500 21.500h11l2 10h-15z" ${F('w')} ${o}/>${T(14, 29.4, 6.5, '5 N')}</g><rect x="4" y="2.500" width="20" height="3.600" rx="1.200" ${F('b')} ${o}/><g class="ic-fall">${ln('M29 12v12M25.800 21l3.200 3.500 3.200-3.500', '#D2335C', 2.4)}</g>`);

  add('reproduction', G('e', 'pink') + G('b', 'mint'),
    `<circle cx="14" cy="18" r="7.500" ${F('e')} ${o} class="ic-bob"/><g class="ic-fall">${ln('M24 6q-3 4-1 8', '#2458C5', 2)}</g>${draw('M6 30q3-6 8-6', AMB, 1.6)}<rect x="4" y="2.500" width="20" height="3.600" rx="1.200" ${F('b')} ${o}/>`);
  add('greenhouse', R('e', 'ice') + R('s', 'amber') + G('l', 'mint'),
    `<circle cx="7" cy="7" r="4.200" ${F('s')} ${o} class="ic-pulse"/><g class="ic-orbit" style="--o:20px 21px"><circle cx="20" cy="21" r="13" fill="none" stroke="#D2335C" stroke-width="2" stroke-dasharray="5 3.200" stroke-linecap="round"/></g><circle cx="20" cy="21" r="8.500" ${F('e')} ${o}/><path d="M14 16.500q4-3 6-.5t-2 4-5 1.500zM21 24q4-3 6.500-1-1.500 5-5 5.500z" ${F('l')} ${o}/>` + draw('M10 10l5 5', AMB, 2));

  add('hintladder', G('l', 'amber') + R('b', 'amber'),
    sh(9) + `<circle cx="18" cy="8" r="8" fill="${AMB}" opacity=".35" class="ic-glow"/>` + ln('M11 32V17M25 32V17', '#0F1117', 4) + ln('M11 32V17M25 32V17', '#D9952F', 2) + [20, 24.5, 29].map((y, i) => `<rect x="10" y="${y}" width="16" height="2.600" rx="1" ${F('l')} ${o} class="ic-blink d${3 - i}"/>`).join('') +
    `<path d="M13 8a5 5 0 1 1 8 4v2.500h-6V12a5 5 0 0 1-2-4z" ${F('b')} ${o}/>` + ln('M15.800 16.200h4.400', '#0F1117', 1.6));

  add('infection', R('v', 'pink') + G('s', 'mint'),
    `<g class="ic-spin"><g stroke="#0F1117" stroke-width="1.400" stroke-linecap="round">${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<g transform="rotate(${a} 14 14)"><path d="M14 8V3.500"/><circle cx="14" cy="3" r="1.700" fill="${PNK}"/></g>`).join('')}</g><circle cx="14" cy="14" r="7.500" ${F('v')} ${o}/><circle cx="11.500" cy="12.500" r="1.500" fill="#8E2F4D"/><circle cx="16" cy="16.500" r="1.800" fill="#8E2F4D"/><circle cx="16.500" cy="11" r="1" fill="#8E2F4D"/></g>` +
    `<g class="ic-pulse d1"><path d="M25 15.500l7.500 2.500v5q0 7-7.500 10-7.500-3-7.500-10v-5z" ${F('s')} ${o}/>${ln('M21.500 24l2.500 2.600 4.800-5.200', '#0F1117', 2)}</g>`);

  add('insidepc', G('c', 'mint') + G('k', 'violet'),
    [10, 15.3, 20.7, 26].map((p, i) => `<g class="ic-blink d${i}" stroke="${AMB}" stroke-width="2.200" stroke-linecap="round"><path d="M${p} 3v5M${p} 28v5M3 ${p}h5M28 ${p}h5"/></g>`).join('') + `<rect x="6.500" y="6.500" width="23" height="23" rx="3" ${F('c')} ${o}/><g class="ic-pulse"><rect x="11.500" y="11.500" width="13" height="13" rx="2" ${F('k')} ${o}/>${T(18, 20.2, 6, 'CPU')}</g>`);

  add('linearlaw', R('p', 'amber'),
    axes + draw('M7 28L30 7', '#5B3FC4', 2.2) + [[10, 25.2], [15.5, 20.3], [21, 15.2], [26.5, 10.2]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="2.600" ${F('p')} ${o} class="ic-pulse d${i}"/>`).join(''));

  add('logs', '',
    axes + ln('M6 30L31 5', '#8C93A6', 1.2, 'stroke-dasharray="2 2.400"') + draw('M5 24q11-2 13-19', '#D2335C', 2.4) + draw('M12 31q2-11 20-13', '#2458C5', 2.4, 'd2') + T(26, 30, 7, 'ln', INK) + T(11.5, 11, 7, 'eˣ', INK));

  add('mapskills', G('a', 'mint') + G('b', 'ice') + G('p', 'pink'),
    sh(14) + `<path d="M3.500 12l9.500-3v20l-9.500 3zM23 9l9.500 3v20L23 29z" ${F('a')} ${o}/><path d="M13 9l10 0v20H13z" ${F('b')} ${o}/>` + ln('M6 26q4-6 9-4t8-3 7 3', '#2458C5', 1.4) + ln('M6.500 18q3-2 5 0', '#1F7A52', 1.2) +
    `<g class="ic-bob"><path d="M18 22q-6.500-7.500-6.500-12a6.500 6.500 0 0 1 13 0q0 4.500-6.500 12z" ${F('p')} ${o}/><circle cx="18" cy="10" r="2.400" fill="#fff" ${o}/></g>`);

  add('matrices', G('a', 'ice') + G('b', 'violet'),
    ln('M9 4H5v28h4M27 4h4v28h-4', INK, 2.2) + [[8.5, 7, 'a', '1'], [19, 7, 'b', '0'], [8.5, 19.5, 'b', '0'], [19, 19.5, 'a', '1']].map(([x, y, c, t], i) => `<g class="ic-pulse d${i}"><rect x="${x}" y="${y}" width="8.500" height="9.500" rx="1.800" ${F(c)} ${o}/>${T(x + 4.25, y + 7.6, 8, t)}</g>`).join(''));

  add('bodycontrol', R('c', 'violet') + R('n', 'pink'),
    ln('M9 18L4 9M9 18L3 25M9 18l2 11M9 18l2-12M26 18l6-7M26 18l7 1M26 18l5 8', '#0F1117', 3.6) + ln('M9 18L4 9M9 18L3 25M9 18l2 11M9 18l2-12M26 18l6-7M26 18l7 1M26 18l5 8', '#A78CF0', 1.8) + ln('M10 18h17', '#0F1117', 6) + ln('M15 18h2.500M20 18h2.500M25 18h1', AMB, 3.6) +
    `<circle cx="10" cy="18" r="6" ${F('c')} ${o}/><circle cx="10" cy="18" r="2.300" ${F('n')} ${o}/><circle cx="2" cy="18" r="2.200" fill="#FFE14D" ${o} class="ic-sweep"/>`);

  add('netsafety', G('s', 'ice') + G('l', 'amber') + R('n', 'violet'),
    ln('M18 18L6 8M18 18L30 8M18 18L6 29M18 18l12 11', INK, 1.6) + [[6, 8], [30, 8], [6, 29], [30, 29]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="3.600" ${F('n')} ${o} class="ic-pulse d${i}"/>`).join('') +
    `<path d="M18 7l8.500 3v7q0 8-8.500 12-8.500-4-8.500-12v-7z" ${F('s')} ${o}/><g class="ic-bob">${ln('M15.500 17v-2.500a2.500 2.500 0 0 1 5 0V17', '#0F1117', 1.8)}</g><rect x="13.500" y="16.500" width="9" height="7" rx="1.500" ${F('l')} ${o}/><circle cx="18" cy="20" r="1.200" fill="#0F1117"/>`);

  add('phonics', G('b', 'mint'),
    `<path d="M5 6h16q3 0 3 3v12q0 3-3 3h-8l-5.500 6v-6H5q-3 0-3-3V9q0-3 3-3z" ${F('b')} ${o}/>` + T(13, 19, 12, 'sh') + draw('M27 11.500q2.500 3.500 0 7', '#5B3FC4', 2, 'd1') + draw('M30.500 8.500q4.500 6.500 0 13', '#5B3FC4', 2, 'd3') + `<circle cx="27" cy="27" r="3" fill="${AMB}" ${o} class="ic-bob"/>`);

  add('plates', G('a', 'mint') + G('b', 'amber') + G('m', 'pink'),
    `<path d="M3 26h30v6.500H3z" ${F('m')} ${o}/><path d="M16 29l2-14 2 14z" ${F('m')} ${o} class="ic-flicker"/><g class="ic-pop" style="--dx:-2px;--dy:0px"><path d="M3 15h12l-1.500 5 1.500 6H3z" ${F('a')} ${o}/>${ln('M5.500 21h5', '#0F1117', 1.2)}</g><g class="ic-pop" style="--dx:2px;--dy:0px"><path d="M33 15H21l1.500 5-1.500 6h12z" ${F('b')} ${o}/>${ln('M25.500 21h5', '#0F1117', 1.2)}</g>` +
    ln('M12 8H5M7.500 5.500L5 8l2.500 2.500M24 8h7M28.500 5.500L31 8l-2.500 2.500', '#D2335C', 2));

  add('polymers', R('a', 'violet') + R('b', 'ice'),
    ln('M2 22L8 13l7 9 7-9 7 9 5-6', INK, 2.2) + [[8, 13, 'a', ''], [15, 22, 'b', 'd1'], [22, 13, 'a', 'd2'], [29, 22, 'b', 'd3']].map(([x, y, c, d]) => `<circle cx="${x}" cy="${y}" r="4.800" ${F(c)} ${o} class="ic-bob ${d}"/>`).join('') + ln('M4 30h28M6.500 27.800L4 30l2.500 2.200M29.500 27.800L32 30l-2.500 2.200', AMB, 1.6));

  add('polydiv', G('p', 'ice'),
    sh(13) + `<rect x="2.500" y="4" width="31" height="27" rx="3" ${F('p')} ${o}/>` + T(9.2, 20.8, 6, 'x+1') + draw('M14.500 24q2-5 0-10h16.500', '#0F1117', 1.8) + T(24, 21, 6.6, 'x²−1') + `<g class="ic-bob">${T(24, 11.6, 6.6, 'x−1', '#B0234F')}</g>` + ln('M16 26.500h14', '#8C93A6', 1.2));

  add('adverts', G('m', 'pink') + G('h', 'violet'),
    `<g class="ic-tilt" style="--o:9px 19px"><path d="M10 22l2 9h4l-1.500-8z" ${F('h')} ${o}/><path d="M9 13.500L24 6v24L9 23.500z" ${F('m')} ${o}/><rect x="3.500" y="13" width="7" height="11" rx="2.500" ${F('h')} ${o}/><ellipse cx="24" cy="18" rx="2.600" ry="12" fill="#fff" fill-opacity=".7" ${o}/></g>` + draw('M29 11l3.500-2.500', AMB, 2.4) + draw('M30 18h4', AMB, 2.4, 'd1') + draw('M29 25l3.500 2.500', AMB, 2.4, 'd2'));

  add('rformula', G('c', 'ice'),
    `<circle cx="11" cy="18" r="8.500" ${F('c')} ${o}/><g class="ic-orbit" style="--o:11px 18px">${ln('M11 18V9.500', '#D2335C', 2)}<circle cx="11" cy="9.500" r="2" fill="#D2335C" ${o}/></g><circle cx="11" cy="18" r="1.400" fill="#0F1117"/>` + ln('M20 18h14', INK, 1, 'opacity=".6"') + draw('M20 18q3.500-15 7 0t7 0', '#5B3FC4', 2.4) + T(26, 32.5, 6, 'R sin', INK));

  add('spotmistake', G('p', 'amber') + G('x', 'pink'),
    sh() + page(0, ln('M10.500 13.500h8M10.500 24.500h11M10.500 28h7', '#0F1117', 1.4) + `<rect x="9.500" y="16.500" width="14" height="5" rx="1.500" ${F('x')}/>` + ln('M11 19h9', '#0F1117', 1.4)) + draw('M24.500 13l7 7', '#C4103F', 2.8) + draw('M31.500 13l-7 7', '#C4103F', 2.8, 'd2'));

  add('electrostatics', R('a', 'pink') + R('b', 'violet'),
    [[11, 'a', '-1.8px', 'M11 22q3 5 7 11'], [25, 'b', '1.8px', 'M25 22q-3 5-7 11']].map(([x, c, dx, s]) => `<g class="ic-pop" style="--dx:${dx};--dy:0px">${ln(s, INK, 1.2)}<path d="M${x - 1.8} 23.500l1.800-2.500 1.800 2.500z" ${F(c)} ${o}/><ellipse cx="${x}" cy="13" rx="7" ry="8.800" ${F(c)} ${o}/>${ln(`M${x - 4} 10h3M${x + 1} 14h3M${x - 2.5} 17.500h3`, '#0F1117', 1.7) + hl(`M${x - 4.6} 8q1-2 2.800-2.700`)}</g>`).join(''));

  add('stepbystep', G('a', 'ice') + G('b', 'violet') + G('c', 'pink'),
    sh(14) + [[3, 23, 'a', '1', ''], [13, 17, 'b', '2', 'd1'], [23, 11, 'c', '3', 'd2']].map(([x, y, c, t, d]) => `<rect x="${x}" y="${y}" width="10" height="${32 - y}" rx="1.500" ${F(c)} ${o} class="ic-grow ${d}"/>${T(x + 5, 30, 7.5, t)}`).join('') + `<g class="ic-bob">${ln('M28 10V2', INK, 1.6)}<path d="M28 2l6 2.200-6 2.200z" fill="${AMB}" ${o}/></g>`);

  add('surds', G('p', 'violet'),
    `<rect x="3" y="4" width="30" height="28" rx="5" ${F('p')} ${o}/>` + draw('M7 19l3-1.500 4 9 4.500-18H29', '#0F1117', 2.4) + `<g class="ic-pulse">${T(23.5, 26, 15, '2')}</g>`);

  add('tourismcycle', G('i', 'amber') + G('l', 'mint') + G('w', 'ice'),
    `<path d="M6 28q11-9 24 0z" ${F('i')} ${o}/><g class="ic-tilt" style="--o:17px 26px">${ln('M17 25q-.5-8 2.500-13', '#0F1117', 4) + ln('M17 25q-.5-8 2.500-13', '#B87A2A', 2)}<path d="M19.500 12q-6-7-12 0 6-2 12 0zM19.500 12q6-7 12 0-6-2-12 0zM19.500 12q-8-1-9 7.500 4-5 9-7.500zM19.500 12q8-1 9 7.500-4-5-9-7.500zM19.500 12q-3-6 1.500-9 1 4-1.500 9z" ${F('l')} stroke="#0F1117" stroke-width=".7"/></g>` +
    `<g class="ic-slide"><path d="M2 28q4-2.500 8 0t8 0 8 0 8 0v5H2z" ${F('w')} ${o}/></g>` + `<circle cx="6" cy="7" r="3" fill="${AMB}" ${o} class="ic-pulse"/>`);

  add('venn', '',
    `<g class="ic-pop" style="--dx:-1.800px;--dy:0px"><circle cx="13" cy="18" r="10" fill="#6FB6D8" fill-opacity=".75" ${o}/></g><g class="ic-pop" style="--dx:1.800px;--dy:0px"><circle cx="23" cy="18" r="10" fill="#C9708A" fill-opacity=".65" ${o}/></g>` + T(8, 21, 8, 'A') + T(28, 21, 8, 'B') + `<circle cx="18" cy="18" r="2" fill="#FFE14D" ${o} class="ic-pulse"/>`);

  add('windrain', G('c', 'ice') + G('r', 'violet'),
    [[10, ''], [17, 'd2'], [24, 'd1']].map(([x, d]) => `<path d="M${x} 23q3 4 0 6-3-2 0-6z" ${F('r')} ${o} class="ic-fall ${d}"/>`).join('') + `<g class="ic-slide"><path d="M9 21a5.500 5.500 0 0 1-.5-11 8 8 0 0 1 15-1.500A6.300 6.300 0 0 1 25 21z" ${F('c')} ${o}/>${hl('M10.500 9.500q2-4 6-4')}</g>` + draw('M24 25.500h7q2.500 0 2.500-2t-2-2', '#1F6F97', 1.8) + draw('M27 29h5', '#1F6F97', 1.8, 'd2'));

  add('zhcomp', G('p', 'pink') + G('h', 'amber'),
    sh() + page(0, `<rect x="10" y="20.500" width="14" height="4.200" rx="1" ${F('h')} class="ic-growx"/>` + ln('M10.500 22.600h12M10.500 27.500h8', '#0F1117', 1.3)) + Z(15, 17.5, 11, '读') + lens(25, 22));

  // ---------- 10 older icons that never moved: the same drawings, with motion added. These replace the old lines. ----------
  add('hanzi', G('p', 'ice') + G('b', 'amber'), sh() + grid('#14161f', '永') + `<path d="M24 30l7-9 3 2-7 9-3.500 1z" ${F('b')} ${o} class="ic-bob"/>`);
  add('compo', G('p', 'amber') + G('b', 'violet'), sh() + page(0, `<rect x="10" y="12" width="12" height="4" rx="1" ${F('b')} class="ic-growx"/><rect x="10" y="18" width="15" height="4" rx="1" ${F('b')} opacity=".75" class="ic-growx d1"/><rect x="10" y="24" width="9" height="4" rx="1" ${F('b')} opacity=".5" class="ic-growx d2"/>`));
  add('radicals', G('p', 'mint') + G('b', 'violet'), sh(13) + `<g class="ic-pop" style="--dx:1.200px;--dy:0px"><rect x="3" y="6" width="13" height="24" rx="3" ${F('p')} ${o}/>${Z(13, 23.5, 15, '氵')}</g><g class="ic-pop" style="--dx:-1.200px;--dy:0px"><rect x="19" y="6" width="14" height="24" rx="3" ${F('b')} ${o}/>${Z(26, 22.5, 11, '可')}</g>` + ln('M17.500 15v6M14.700 18h5.600', AMB, 1.8));
  add('liangci', G('a', 'amber') + G('b', 'pink') + G('c', 'ice'), sh(13) + `<path d="M5 27h22v4H5z" ${F('a')} ${o}/><path d="M7 22h22v4.500H7z" ${F('b')} ${o} class="ic-slide"/><path d="M5 17h22v4.500H5z" ${F('c')} ${o} class="ic-bob d1"/><g class="ic-bob d1">${Z(17, 14.5, 12, '三本', INK)}</g>`);
  add('cihui', G('p', 'violet') + G('b', 'amber'), sh() + `<path d="M6 6q6-2 12 1 6-3 12-1v22q-6-2-12 1-6-3-12-1z" ${F('p')} ${o}/>` + ln('M18 7v22', '#0F1117', 1.2) + `<g class="ic-bob">${Z(12, 21, 10, '词')}</g><g class="ic-bob d2">${Z(24, 21, 10, '语')}</g>`);
  add('tingxie', G('a', 'amber') + G('p', 'ice'), sh(12) + `<path d="M6 22v-5a12 12 0 0 1 24 0v5" fill="none" stroke="${INK}" stroke-width="2.4"/><rect x="3" y="18" width="7" height="11" rx="3" ${F('a')} ${o} class="ic-pulse"/><rect x="26" y="18" width="7" height="11" rx="3" ${F('a')} ${o} class="ic-pulse"/><g class="ic-bob"><rect x="12" y="16" width="12" height="13" rx="2" ${F('p')} ${o}/>${Z(18, 26, 10, '听')}</g>`);
  add('zuowen', G('p', 'pink') + G('b', 'amber'), sh() + page(0, draw('M11 22h13', '#0F1117', 1.4) + draw('M11 26h9', '#0F1117', 1.4, 'd2')) + Z(15.5, 17.5, 11, '文') + `<path d="M22 29l8-10 3 2.500-8 10-3.500.800z" ${F('b')} ${o} class="ic-bob"/>`);
  add('kouyu', G('a', 'mint') + G('b', 'violet'), sh(12) + `<g class="ic-bob"><path d="M4 5h18q3 0 3 3v8q0 3-3 3H12l-5 5v-5H4q-2 0-2-3V8q0-3 2-3z" ${F('a')} ${o}/>${Z(13, 16, 11, '说')}</g><path d="M17 21h14q2 0 2 2v5q0 2-2 2v3.500L27 30H17q-2 0-2-2v-5q0-2 2-2z" ${F('b')} ${o} class="ic-bob d2"/>`);
  add('calculator', G('p', 'violet') + G('b', 'mint'), sh() + `<rect x="6" y="3" width="24" height="30" rx="4" ${F('p')} ${o}/><rect x="9" y="6" width="18" height="13" rx="1.500" fill="#fff" ${o}/><path d="M9 14h18M15 6v13" stroke="#9aa3b5" stroke-width=".9"/>` + draw('M10.500 17.500c3-13 6-7 8-4s4.500 1 7-5.500', '#b8235a', 1.8) + [22, 27].map(y => [10, 15.8, 21.6].map((x, i) => `<rect x="${x}" y="${y}" width="4.200" height="3" rx="1" ${F('b')} stroke="#0F1117" stroke-width=".8" class="ic-blink d${i}"/>`).join('')).join(''));
  add('alscore', G('a', 'amber') + G('b', 'pink'), sh(9) + `<path d="M11 20l-3 12 5-2 3 3 2-8 2 8 3-3 5 2-3-12z" ${F('b')} ${o} class="ic-sway" style="--o:18px 20px"/><g class="ic-pulse"><circle cx="18" cy="14" r="10.500" ${F('a')} ${o}/>${T(18, 17.5, 9.5, 'AL1') + hl('M11 10q2-4 6-4.500')}</g>`);

  add('arrangements', G('a', 'ice') + G('b', 'pink') + G('c', 'amber'),
    sh(14) + [[3, 'a', 'A', ''], [13.5, 'b', 'B', 'd1'], [24, 'c', 'C', 'd2']].map(([x, c, t, d]) => `<g class="ic-pop ${d}"><rect x="${x}" y="17" width="9" height="13" rx="2.200" ${F(c)} ${o}/>${T(x + 4.5, 26.4, 8, t)}</g>`).join('') + draw('M8 13.500q10-11 20 0', '#D2335C', 2) + draw('M24.500 12.800l3.700.900.700-3.700', '#D2335C', 2, 'd2'));
  add('projectile', R('b', 'pink') + G('g', 'mint'),
    `<path d="M2 30h32v3H2z" ${F('g')} ${o}/>` + draw('M5 28Q18-9 31 28', '#6B3FA0', 1.8, '', 'stroke-opacity=".9"') + `<g class="ic-bob"><circle cx="18" cy="9.500" r="4.200" ${F('b')} ${o}/>${hl('M15.800 8.600q.600-1.700 2.200-2')}</g>` + ln('M23.500 9.500h7M28 7l2.700 2.500-2.700 2.500', '#2456C7', 1.8, 'class="ic-slide"'));
  add('superposition', R('n', 'amber'),
    ln('M3 18Q10.500 4 18 18T33 18', '#2F6FE0', 2.6, 'class="ic-flip"') + ln('M3 18Q10.500 32 18 18T33 18', '#D2335C', 2.6, 'class="ic-flip d1"') + [3.6, 18, 32.4].map((x, i) => `<circle cx="${x}" cy="18" r="2.600" ${F('n')} ${o} class="ic-pulse ${['', 'd1', 'd2'][i]}"/>`).join(''));
  add('naturalselection', G('r', 'ice') + G('y', 'amber'),
    [[4, 6, 'y', 'ic-blink'], [20, 6, 'r', 'ic-pop'], [4, 15, 'r', 'ic-pop d1'], [20, 15, 'y', 'ic-blink d1'], [4, 24, 'y', 'ic-blink d2'], [20, 24, 'r', 'ic-pop d2']].map(([x, y, c, k]) => `<g class="${k}"><rect x="${x}" y="${y}" width="12" height="7" rx="3.500" ${F(c)} ${o}/>${c === 'r' ? T(x + 6, y + 5.6, 5.6, 'R') : ''}</g>`).join(''));
  add('pcrgel', G('g', 'ice') + G('b', 'violet'),
    `<rect x="4" y="4" width="28" height="29" rx="3" ${F('g')} ${o}/>` + [7, 15, 23].map(x => `<rect x="${x}" y="7" width="6" height="2.400" rx=".8" fill="#0F1117"/>`).join('') + [[7, 14, ''], [7, 20, 'd1'], [7, 27, 'd2'], [15, 17, ''], [15, 25, 'd1'], [23, 14, ''], [23, 27, 'd2']].map(([x, y, d]) => `<rect x="${x}" y="${y}" width="6" height="2.800" rx="1.400" ${F('b')} ${o} class="ic-fall ${d}"/>`).join(''));

  // ---------- Two Geography tools. Goes inside icons.js, just before its last line. ----------
  add('fieldwork', G('b', 'amber') + G('p', 'ice'),
    sh(11) + `<rect x="6" y="5" width="21" height="27" rx="2.500" ${F('b')} ${o}/><rect x="9" y="9" width="15" height="20" rx="1" fill="#fff" ${o}/><rect x="12" y="3" width="9" height="5" rx="1.500" ${F('p')} ${o}/>` + [13, 19, 25].map((y, i) => draw(`M11 ${y}l1.500 1.700 2.700-3.200`, '#1F7A4D', 1.8, ['', 'd1', 'd2'][i]) + ln(`M17.500 ${y}h4`, '#0F1117', 1.4)).join('') + `<g class="ic-tilt" style="--o:24px 30px"><path d="M23 30l1-4.500 7.500-11 3.200 2.200-7.500 11z" ${F('p')} ${o}/></g>`);
  add('townbuilder', G('a', 'ice') + G('b', 'violet') + G('t', 'mint'),
    `<path d="M2 31.500h32v2.500H2z" ${F('t')} ${o}/><g class="ic-grow"><rect x="4" y="15" width="8" height="16.500" ${F('a')} ${o}/><path d="M6.500 19h3M6.500 23h3M6.500 27h3" stroke="#0F1117" stroke-width="1.300"/></g><g class="ic-grow d1"><rect x="13.500" y="7" width="9" height="24.500" ${F('b')} ${o}/><path d="M16 11h4M16 15h4M16 19h4M16 23h4M16 27h4" stroke="#0F1117" stroke-width="1.300"/></g><g class="ic-sway" style="--o:28.500px 31px"><rect x="27.500" y="23" width="2" height="8.500" fill="#8a5a00" ${o}/><circle cx="28.500" cy="19.500" r="5.200" ${F('t')} ${o}/></g>`);

})(globalThis.TT = globalThis.TT || {});
