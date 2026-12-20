// Snowdrop look. Two parts:
//  1. Snowfall behind the page: real six-arm flakes in depth layers, with slow gusts. Moving the pointer parts the snow.
//  2. Frosted window in the hero: wipe the frost to reveal the name, breathe on it (press and hold) to fog it up,
//     or click to grow a frost crystal. Fog clears and frost slowly forms again.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dpr = () => Math.min(2, devicePixelRatio || 1);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pointer = { x: -9999, y: -9999, vx: 0, vy: 0 };
  addEventListener('pointermove', (e) => {
    pointer.vx = e.clientX - pointer.x; pointer.vy = e.clientY - pointer.y;
    pointer.x = e.clientX; pointer.y = e.clientY;
  });
  addEventListener('pointerleave', () => { pointer.x = pointer.y = -9999; });

  // A six-arm flake, drawn once and reused.
  const sprite = (size, arm, col) => {
    const c = document.createElement('canvas'); c.width = c.height = size;
    const g = c.getContext('2d'); const m = size / 2;
    g.strokeStyle = col; g.lineCap = 'round'; g.lineWidth = Math.max(1, size / 36);
    for (let a = 0; a < 6; a++) {
      g.save(); g.translate(m, m); g.rotate(a * Math.PI / 3);
      g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -arm); g.stroke();
      for (const t of [0.45, 0.7]) { g.beginPath(); g.moveTo(0, -arm * t); g.lineTo(arm * 0.28, -arm * t - arm * 0.2); g.moveTo(0, -arm * t); g.lineTo(-arm * 0.28, -arm * t - arm * 0.2); g.stroke(); }
      g.restore();
    }
    g.fillStyle = '#ECE8E3'; g.beginPath(); g.arc(m, m, size / 22, 0, 6.283); g.fill();
    return c;
  };
  // Flakes are blue on the light theme and pale on the dark one. They repaint when the theme changes (button or device setting).
  const lightNow = () => { const t = document.documentElement.dataset.theme; return t ? t === 'light' : matchMedia('(prefers-color-scheme: light)').matches; };
  let sprites = [];
  const paintSprites = () => { const col = lightNow() ? '#6FAEDB' : '#ECE8E3'; sprites = [sprite(64, 28, col), sprite(64, 26, col), sprite(64, 30, col)]; };
  paintSprites();
  const repaint = () => { paintSprites(); if (still) drawSnow(performance.now()); }; // still: the frame is drawn once, so draw it again
  new MutationObserver(repaint).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  matchMedia('(prefers-color-scheme: light)').addEventListener('change', repaint);

  // Snowfall
  const snow = document.createElement('canvas');
  snow.id = 'snow'; snow.setAttribute('aria-hidden', 'true');
  document.body.prepend(snow);
  const sc = snow.getContext('2d');
  const flakes = Array.from({ length: 60 }, () => {
    const depth = Math.random(); // 0 far, 1 near
    return {
      x: Math.random(), y: Math.random(), depth,
      size: 4 + depth * 22, v: 7 + depth * 16, a: 0.18 + depth * 0.6,
      rot: Math.random() * 6.28, spin: rnd(-0.25, 0.25), sway: Math.random() * 6.28, k: Math.floor(Math.random() * 3),
      vx: 0, vy: 0,
    };
  });
  let W = 0, H = 0;
  const sparks = [];
  window.__snowFlakes = flakes; window.__snowSparks = sparks;
  const sizeSnow = () => { W = innerWidth; H = innerHeight; snow.width = W * dpr(); snow.height = H * dpr(); };
  sizeSnow(); addEventListener('resize', sizeSnow);
  let last = performance.now(), t0 = last;
  const drawSnow = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const time = (now - t0) / 1000;
    // Gusts: a slow wind that rises and falls, so the snow leans one way, then the other.
    const wind = Math.sin(time * 0.21) * 9 + Math.sin(time * 0.57 + 1.3) * 4;
    const k = dpr();
    sc.setTransform(k, 0, 0, k, 0, 0);
    sc.clearRect(0, 0, W, H);
    for (const f of flakes) {
      f.sway += dt * (0.4 + f.depth * 0.4);
      f.rot += f.spin * dt;
      // Pointer parts the snow: push away and a little sideways, then ease back.
      let px = 0, py = 0;
      const dx = f.x * W - pointer.x, dy = f.y * H - pointer.y, d = Math.hypot(dx, dy);
      if (d < 120 && d > 0.1) {
        const push = (120 - d) / 120 * 260 * (0.4 + f.depth);
        px += dx / d * push + pointer.vx * 0.6 * (120 - d) / 120;
        py += dy / d * push + pointer.vy * 0.6 * (120 - d) / 120;
      }
      f.vx += (px - f.vx) * Math.min(1, dt * 6) ;
      f.vy += (py - f.vy) * Math.min(1, dt * 6);
      f.vx *= Math.exp(-dt * 2.2); f.vy *= Math.exp(-dt * 2.2);
      const fall = f.v; // px per second
      f.x += ((wind * (0.5 + f.depth) + Math.sin(f.sway) * 5 + f.vx) * dt) / W;
      f.y += ((fall + f.vy) * dt) / H;
      if (f.y > 1.05) { f.y = -0.05; f.x = Math.random(); }
      if (f.x < -0.05) f.x = 1.05; if (f.x > 1.05) f.x = -0.05;
      const x = f.x * W, y = f.y * H;
      sc.globalAlpha = f.a;
      if (f.depth < 0.35) {
        // Far flakes: soft dots, so they read as distant
        sc.fillStyle = '#ECE8E3'; sc.beginPath(); sc.arc(x, y, 1 + f.depth * 2, 0, 6.283); sc.fill();
      } else {
        sc.save(); sc.translate(x, y); sc.rotate(f.rot);
        sc.drawImage(sprites[f.k], -f.size / 2, -f.size / 2, f.size, f.size);
        sc.restore();
      }
    }
    sc.globalAlpha = 1;
    // Sparkles from caught flakes
    for (const s of sparks) {
      s.life -= dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 40 * dt;
      if (s.life <= 0) continue;
      sc.globalAlpha = Math.max(0, s.life / s.max);
      sc.fillStyle = s.col; sc.beginPath(); sc.arc(s.x, s.y, s.r, 0, 6.283); sc.fill();
    }
    sc.globalAlpha = 1;
    for (let i = sparks.length - 1; i >= 0; i--) if (sparks[i].life <= 0) sparks.splice(i, 1);
  };
  const loopSnow = (now) => { drawSnow(now); requestAnimationFrame(loopSnow); };
  if (!still) requestAnimationFrame(loopSnow); else drawSnow(performance.now());
})();

