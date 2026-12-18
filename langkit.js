// Shared engine for the English and Chinese tools: level bands, question banks, drills, word tiles, dictation, planners.
// Pure parts (parse, same, makeQ, shuffledTiles, py) run in node for checks/langkit.js; only the mount helpers touch the page.
(TT => {
  const L = TT.lang = {};
  L.BANDS = ['P1–P2', 'P3–P4', 'P5–P6', 'Sec G1', 'Sec G2', 'Sec G3'];
  L.band = () => Math.max(0, Math.min(5, +TT.store.get('band', 2) || 0));
  L.bandSel = p => `<label class="lk-band">For <select id="${p}-band" aria-label="Student level">${L.BANDS.map((b, i) => `<option value="${i}"${i === L.band() ? ' selected' : ''}>${b}</option>`).join('')}</select></label>`;

  // Bank lines: band|question|answer|wrong;wrong;wrong|why. One question per line.
  L.parse = s => s.trim().split('\n').map(l => { const [b, q, a, w, why] = l.trim().split('|'); return { b: +b, q, a, wrongs: (w || '').split(';').filter(Boolean), why: why || '' }; });
  L.norm = s => String(s).normalize('NFC').toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[\s.,!?;:。，！？；：、"]+/g, ' ').trim();
  L.same = (x, a) => String(a).split(' / ').some(v => L.norm(x) === L.norm(v));
  // Easy and Medium are tap-to-choose (Easy drops one wrong answer); Hard is typed, and stretches into the next band.
  L.pool = (bank, level, band = L.band()) => {
    const own = bank.filter(x => x.b === band), up = level === 3 ? bank.filter(x => x.b === band + 1 && band !== 2) : [];
    return own.length ? own.concat(up) : bank;
  };
  L.makeQ = (bank, level, band) => {
    const it = TT.pick(L.pool(bank, level, band)), n = level === 1 ? 2 : 3;
    return { ...it, choices: level === 3 ? null : TT.shuffle([it.a, ...TT.shuffle(it.wrongs).slice(0, n)]) };
  };
  // For banks where several typed words could fit: choices stay at every level, and Hard draws from the next band up (P5–P6 goes to Sec G2).
  L.stretch = (bank, level, band = L.band()) => level === 3 ? L.makeQ(bank, 2, band === 2 ? 4 : Math.min(5, band + 1)) : L.makeQ(bank, level, band);
  L.qmaker = (bank, lead = '', get = L.makeQ) => ({ make: level => { const q = get(bank, level); return { q: (lead ? lead + '\n' : '') + q.q, a: q.a, ...(q.choices ? { choices: q.choices } : {}) }; } });

  // ---- Speech: the device's own voice, so nothing is downloaded ----
  const voice = zh => speechSynthesis.getVoices().find(v => zh ? /^zh[-_](CN|SG|Hans)/i.test(v.lang) : /^en[-_](GB|SG)/i.test(v.lang)) || speechSynthesis.getVoices().find(v => v.lang.toLowerCase().startsWith(zh ? 'zh' : 'en'));
  L.canSay = () => typeof speechSynthesis !== 'undefined';
  L.say = (text, zh, slow) => {
    if (!L.canSay()) return false;
    const u = new SpeechSynthesisUtterance(text), v = voice(zh);
    u.lang = zh ? 'zh-CN' : 'en-GB'; if (v) u.voice = v; u.rate = slow ? .6 : .85;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
    return !!v;
  };
  const VOICE = zh => `<span class="note lk-voice" hidden>No ${zh ? 'Chinese' : 'English'} voice was found on this device, so the sound may be missing or wrong. ${zh ? 'You can add a Chinese voice in the device\'s language settings.' : 'A teacher can read the words out instead.'}</span>`;
  const sayIn = (el, t, zh, slow) => { if (!L.say(t, zh, slow)) { const n = el.querySelector('.lk-voice'); if (n) n.hidden = false; } };

  const CSS = `<style>.lk [lang=zh-Hans],.lk .lk-zh{font-family:"Noto Sans SC","PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif;line-height:1.7}
.lk-top{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:12px}.lk-band{display:inline-flex;align-items:center;gap:8px;flex:none}.lk-band select{width:auto}
.lk-q{font-size:clamp(20px,2.6vw,30px);line-height:1.5;margin:10px 0 16px;white-space:pre-line}.lk-opts{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr))}
.lk-opts button{font-size:18px;text-align:left;min-height:52px;white-space:normal}.lk button.lk-right{border-color:var(--ok);box-shadow:0 0 0 2px var(--ok) inset}.lk button.lk-wrong{border-color:var(--bad);opacity:.7}
.lk-fb{min-height:28px;margin:12px 0}.lk-score{margin-left:auto}.lk-tiles{display:flex;flex-wrap:wrap;gap:8px;min-height:60px;padding:10px;border:1.5px dashed var(--line);border-radius:14px;margin:8px 0}.lk-tiles button{font-size:19px}
.lk textarea{width:100%;min-height:84px;font:inherit}.lk-tips summary{cursor:pointer;font-weight:700}.lk-tips p{margin:8px 0}.lk-prose{font-size:19px;line-height:1.8;max-width:68ch}.lk-prose .s{cursor:pointer;border:0;background:none;color:inherit;font:inherit;text-align:left;padding:2px 4px;border-radius:6px;display:inline;min-height:0}
.lk-prose .s[aria-pressed=true]{background:var(--ice);color:var(--bg)}.lk-prose .s.lk-key{outline:2px solid var(--ok)}.lk-word button{display:inline;min-height:40px;padding:4px 7px;margin:2px 0;font-size:20px;border-color:transparent;background:none}.lk-word button[aria-pressed=true]{border-color:var(--ice)}
.lk-pad{touch-action:none;width:min(100%,320px);aspect-ratio:1;background:#fff;border-radius:12px;display:block;margin:8px 0}.lk-list{columns:2;column-gap:24px;padding-left:20px}.lk-list .no{color:var(--bad)}</style>`;
  const zhA = zh => zh ? ' lang="zh-Hans"' : '';
  const top = (p, extra = '') => `<div class="lk-top">${L.bandSel(p)}${TT.levelSel(p)}${extra}<span class="note lk-score" id="${p}-sc" aria-live="polite"></span></div>`;
  const tips = (t, zh) => t ? `<details class="card lk-tips"><summary>Rules and tips</summary>${t.map(([h, x]) => `<p><b${zhA(zh)}>${TT.esc(h)}</b><br><span${zhA(zh)}>${TT.esc(x)}</span></p>`).join('')}</details>` : '';
  const onBand = (el, p, go) => { el.querySelector(`#${p}-band`).onchange = e => { TT.store.set('band', +e.target.value); go(); }; const l = el.querySelector(`#${p}-lvl`); if (l) l.addEventListener('change', () => setTimeout(go)); };
  L.ui = { CSS, VOICE, sayIn, zhA, top, tips, onBand };

  // ---- Drill: choose or type an answer, with the reason every time ----
  L.drill = (el, p, o) => {
    el.innerHTML = `${CSS}<div class="lk panel wide">${top(p)}${o.lead ? `<p class="note">${TT.esc(o.lead)}</p>` : ''}<div class="card"><div class="lk-q" id="${p}-q"${zhA(o.zh)}></div><div id="${p}-in"></div><p class="lk-fb" id="${p}-fb" aria-live="polite"></p>
      <div class="row"><button class="pri" id="${p}-next">Next question</button>${o.zh ? `<button id="${p}-say">Read it aloud</button>` : ''}</div>${o.zh ? VOICE(true) : ''}</div>${tips(o.tips, o.zh)}</div>`;
    const $ = i => el.querySelector(`#${p}-${i}`);
    let q, right = 0, tried = 0, done, last;
    const mark = (ok, how) => {
      if (done) return; done = true; tried++; right += ok;
      $('fb').innerHTML = `<b class="${ok ? 'ok' : 'bad'}">${ok ? 'Correct!' : 'Not quite.'}</b> ${ok ? '' : `The answer is <b${zhA(o.zh)}>${TT.esc(q.a.split(' / ')[0])}</b>. `}<span${zhA(o.zh)}>${TT.esc(q.why || '')}</span>`;
      $('sc').textContent = `${right} of ${tried} right`; how?.();
    };
    const go = () => {
      const lv = TT.level(p); done = false;
      for (let i = 0; i < 12; i++) { q = (o.make || (l => L.makeQ(o.bank, l)))(lv); if (q.q !== last) break; }
      last = q.q; $('q').textContent = q.q; $('fb').textContent = '';
      if (q.choices) {
        $('in').innerHTML = `<div class="lk-opts"${zhA(o.zh)}>${q.choices.map(c => `<button type="button">${TT.esc(c)}</button>`).join('')}</div>`;
        const bs = [...$('in').querySelectorAll('button')];
        bs.forEach((b, i) => { b.onclick = () => mark(q.choices[i] === q.a, () => { bs.forEach((x, j) => { x.disabled = true; if (q.choices[j] === q.a) x.classList.add('lk-right'); }); if (q.choices[i] !== q.a) b.classList.add('lk-wrong'); }); });
      } else {
        $('in').innerHTML = `<form class="row"><label class="grow">Your answer<input autocomplete="off" autocapitalize="off" spellcheck="false"${zhA(o.zh)}></label><button>Check</button></form>`;
        $('in').firstChild.onsubmit = e => { e.preventDefault(); const v = e.target.querySelector('input').value; if (v.trim()) mark((o.same || L.same)(v, q.a)); };
      }
    };
    $('next').onclick = go; onBand(el, p, go);
    if (o.zh) $('say').onclick = () => sayIn(el, q.q.replace(/_+/g, '，什么，'), true);
    go();
  };

  // ---- Word tiles: put a sentence back in order. Bank lines: band|word word word|why ; zh words split by "/" ----
  L.orderBank = (s, zh) => s.trim().split('\n').map(l => { const [b, t, why, alts] = l.trim().split('|'); return { b: +b, words: t.split(zh ? '/' : ' '), text: t.replace(/\//g, zh ? '' : ' '), why: why || '', alts: alts ? alts.split(';') : [] }; });
  L.mix = words => { for (let i = 0; i < 20; i++) { const s = TT.shuffle(words); if (s.join('|') !== words.join('|')) return s; } return words.slice().reverse(); };
  L.orderQmaker = (bank, zh) => ({ make: level => { const it = TT.pick(L.pool(bank, level)); return { q: (zh ? '排列成句：' : 'Put the words in order: ') + L.mix(it.words).join(' / '), a: it.text }; } });
  L.order = (el, p, o) => {
    el.innerHTML = `${CSS}<div class="lk panel wide">${top(p)}<p class="note">Tap the words in the right order. Tap a word in your sentence to take it back.</p><div class="card"><div class="lk-tiles" id="${p}-out"${zhA(o.zh)} aria-label="Your sentence"></div><div class="lk-tiles" id="${p}-bank"${zhA(o.zh)} aria-label="Words to use"></div>
      <p class="lk-fb" id="${p}-fb" aria-live="polite"></p><div class="row"><button class="pri" id="${p}-chk">Check</button><button id="${p}-next">Next sentence</button><button id="${p}-say">Hear the sentence</button></div>${VOICE(o.zh)}</div>${tips(o.tips, o.zh)}</div>`;
    const $ = i => el.querySelector(`#${p}-${i}`);
    let it, left, out, last, right = 0, tried = 0, counted;
    const btns = (box, list, f) => { box.replaceChildren(...list.map((w, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = w; b.onclick = () => { f(i); draw(); }; return b; })); };
    const draw = () => { btns($('out'), out, i => left.push(out.splice(i, 1)[0])); btns($('bank'), left, i => out.push(left.splice(i, 1)[0])); };
    const go = () => {
      const lv = TT.level(p); for (let i = 0; i < 12; i++) { it = TT.pick(L.pool(o.bank, lv)); if (it !== last) break; } last = it; counted = false;
      left = L.mix(it.words); out = []; if (lv === 1) { out.push(it.words[0]); left.splice(left.indexOf(it.words[0]), 1); } // Easy gives the first word
      $('fb').textContent = ''; draw();
    };
    $('chk').onclick = () => {
      if (left.length) { $('fb').textContent = 'Use every word first.'; return; }
      const said = out.join(o.zh ? '' : ' '), ok = said === it.text || it.alts.includes(said); // some sentences have two right orders
      if (!counted) { counted = true; tried++; right += ok; $('sc').textContent = `${right} of ${tried} right first time`; }
      const at = out.findIndex((w, i) => w !== it.words[i]);
      $('fb').innerHTML = ok ? `<b class="ok">Correct!</b> <span${zhA(o.zh)}>${TT.esc(it.why)}</span>` : `<b class="bad">Not yet.</b> ${at ? `The first ${at} ${at === 1 ? 'word is' : 'words are'} right. Look at what comes next.` : 'Look at who or what the sentence starts with.'}`;
    };
    $('next').onclick = go; $('say').onclick = () => sayIn(el, it.text, o.zh); onBand(el, p, go); go();
  };

  // ---- Character pad with a 田字格 grid. ghost: a faint character to trace ----
  L.pad = (cv, ghost) => {
    cv.width = cv.height = 480; const c = cv.getContext('2d');
    const draw = g => {
      c.clearRect(0, 0, 480, 480); c.strokeStyle = '#e3a0a0'; c.lineWidth = 3; c.setLineDash([]); c.strokeRect(6, 6, 468, 468);
      c.setLineDash([12, 10]); c.lineWidth = 2; c.beginPath(); c.moveTo(240, 6); c.lineTo(240, 474); c.moveTo(6, 240); c.lineTo(474, 240); c.stroke(); c.setLineDash([]);
      if (g) { c.fillStyle = 'rgba(20,22,31,.17)'; c.font = '390px "KaiTi","STKaiti","Kaiti SC","Noto Serif SC",serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(g, 240, 254); }
    };
    let on = false;
    const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * 480 / r.width, (e.clientY - r.top) * 480 / r.height]; };
    cv.onpointerdown = e => { on = true; try { cv.setPointerCapture(e.pointerId); } catch { } c.strokeStyle = '#14161f'; c.lineWidth = 20; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(...at(e)); c.lineTo(...at(e)); c.stroke(); };
    cv.onpointermove = e => { if (on) { c.lineTo(...at(e)); c.stroke(); } };
    cv.onpointerup = cv.onpointercancel = () => { on = false; };
    draw(ghost); return { clear: g => draw(g) };
  };

  // ---- Planner: pick a type of writing, fill the boxes, print or copy the plan ----
  L.count = (s, zh) => zh ? (s.match(/[\u3400-\u9fff]/g) || []).length : (s.trim().match(/\S+/g) || []).length;
  L.planner = (el, p, o) => {
    el.innerHTML = `${CSS}<div class="lk panel wide">${top(p)}<div class="row"><label>Type of writing<select id="${p}-ty"${zhA(o.zh)}></select></label><button id="${p}-new">New topic</button></div>
      <label>Topic (or type your own)<input id="${p}-topic"${zhA(o.zh)}></label><div id="${p}-boxes"></div><p class="big" id="${p}-wc" aria-live="polite"></p>
      <div class="row"><button class="pri" id="${p}-print">Print plan</button><button id="${p}-copy">Copy plan</button><button id="${p}-clr">Clear boxes</button></div><p class="lk-fb" id="${p}-fb" aria-live="polite"></p>${tips(o.tips, o.zh)}</div>`;
    const $ = i => el.querySelector(`#${p}-${i}`);
    let ty, box = {};
    const types = () => o.types.filter(t => t.bands.includes(L.band()));
    const topic = () => { const a = ty.topics[TT.level(p) - 1]; $('topic').value = TT.pick(a); };
    const boxes = () => {
      $('boxes').innerHTML = ty.parts.map(([h, hint], i) => `<label class="card" style="display:block;margin-top:10px"><b${zhA(o.zh)}>${TT.esc(h)}</b><br><span class="note"${zhA(o.zh)}>${TT.level(p) === 3 ? '' : TT.esc(hint)}</span><textarea data-i="${i}"${zhA(o.zh)}>${TT.esc(box[ty.id + i] || '')}</textarea></label>`).join('');
      count();
    };
    const count = () => { const n = ty.parts.reduce((s, _, i) => s + L.count(box[ty.id + i] || '', o.zh), 0); $('wc').textContent = `${n} ${o.zh ? '字' : n === 1 ? 'word' : 'words'}`; };
    const start = () => { const t = types(); $('ty').innerHTML = t.map(x => `<option value="${x.id}">${TT.esc(x.name)}</option>`).join(''); ty = t.find(x => x.id === ty?.id) || t[0]; $('ty').value = ty.id; topic(); boxes(); };
    const text = () => `${$('topic').value}\n\n` + ty.parts.map(([h], i) => `${h}\n${box[ty.id + i] || ''}`).join('\n\n');
    $('boxes').oninput = e => { box[ty.id + e.target.dataset.i] = e.target.value; count(); };
    $('ty').onchange = e => { ty = types().find(x => x.id === e.target.value); topic(); boxes(); };
    $('new').onclick = topic;
    $('clr').onclick = () => { box = {}; boxes(); $('fb').textContent = 'Boxes cleared.'; };
    $('copy').onclick = () => { const ok = navigator.clipboard?.writeText(text()); (ok || Promise.reject()).then(() => { $('fb').textContent = 'Plan copied.'; }, () => { $('fb').textContent = 'Copying was blocked. Print the plan instead.'; }); };
    $('print').onclick = () => TT.worksheet.printHtml(`<h1${zhA(o.zh)}>${TT.esc($('topic').value)}</h1><p>${TT.esc(ty.name)}</p>` + ty.parts.map(([h, hint], i) => `<h3${zhA(o.zh)}>${TT.esc(h)}</h3>${box[ty.id + i] ? `<p class="wst"${zhA(o.zh)}>${TT.esc(box[ty.id + i])}</p>` : `<p${zhA(o.zh)}><small>${TT.esc(hint)}</small></p><div class="wsans"><i></i><i></i></div>`}`).join(''));
    onBand(el, p, start); start();
  };
  L.plannerQmaker = o => ({ make: level => { const t = TT.pick(o.types.filter(x => x.bands.includes(L.band()))); return { q: `${t.name}: ${TT.pick(t.topics[level - 1])}`, a: (o.zh ? '参考结构：' : 'Plan: ') + t.parts.map(x => x[0]).join(' → ') }; } });

  // ---- Oral practice: read aloud, then talk about a topic with a thinking frame and a timer ----
  L.oral = (el, p, o) => {
    el.innerHTML = `${CSS}<div class="lk panel wide">${top(p)}<div class="seg" role="group" aria-label="Practice type"><button data-m="read" aria-pressed="true">Read aloud</button><button data-m="talk" aria-pressed="false">Conversation</button></div>
      <div class="card"><div class="lk-prose" id="${p}-t"${zhA(o.zh)}></div><div id="${p}-h"></div><p class="big" id="${p}-clk" role="timer"></p><div class="row"><button class="pri" id="${p}-go">Start timer</button><button id="${p}-say">Hear it read</button><button id="${p}-slow">Hear it slowly</button><button id="${p}-next">Next one</button></div>${VOICE(o.zh)}</div>${tips(o.tips, o.zh)}</div>`;
    const $ = i => el.querySelector(`#${p}-${i}`);
    let mode = 'read', it, last, end = 0, tick;
    const show = () => { const s = Math.max(0, Math.ceil((end - Date.now()) / 1000)); $('clk').textContent = s ? `${s} s left` : 'Time is up. What could you add or say more clearly?'; if (!s) clearInterval(tick); };
    const go = () => {
      clearInterval(tick); $('clk').textContent = '';
      const a = L.pool(o[mode], TT.level(p)); for (let i = 0; i < 12; i++) { it = TT.pick(a); if (it !== last) break; } last = it;
      $('t').textContent = it.q; const lv = TT.level(p);
      $('h').innerHTML = mode === 'talk' && lv < 3 ? `<p class="note">${lv === 1 ? 'Sentence starters' : 'Think about'}</p><ul${zhA(o.zh)}>${(lv === 1 ? o.starters : it.a.split(';')).map(x => `<li>${TT.esc(x)}</li>`).join('')}</ul>` : mode === 'read' ? `<p class="note"${zhA(o.zh)}>${TT.esc(it.a)}</p>` : '<p class="note">No hints at this level. Give a point, a reason and a real example.</p>';
    };
    el.querySelector('.seg').onclick = e => { const m = e.target.dataset.m; if (!m) return; mode = m; el.querySelectorAll('.seg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m)); go(); };
    $('go').onclick = () => { clearInterval(tick); end = Date.now() + (mode === 'read' ? 60 : 90) * 1000; show(); tick = setInterval(() => el.isConnected ? show() : clearInterval(tick), 250); };
    $('say').onclick = () => sayIn(el, it.q, o.zh); $('slow').onclick = () => sayIn(el, it.q, o.zh, true); $('next').onclick = go;
    onBand(el, p, go); go();
  };

  // ---- Dictation: the device reads, the student writes ----
  L.dictation = (el, p, o) => {
    el.innerHTML = `${CSS}<div class="lk panel wide">${top(p)}<details class="card tt-teacher" id="${p}-own"><summary><b>Use my own word list</b></summary><p class="note">One word on each line. The list stays in this browser.</p><textarea id="${p}-list"${zhA(o.zh)} aria-label="My words"></textarea><div class="row"><button class="pri" id="${p}-use">Use this list</button><button id="${p}-std">Use the level list</button></div></details>
      <div class="card"><p id="${p}-n" class="note"></p><div class="row"><button class="pri lg" id="${p}-say">Hear the word</button><button id="${p}-slow">Slowly</button></div>${VOICE(o.zh)}<div id="${p}-in"></div><p class="lk-fb" id="${p}-fb" aria-live="polite"></p><div class="row"><button id="${p}-next">Next word</button><button id="${p}-again" hidden>Practise my mistakes</button></div></div><div id="${p}-res"></div></div>`;
    const $ = i => el.querySelector(`#${p}-${i}`), key = 'words:' + p;
    let words, i, miss, done, pad;
    $('list').value = TT.store.get(key, '');
    const mine = () => TT.store.get(key, '').split('\n').map(x => x.trim()).filter(Boolean).slice(0, 60).map(w => ({ w, hint: '' }));
    const load = list => { words = list; i = 0; miss = []; $('again').hidden = true; $('res').innerHTML = ''; ask(); };
    const fresh = () => { const m = mine(); load(TT.shuffle(m.length ? m : L.pool(o.words, TT.level(p))).slice(0, 10)); };
    const mark = ok => { if (done) return; done = true; if (!ok) miss.push(words[i]); };
    const ask = () => {
      done = false; $('fb').textContent = ''; const it = words[i], lv = TT.level(p);
      $('n').textContent = `Word ${i + 1} of ${words.length}${it.hint && lv < 3 ? ' · ' + (lv === 1 ? it.hint : it.hint.split(' — ').pop()) : ''}`;
      if (o.zh) {
        $('in').innerHTML = `<canvas class="lk-pad" aria-label="Write the word here"></canvas><div class="row"><button data-a="clr">Clear</button><button data-a="show">Show the answer</button></div>`;
        pad = L.pad($('in').firstChild);
        $('in').onclick = e => {
          const a = e.target.dataset.a; if (a === 'clr') pad.clear();
          if (a === 'show') { $('fb').innerHTML = `<span class="big" lang="zh-Hans">${TT.esc(it.w)}</span> ${TT.esc(it.hint)}<br>Did you write it correctly? <button data-r="1">Yes</button> <button data-r="0">No, practise again</button>`; }
        };
        $('fb').onclick = e => { const r = e.target.dataset.r; if (r) { mark(r === '1'); next(); } };
      } else {
        $('in').innerHTML = '<form class="row"><label class="grow">Type what you hear<input autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"></label><button>Check</button></form>';
        $('in').onclick = null;
        $('in').firstChild.onsubmit = e => {
          e.preventDefault(); const v = e.target.querySelector('input').value.trim(); if (!v || done) return;
          const ok = L.norm(v) === L.norm(it.w); mark(ok);
          $('fb').innerHTML = ok ? '<b class="ok">Correct!</b>' : `<b class="bad">Look closely:</b> ${[...it.w].map((c, k) => (v[k] || '').toLowerCase() === c.toLowerCase() ? TT.esc(c) : `<b class="bad">${TT.esc(c)}</b>`).join('')}`;
        };
      }
    };
    const next = () => {
      if (i + 1 < words.length) { i++; ask(); sayIn(el, words[i].w, o.zh); return; }
      $('res').innerHTML = `<div class="card"><b>Finished: ${words.length - miss.length} of ${words.length} right.</b>${miss.length ? `<ul class="lk-list"${zhA(o.zh)}>${miss.map(m => `<li>${TT.esc(m.w)} ${TT.esc(m.hint)}</li>`).join('')}</ul>` : ' Nothing to practise again.'}</div>`; $('again').hidden = !miss.length;
    };
    $('say').onclick = () => sayIn(el, words[i].w, o.zh); $('slow').onclick = () => sayIn(el, words[i].w, o.zh, true);
    $('next').onclick = () => { mark(false); next(); }; // skipped words count as still to learn
    $('again').onclick = () => load(miss);
    $('use').onclick = () => { TT.store.set(key, $('list').value.slice(0, 4000)); fresh(); }; $('std').onclick = () => { TT.store.set(key, ''); $('list').value = ''; fresh(); };
    onBand(el, p, fresh); fresh();
  };

  // ---- Pinyin: "peng2 you5" -> "péng you". 5 or 0 is the neutral tone, v is ü ----
  const MARK = { a: 'āáǎà', e: 'ēéěè', i: 'īíǐì', o: 'ōóǒò', u: 'ūúǔù', 'ü': 'ǖǘǚǜ' };
  L.py = s => s.replace(/([a-zü]+?)([0-5])/gi, (_, syl, t) => {
    syl = syl.replace(/v/g, 'ü'); if (t === '0' || t === '5') return syl;
    // a or e takes the mark; in ou the o does; otherwise the last vowel.
    const at = /[ae]/.test(syl) ? syl.search(/[ae]/) : syl.includes('ou') ? syl.indexOf('o') : Math.max(...[...'iouü'].map(v => syl.lastIndexOf(v)));
    return at < 0 ? syl : syl.slice(0, at) + MARK[syl[at]][t - 1] + syl.slice(at + 1);
  });
})(globalThis.TT = globalThis.TT || {});
