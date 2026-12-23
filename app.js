// Shared registry and helpers. Tool files add to TT.tools (UI) and TT.gens (quiz question makers).
(TT => {
  TT.tools = TT.tools || {};
  TT.gens = TT.gens || {};
  // Printable question makers, one per tool: TT.qmakers[id] = { make(level) -> { q, a, choices?, svg? } | null }.
  // Level 1 Easy, 2 Medium, 3 Hard. q and a are plain text; svg only when the question needs its picture.
  TT.qmakers = TT.qmakers || {};
  // Own-property lookup: an id from a link or saved data must not reach inherited keys (constructor, __proto__).
  TT.own = (o, k) => (o && Object.hasOwn(o, k) ? o[k] : undefined);
  // Animation frame that stops quietly when the view it draws into has been replaced (a missing element throws a TypeError).
  TT.frame = fn => ts => { try { return fn(ts); } catch (e) { if (e instanceof TypeError) return; throw e; } };
  TT.esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  TT.rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  TT.pick = a => a[Math.floor(Math.random() * a.length)];
  TT.shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // Multiple-choice question: correct answer plus distinct wrong ones, shuffled.
  TT.mc = (q, correct, wrongs) => {
    const w = [...new Set(wrongs.map(String))].filter(x => x !== String(correct)).slice(0, 3);
    // Top up when distractors collide: nudge the first number in the right answer.
    for (let d = 2; w.length < 3 && d < 40; d++) for (const s of [d, -d]) {
      const c = String(correct).replace(/-?\d+(\.\d+)?/, n => +n + s);
      if (w.length < 3 && c !== String(correct) && !w.includes(c)) w.push(c);
    }
    const answers = TT.shuffle([String(correct), ...w]);
    return { q, answers, correct: answers.indexOf(String(correct)), time: 20 };
  };
  // Lesson content files call TT.course({...}); see content/FORMAT.md.
  TT.courses = TT.courses || {};
  TT.course = c => { TT.courses[c.key] = c; };
  // Text markup in content: **bold**, *italic*, ^{sup}, _{sub}. Escapes first, so content can never inject HTML.
  TT.fmt = s => TT.esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[^\w)])\*(\S(?:.*?\S)?)\*/g, '$1<i>$2</i>').replace(/\^\{(.+?)\}/g, '<sup>$1</sup>').replace(/_\{(.+?)\}/g, '<sub>$1</sub>');
  // Shared difficulty for every tool's challenge: put TT.levelSel('xx') next to the New challenge button,
  // then read TT.level('xx') (1 Easy, 2 Medium, 3 Hard) when making a question. The last choice is remembered.
  TT.levelSel = p => `<select id="${p}-lvl" aria-label="Difficulty" class="tt-lvl" style="width:auto;flex:none">` +
    ['Easy', 'Medium', 'Hard'].map((n, i) => `<option value="${i + 1}"${i + 1 === Math.min(3, TT.store.get('lvl', 2)) ? ' selected' : ''}>Level: ${n}</option>`).join('') + '</select>';
  if (typeof document !== 'undefined') document.addEventListener('change', e => { if (e.target.classList?.contains('tt-lvl')) TT.store.set('lvl', +e.target.value); });
  // Level 4 is Expert (tools with missions, see expert-mode.js). Challenge makers only know 1 to 3, so Expert reads as Hard here.
  TT.level = p => { const e = typeof document !== 'undefined' && document.getElementById(p + '-lvl'); return Math.min(3, e ? +e.value : TT.store.get('lvl', 2)); };
  // Which secondary courses a tool suits (1, 2, 3 for G1, G2, G3), from the topics in the G1 lessons and the G2 syllabus. Tools not named here suit all three.
  const G3 = 'algorithms binary code logic calculus electrolysis genetics handrules rates'.split(' '), G2 = 'validation netsafety insidepc electrostatics airquality polymers infection bodycontrol atom balance biorules bonding chemlab chemrules enzymes halflife inequal moles periodic ptable quadrat'.split(' ');
  TT.streamsOf = k => G3.includes(k) ? [3] : G2.includes(k) ? [2, 3] : [1, 2, 3];
  // "P5–Sec 2" -> [5, 8]. One scale for the filters: P1–P6 are 1–6, Sec 1–4 are 7–10, JC1–2 are 11–12.
  TT.levelSpan = s => {
    if (/all/i.test(s)) return [1, 12];
    let kind = '';
    const n = s.replace(/\(.*?\)/g, '').split(/[–-]/).map(x => { const m = x.match(/(P|Sec|JC)?\s*(\d)/); if (!m) return NaN; kind = m[1] || kind; return +m[2] + { P: 0, Sec: 6, JC: 10 }[kind]; });
    return [n[0], n[n.length - 1]];
  };
  TT.store = {
    get(k, d) { try { const v = localStorage.getItem('tt:' + k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem('tt:' + k, JSON.stringify(v)); } catch { } }
  };
})(globalThis.TT = globalThis.TT || {});