// Catch game: tap a falling snowflake to catch it. It sparkles, and the count goes up.
(() => {
  const line = document.getElementById('catch');
  const blooms = document.getElementById('blooms');
  if (!line) return;
  let caught = 0;
  const tap = (e) => {
    if (e.target.closest?.('a,button,input,select,textarea,label')) return;
    const fl = window.__snowFlakes || [];
    const W = innerWidth, H = innerHeight;
    let hit = null, best = 1e9;
    for (const f of fl) {
      const x = f.x * W, y = f.y * H, d = Math.hypot(x - e.clientX, y - e.clientY);
      const r = Math.max(14, f.size / 2 + 4);
      if (d < r && d < best) { best = d; hit = f; }
    }
    if (!hit) return;
    const x = hit.x * W, y = hit.y * H;
    for (let i = 0; i < 12; i++) window.__snowSparks.push({ x, y, vx: (Math.random() - 0.5) * 160, vy: -Math.random() * 120 - 20, r: 1 + Math.random() * 2, life: 0.6 + Math.random() * 0.4, max: 1, col: i % 2 ? '#E3A1B4' : '#B7A1F2' });
    hit.y = -0.05; hit.x = Math.random();
    caught++;
    line.textContent = caught === 1 ? 'You caught 1 snowflake.' : 'You caught ' + caught + ' snowflakes.';
    if (caught % 10 === 0 && blooms) {
      const b = document.createElement('span');
      b.className = 'bloom';
      b.innerHTML = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 40 V22" stroke="#9FE3C4" stroke-width="2" stroke-linecap="round" fill="none"/><ellipse cx="20" cy="13" rx="4.5" ry="8" fill="#ECE8E3"/><ellipse cx="13.5" cy="17" rx="4" ry="7" transform="rotate(-24 13.5 17)" fill="#ECE8E3"/><ellipse cx="26.5" cy="17" rx="4" ry="7" transform="rotate(24 26.5 17)" fill="#ECE8E3"/><circle cx="20" cy="15" r="1.4" fill="#E3A1B4"/></svg>';
      blooms.appendChild(b);
      line.textContent += ' A snowdrop has bloomed.';
    }
  };
  addEventListener('pointerdown', tap);
})();
