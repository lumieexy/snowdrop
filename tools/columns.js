(TT => {
  // ---- Pure logic: each method returns { w, rows, steps, answer } or { error }.
  // rows: 'n' (full-size row) or 's' (small row for carries/borrows). steps: [{ say, cells, f }].
  // cells: { r, c, t, k, fr } with k = n (given digit), o (operator), a (answer), c (carry), b (new value after regrouping),
  // p (product/partial), z (placeholder 0), q (quotient), d (difference), r (remainder text), x (strike out r,c), l (line under row r, c..c2), br (division bracket).
  // fr = {r, c} the cell flies in from. f = [r0, c0, r1, c1] the box to highlight.
  const PL = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands', 'millions', 'ten millions'];
  const ONE = ['one', 'ten', 'hundred', 'thousand', 'ten thousand', 'hundred thousand', 'million', 'ten million'];
  const dig = (s, p) => p < s.length ? +s[s.length - 1 - p] : 0;
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const job = () => { const steps = []; return { steps, step: (say, cells = [], f) => steps.push({ say, cells, f }) }; };
  // Digits of S on row r, right-aligned so place p sits at col(p).
  const num = (S, r, col, k = 'n') => [...String(S)].map((d, i, a) => ({ r, c: col(a.length - 1 - i), t: d, k }));
  const ok = (a, b) => Number.isInteger(a) && Number.isInteger(b) && a >= 0 && b >= 0;

  TT.col = {
    PL,
    add(a, b) {
      if (!ok(a, b)) return { error: 'Use whole numbers from 0 upwards.' };
      const A = String(a), B = String(b), L = Math.max(A.length, B.length), w = L + 2, col = p => w - 1 - p, J = job();
      J.step(`Write ${a} and ${b} in columns: ones under ones, tens under tens. Start adding from the ones on the right.`,
        [...num(A, 1, col), ...num(B, 2, col), { r: 2, c: 0, t: '+', k: 'o' }, { k: 'l', r: 2, c: 0, c2: w - 1 }]);
      let carry = 0;
      for (let p = 0; p < L || carry; p++) {
        const f = [0, col(p), 3, col(p)];
        if (p >= L) { J.step(`There is nothing else to add in the ${PL[p]} place, so the carried ${carry} goes straight down into the answer.`, [{ r: 3, c: col(p), t: carry, k: 'a', fr: { r: 0, c: col(p) } }], f); break; }
        const terms = [p < A.length ? dig(A, p) : null, p < B.length ? dig(B, p) : null].filter(x => x !== null), s = terms.reduce((x, y) => x + y, 0) + carry;
        const sum = [...terms, ...(carry ? [`${carry} (carried)`] : [])].join(' + ');
        const cells = [{ r: 3, c: col(p), t: s % 10, k: 'a' }];
        let say = `${cap(PL[p])}: ${sum} = ${s}. `;
        if (s >= 10) { say += `That is ${Math.floor(s / 10)} ${PL[p + 1]} and ${s % 10} ${PL[p]}: write ${s % 10} and carry ${Math.floor(s / 10)} to the ${PL[p + 1]} column.`; cells.push({ r: 0, c: col(p + 1), t: Math.floor(s / 10), k: 'c', fr: { r: 3, c: col(p) } }); }
        else say += `Write ${s} in the ${PL[p]} place.`;
        J.step(say, cells, f);
        carry = Math.floor(s / 10);
      }
      J.step(`So ${a} + ${b} = ${a + b}.`, [], [3, 1, 3, w - 1]);
      return { w, rows: ['s', 'n', 'n', 'n'], steps: J.steps, answer: String(a + b) };
    },

    sub(a, b) {
      if (!ok(a, b)) return { error: 'Use whole numbers from 0 upwards.' };
      if (b > a) return { error: `${b} is bigger than ${a}. Put the bigger number on top.` };
      const A = String(a), B = String(b), R = String(a - b), L = A.length, w = L + 2, col = p => w - 1 - p, J = job();
      const cur = [...A].reverse().map(Number), row = cur.map(() => 2);
      J.step(`Write ${a} on top and ${b} underneath, ones under ones. Start subtracting from the ones on the right.`,
        [...num(A, 2, col), ...num(B, 3, col), { r: 3, c: 0, t: '−', k: 'o' }, { k: 'l', r: 3, c: 0, c2: w - 1 }]);
      for (let p = 0; p < L; p++) {
        const y = dig(B, p), f = [0, col(p), 4, col(p)];
        if (cur[p] < y) {
          let q = p + 1; while (cur[q] === 0) q++;
          const cells = [], old = cur[p], oq = cur[q];
          // Regrouping: cross out the shown value and write the new one in the small row above it.
          const change = (k, v) => { cells.push({ k: 'x', r: row[k], c: col(k) }); row[k]--; cells.push({ r: row[k], c: col(k), t: v, k: 'b' }); cur[k] = v; };
          change(q, oq - 1); for (let k = q - 1; k > p; k--) change(k, 9); change(p, old + 10);
          J.step(q === p + 1
            ? `${cap(PL[p])}: ${old} − ${y}? ${old} is less than ${y}, so regroup 1 ${ONE[q]} into 10 ${PL[p]}. The ${PL[q]} go from ${oq} to ${oq - 1}, and the ${PL[p]} become ${old + 10}.`
            : `${cap(PL[p])}: ${old} is less than ${y}, but there are no ${PL[p + 1]} to regroup, so go to the ${PL[q]}: regroup 1 ${ONE[q]}, so ${oq} becomes ${oq - 1}. Each 0 on the way becomes 10, then passes 1 on, so it shows 9. The ${PL[p]} become ${old + 10}.`, cells, f);
        }
        const d = cur[p] - y;
        let say = p < B.length ? `${cap(PL[p])}: ${cur[p]} − ${y} = ${d}.` : `${cap(PL[p])}: nothing to take away, so ${cur[p]} comes straight down.`;
        if (p >= R.length) say += ' It is a 0 at the front of the answer, so we do not write it.';
        J.step(say, p < R.length ? [{ r: 4, c: col(p), t: d, k: 'a' }] : [], f);
      }
      J.step(`So ${a} − ${b} = ${a - b}. Check by adding back: ${a - b} + ${b} = ${a}.`, [], [4, 1, 4, w - 1]);
      return { w, rows: ['s', 's', 'n', 'n', 'n'], steps: J.steps, answer: R };
    },

    mul(a, b) {
      if (!ok(a, b)) return { error: 'Use whole numbers from 0 upwards.' };
      const A = String(a), B = String(b), P = String(a * b), w = Math.max(P.length, A.length, B.length) + 1, col = p => w - 1 - p, J = job();
      const rows = ['n', 'n'];
      J.step(`Write ${a} on top and ${b} underneath, ones under ones.${b < 10 ? ' Multiply each digit of ' + a + ' by ' + b + ', starting with the ones.' : ''}`,
        [...num(A, 0, col), ...num(B, 1, col), { r: 1, c: 0, t: '×', k: 'o' }, { k: 'l', r: 1, c: 0, c2: w - 1 }]);
      if (!a || !b) {
        rows.push('n');
        J.step(`Anything multiplied by 0 is 0, so ${a} × ${b} = 0.`, [{ r: 2, c: col(0), t: 0, k: 'a' }], [2, col(0), 2, col(0)]);
        return { w, rows, steps: J.steps, answer: '0' };
      }
      const used = [...B].filter(d => d !== '0').length, parts = [];
      // One row: a × e × 10^i, carries in the small row above it.
      const part = (e, i, kind) => {
        const rc = rows.push('s') - 1, rp = rows.push('n') - 1, cells0 = [];
        if (b >= 10) {
          let say = `Multiply ${a} by the ${PL[i]} digit of ${b}, which is ${e}${i ? ` (worth ${e * 10 ** i})` : ''}.`;
          if (i) { say += ` First write ${i === 1 ? 'a 0' : i + ' 0s'} as a placeholder, because multiplying by ${ONE[i]}s moves every digit ${i} place${i > 1 ? 's' : ''} left.`; for (let z = 0; z < i; z++) cells0.push({ r: rp, c: col(z), t: 0, k: kind === 'a' ? 'a' : 'z' }); }
          J.step(say, cells0, [rp, col(i - 1 < 0 ? 0 : i - 1), rp, col(0)]);
        }
        let carry = 0;
        for (let p = 0; p < A.length; p++) {
          const d = dig(A, p), m = d * e + carry, at = p + i, last = p === A.length - 1, f = [0, col(at), rp, col(at)];
          let say = `${cap(PL[p])} digit: ${d} × ${e} = ${d * e}${carry ? `, plus the carried ${carry} makes ${m}` : ''}. `;
          const cells = [{ r: rp, c: col(at), t: m % 10, k: kind }];
          if (last) { if (m >= 10) cells.push({ r: rp, c: col(at + 1), t: Math.floor(m / 10), k: kind }); say += m >= 10 ? `It is the last digit, so write all of ${m}.` : `Write ${m}.`; }
          else if (m >= 10) { say += `Write ${m % 10} and carry ${Math.floor(m / 10)} to the next column.`; cells.push({ r: rc, c: col(at + 1), t: Math.floor(m / 10), k: 'c', fr: { r: rp, c: col(at) } }); }
          else say += `Write ${m}.`;
          J.step(say, cells, f);
          carry = Math.floor(m / 10);
        }
        parts.push(String(a * e) + '0'.repeat(i));
      };
      if (b < 10) part(b, 0, 'a');
      else for (let i = 0; i < B.length; i++) {
        const e = dig(B, i);
        if (e) part(e, i, used === 1 ? 'a' : 'p');
        else J.step(`The ${PL[i]} digit of ${b} is 0, and ${a} × 0 = 0, so there is no row to write for it.`);
      }
      if (parts.length > 1) {
        const last = rows.length - 1, rc = rows.push('s') - 1, rs = rows.push('n') - 1;
        J.step(`Now add the ${parts.length} rows: ${parts.join(' + ')}.`, [{ r: last, c: 0, t: '+', k: 'o' }, { k: 'l', r: last, c: 0, c2: w - 1 }]);
        let carry = 0;
        for (let p = 0; p < P.length; p++) {
          const terms = parts.filter(s => p < s.length).map(s => dig(s, p)), s = terms.reduce((x, y) => x + y, 0) + carry, f = [2, col(p), rs, col(p)];
          const cells = [{ r: rs, c: col(p), t: s % 10, k: 'a' }];
          const tt = [...terms, ...(carry ? [`${carry} (carried)`] : [])];
          let say = tt.length > 1 ? `${cap(PL[p])}: ${tt.join(' + ')} = ${s}. ` : `${cap(PL[p])}: only ${s} here. `;
          if (p === P.length - 1) { if (s >= 10) cells.push({ r: rs, c: col(p + 1), t: Math.floor(s / 10), k: 'a' }); say += `Write ${s}.`; }
          else if (s >= 10) { say += `Write ${s % 10}, carry ${Math.floor(s / 10)}.`; cells.push({ r: rc, c: col(p + 1), t: Math.floor(s / 10), k: 'c', fr: { r: rs, c: col(p) } }); }
          else say += `Write ${s}.`;
          J.step(say, cells, f);
          carry = Math.floor(s / 10);
          if (s >= 10 && p === P.length - 1) break;
        }
      }
      J.step(`So ${a} × ${b} = ${a * b}.`, [], [rows.length - 1, 1, rows.length - 1, w - 1]);
      return { w, rows, steps: J.steps, answer: P };
    },

    div(a, b) {
      if (!ok(a, b)) return { error: 'Use whole numbers from 0 upwards.' };
      if (b === 0) return { error: 'You cannot divide by 0: no number of 0s ever makes ' + a + '.' };
      const A = String(a), B = String(b), la = A.length, lb = B.length, w = lb + la + 4, J = job(), rows = ['n', 'n'], Q = Math.floor(a / b), rem = a % b;
      const at = j => lb + 1 + j, right = (S, r, cj, k) => [...String(S)].map((d, i, s) => ({ r, c: cj - s.length + 1 + i, t: d, k }));
      J.step(`Write ${a} inside the bracket and ${b} outside. Work from the left, one digit at a time: Divide, Multiply, Subtract, Bring down.`,
        [...right(B, 1, lb - 1, 'n'), { k: 'br', r: 1, c: lb, c2: at(la - 1) }, ...right(A, 1, at(la - 1), 'n')]);
      let cur = 0, r = 1, started = false;
      const c0 = at(0);
      for (let j = 0; j < la; j++) {
        const d = +A[j], cj = at(j);
        cur = cur * 10 + d;
        if (started) { while (rows.length <= r) rows.push('n'); J.step(`Bring down the next digit, ${d}. Now we have ${cur}.`, [{ r, c: cj, t: d, k: 'n', fr: { r: 1, c: cj } }], [1, cj, r, cj]); }
        if (!started && cur < b && j < la - 1) { J.step(`${b} does not go into ${cur}, because ${cur} is less than ${b}. So use the next digit too: look at ${cur * 10 + +A[j + 1]}.`, [], [1, c0, 1, cj + 1]); continue; }
        started = true;
        const q = Math.floor(cur / b), m = q * b, len = String(cur).length, f = [r, Math.max(c0, cj - len + 1), r, cj];
        if (!q) { J.step(`Divide: ${b} goes into ${cur} zero times${cur ? `, because ${cur} is less than ${b}` : ''}. Write 0 above the ${d}.`, [{ r: 0, c: cj, t: 0, k: 'q' }], [0, cj, r, cj]); continue; }
        J.step(`Divide: ${cur} ÷ ${b} = ${q}${cur - m ? ` remainder ${cur - m}` : ''}${q < 9 ? ` (${q} × ${b} = ${m}, but ${q + 1} × ${b} = ${m + b} is too big)` : ''}. Write ${q} above the ${d}.`, [{ r: 0, c: cj, t: q, k: 'q' }], [0, cj, r, cj]);
        rows.push('n');
        J.step(`Multiply: ${q} × ${b} = ${m}. Write ${m} under ${cur}.`, [...right(m, r + 1, cj, 'p'), { k: 'l', r: r + 1, c: cj - Math.max(len, String(m).length) + 1, c2: cj }], [r, f[1], r + 1, cj]);
        const left = cur - m; r += 2; rows.push('n');
        J.step(`Subtract: ${cur} − ${m} = ${left}.${!left && j < la - 1 ? ' Nothing is left over, so there is nothing to write yet.' : ''}`, left || j === la - 1 ? right(left, r, cj, 'd') : [], [r - 2, f[1], r, cj]);
        cur = left;
      }
      while (rows.length > r + 1) rows.pop();
      J.step(`No more digits to bring down. ${a} ÷ ${b} = ${Q}${rem ? ` remainder ${rem}` : ''}. Check: ${Q} × ${b}${rem ? ` + ${rem}` : ''} = ${a}.`,
        rem ? [{ r: 0, c: at(la - 1) + 1, t: 'r ' + rem, k: 'r' }] : [], [0, at(0), 0, at(la - 1) + (rem ? 2 : 0)]);
      return { w, rows, steps: J.steps, answer: Q + (rem ? ' r ' + rem : '') };
    },

    // The digits a worked calculation finally shows in cells of kind k (e.g. 'a' answer row, 'q' quotient).
    read(res, k = 'a') {
      const cells = res.steps.flatMap(s => s.cells).filter(c => c.k === k), rr = Math.max(...cells.map(c => c.r));
      return cells.filter(c => c.r === rr).sort((x, y) => x.c - y.c).map(c => c.t).join('');
    }
  };

  const OPS = { add: ['+', 'Addition'], sub: ['−', 'Subtraction'], mul: ['×', 'Multiplication'], div: ['÷', 'Long division'] };
  // A question for op o at lv 1 Easy, 2 Medium (today's), 3 Hard: {a, b, ans, t, why?}. a o b is what "step by step" works out.
  const sp = n => n.toLocaleString('en-GB').replace(/,/g, ' ');
  TT.col.makeQ = (o, lv = 2) => {
    const r = TT.rint;
    let a, b;
    if (lv === 3) { const i = r(0, TT.col.hard[o].length - 1); return { ...TT.col.hard[o][i](), kind: i }; }
    if (lv === 1) {
      if (o === 'add') { a = r(10, 99); b = r(10, 99); }
      else if (o === 'sub') { a = r(20, 99); b = r(10, a - 1); }
      else if (o === 'mul') { a = r(11, 49); b = r(2, 5); }
      else { b = r(2, 5); a = b * r(3, 19); }
    } else {
      if (o === 'add') { a = r(100, 9999); b = r(100, 9999); }
      else if (o === 'sub') { a = r(1000, 9999); b = r(100, a - 1); if (Math.random() < .4) a = Math.floor(a / 100) * 100 + r(0, 3); if (b > a) b = r(1, a); }
      else if (o === 'mul') { a = r(12, 999); b = Math.random() < .5 ? r(2, 9) : r(11, 99); }
      else { b = r(2, 9); a = r(100, 9999); }
    }
    return { a, b, ans: TT.col[o](a, b).answer, t: `Work out ${a} ${OPS[o][0]} ${b}${o === 'div' ? ' (give any remainder, e.g. 42 r 3)' : ''}.` };
  };
  // Hard kinds (top of P6) from explicit numbers.
  TT.col.hardQ = {
    calc: (o, a, b) => ({ a, b, ans: TT.col[o](a, b).answer, t: `Work out ${sp(a)} ${OPS[o][0]} ${sp(b)}${o === 'div' ? ' (give any remainder, e.g. 42 r 3)' : ''}.` }),
    total: (a, b) => ({ a, b, ans: String(a + b), t: `A stadium sold ${sp(a)} tickets on Saturday and ${sp(b)} tickets on Sunday. How many tickets were sold altogether?`, why: `${sp(a)} + ${sp(b)} = ${sp(a + b)}` }),
    more: (a, b) => ({ a, b, ans: String(a - b), t: `A library has ${sp(a)} books. ${sp(b)} of them are lent out. How many books are still in the library?`, why: `${sp(a)} − ${sp(b)} = ${sp(a - b)}` }),
    boxes: (a, b) => ({ a, b, ans: String(a * b), t: `A box holds ${b} pens. How many pens are there in ${sp(a)} boxes?`, why: `${sp(a)} × ${b} = ${sp(a * b)}` }),
    buses: (a, b) => ({ a, b, ans: String(Math.ceil(a / b)), t: `${sp(a)} pupils go on a trip. Each bus takes ${b} pupils. What is the smallest number of buses needed?`, why: `${sp(a)} ÷ ${b} = ${Math.floor(a / b)} r ${a % b}. The ${a % b} pupil${a % b === 1 ? '' : 's'} left over need${a % b === 1 ? 's' : ''} one more bus: ${Math.ceil(a / b)}` }),
    packs: (a, b) => ({ a, b, ans: String(Math.floor(a / b)), t: `A baker has ${sp(a)} eggs and packs them in trays of ${b}. How many full trays can she make?`, why: `${sp(a)} ÷ ${b} = ${Math.floor(a / b)} r ${a % b}. Only full trays count: ${Math.floor(a / b)}` })
  };
  {
    const r = TT.rint, H = TT.col.hardQ, zeros = () => r(1, 9) * 10000 + r(0, 9) * 10 * (Math.random() < .5 ? 0 : 1) + r(0, 9);
    TT.col.hard = {
      add: [() => H.calc('add', r(10000, 99999), r(1000, 99999)), () => H.total(r(10000, 60000), r(10000, 60000))],
      sub: [() => { const a = zeros(); return H.calc('sub', a, r(1000, a - 1)); }, () => { const a = r(20000, 90000); return H.more(a, r(5000, a - 1000)); }],
      mul: [() => H.calc('mul', r(1000, 9999), r(11, 99)), () => H.boxes(r(105, 999), r(12, 48))],
      div: [() => { const b = r(3, 9); return H.calc('div', b * (r(1, 9) * 1000 + r(0, 9)) + r(0, b - 1), b); },
        () => { const b = r(6, 9); let a; do a = r(150, 900); while (a % b === 0); return H.buses(a, b); },
        () => { const b = r(6, 9); let a; do a = r(200, 999); while (a % b === 0); return H.packs(a, b); }]
    };
  }
  // Printable worksheet: the same questions, already plain text; word problems get their unit and working.
  TT.qmakers.columns = {
    make(lv) {
      const q = TT.col.makeQ(TT.pick(['add', 'sub', 'mul', 'div']), lv), m = q.why && q.t.match(/How many (?:full )?(\w+)|number of (\w+)/);
      return { q: q.t, a: q.ans + (m ? ' ' + (m[1] || m[2]) : '') + (q.why ? ` — ${q.why}` : '') };
    }
  };
  // {ok, msg, show}: show = offer the worked steps.
  TT.col.checkQ = (q, rawIn, o) => {
    const raw = String(rawIn).trim().toLowerCase().replace(/,/g, '').replace(/\s+/g, ' ').replace(/\s*(r|rem|remainder)\s*/, ' r ').trim();
    const ok = [raw, raw.replace(/(\d) (?=\d)/g, '$1')].some(x => x === q.ans || (o === 'div' && x === q.ans + ' r 0'));
    return { ok, show: !ok && !!raw, msg: ok ? (q.why ? `Correct! ${q.why}.` : `Correct! ${q.a} ${OPS[o][0]} ${q.b} = ${q.ans.replace(' r ', ' remainder ')}.`) : raw ? 'Not yet. Check each column, or press the button below to see it worked out.' : 'Type your answer first.' };
  };
  const START = { add: [4785, 2638], sub: [5003, 2678], mul: [347, 26], div: [2975, 7] };
  const LIM = { add: [9999999, 9999999], sub: [9999999, 9999999], mul: [99999, 999], div: [999999, 99] };
  const COL = { n: '#16181f', o: '#3653d4', a: '#0b7a4b', c: '#d6336c', b: '#d6336c', p: '#3653d4', z: '#9aa1b2', q: '#5f3dc4', d: '#5f3dc4', r: '#5f3dc4' };

  TT.tools.columns = {
    name: 'Column methods', subject: 'Maths', level: 'P2–P6',
    blurb: 'Step through column addition, subtraction with regrouping, short and long multiplication and long division, with every carry and borrow explained.',
    mount(el) {
      const st = { op: 'add', a: 4785, b: 2638, k: 0, res: null, play: null };
      let q = null;
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.innerHTML = `
      <style>
        .co-box{background:#fff;border:1px solid var(--line);border-radius:16px;padding:12px;box-shadow:0 6px 18px rgba(22,24,31,.07)}
        .co-box svg{width:100%;display:block;margin:auto;font-variant-numeric:tabular-nums}
        .co-in{display:flex;flex-wrap:wrap;gap:10px;align-items:end;margin:12px 0}
        .co-in label{display:block;font-size:14px;margin:0 0 2px}
        .co-in input{width:120px!important;font-size:22px!important;text-align:right}
        .co-in .co-op{font:600 30px Fredoka,sans-serif;padding-bottom:6px;color:#3653d4}
        .co-say{font-size:clamp(17px,1.8vw,20px);line-height:1.45;min-height:3em;border-left:6px solid #3653d4;background:var(--soft);border-radius:0 12px 12px 0;padding:10px 14px;margin:0}
        .co-n{font:600 13px system-ui,sans-serif;color:#4b5163;letter-spacing:.04em;text-transform:uppercase;margin:0 0 6px}
        .co-bar{height:6px;border-radius:3px;background:var(--line);overflow:hidden;margin:8px 0 12px}.co-bar i{display:block;height:100%;background:linear-gradient(90deg,#3653d4,#5f3dc4);transition:width .4s}
        .co-hist{max-height:260px;overflow:auto;font-size:15px}.co-hist li{color:#4b5163}.co-hist li:last-child{color:var(--ink);font-weight:600}
        .co-i{opacity:0;transform:translate(var(--dx,0px),var(--dy,-16px));transition:opacity .35s ease,transform .55s cubic-bezier(.2,.9,.25,1.15)}
        .co-i.on{opacity:1;transform:none}
        .co-i.old{opacity:.38}
        .co-d{stroke-dasharray:100;stroke-dashoffset:100;transition:stroke-dashoffset .5s ease}.co-d.on{stroke-dashoffset:0}
        .co-f{transition:x .4s ease,y .4s ease,width .4s ease,height .4s ease,opacity .3s}
        @media (prefers-reduced-motion:reduce){.co-i,.co-d,.co-f,.co-bar i{transition:none}}
      </style>
      <div class="seg" id="co-m" role="group" aria-label="Method">${Object.entries(OPS).map(([k, v]) => `<button data-m="${k}">${v[1]}</button>`).join('')}</div>
      <div class="split" style="margin-top:12px">
        <div>
          <div class="co-in">
            <span><label for="co-a">First number</label><input id="co-a" type="number" inputmode="numeric" min="0"></span>
            <span class="co-op" id="co-sym">+</span>
            <span><label for="co-b">Second number</label><input id="co-b" type="number" inputmode="numeric" min="0"></span>
          </div>
          <div class="co-box"><div id="co-pic" role="img" aria-label="Column working"></div></div>
          <div class="row" style="margin-top:12px">
            <button id="co-back" aria-label="Previous step">◀ Back</button>
            <button class="pri" id="co-next">Next step ▶</button>
            <button id="co-play">Play</button>
            <button id="co-all">Show all</button>
            <button id="co-reset">Start again</button>
          </div>
        </div>
        <div class="panel">
          <p class="co-n" id="co-cnt"></p>
          <p class="co-say" id="co-say" aria-live="polite"></p>
          <div class="co-bar"><i id="co-prog"></i></div>
          <ol class="steps co-hist" id="co-hist"></ol>
          <div class="card">
            <b>Challenge</b>
            <p id="co-q">Press New question.</p>
            <div class="row"><label for="co-ans" style="margin:0">Answer</label><input id="co-ans" inputmode="numeric" placeholder="e.g. 425 or 42 r 3" style="width:150px"><button id="co-chk">Check</button><button class="pri" id="co-new">New question</button>${TT.levelSel('co')}</div>
            <p id="co-r" aria-live="polite"></p>
            <button id="co-show" hidden>Work it out step by step</button>
          </div>
        </div>
      </div>`;
      const $ = id => el.querySelector('#' + id);
      const CW = 44, H = { n: 54, s: 28 }, PAD = 12;
      const stop = () => { clearTimeout(st.play); st.play = null; $('co-play').textContent = 'Play'; };

      const build = () => {
        stop();
        const res = TT.col[st.op](st.a, st.b);
        st.res = res; st.k = 0;
        el.querySelectorAll('#co-m button').forEach(x => x.setAttribute('aria-pressed', x.dataset.m === st.op));
        $('co-sym').textContent = OPS[st.op][0];
        if (res.error) { $('co-pic').innerHTML = `<p class="bad" style="padding:20px">${TT.esc(res.error)}</p>`; $('co-say').textContent = res.error; $('co-hist').innerHTML = ''; $('co-cnt').textContent = ''; return; }
        const ys = [PAD]; res.rows.forEach(k => ys.push(ys[ys.length - 1] + H[k]));
        const X = c => PAD + c * CW, cx = c => X(c) + CW / 2, W = PAD * 2 + res.w * CW + (st.op === 'div' ? CW : 0), HT = ys[ys.length - 1] + PAD;
        // Index the text cells so a strike can dim what it crosses out.
        const items = [];
        res.steps.forEach((s, i) => s.cells.forEach(c => items.push({ ...c, s: i })));
        let h = `<defs><linearGradient id="co-gf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8edff"/><stop offset="1" stop-color="#d7defc"/></linearGradient>
          <filter id="co-sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#3653d4" flood-opacity=".18"/></filter></defs>
          <rect id="co-focus" class="co-f" rx="10" fill="url(#co-gf)" filter="url(#co-sh)" opacity="0"/>`;
        // Faint place-value guides.
        for (let c = 0; c < res.w; c++) h += `<line x1="${X(c) + CW}" y1="${PAD}" x2="${X(c) + CW}" y2="${HT - PAD}" stroke="#eef0f5" stroke-width="1"/>`;
        items.forEach((c, i) => {
          if (c.k === 'x') {
            const t = items.slice(0, i).reverse().find(d => d.r === c.r && d.c === c.c && 'nb'.includes(d.k));
            if (t) t.xs = c.s;
          }
        });
        items.forEach(c => {
          const small = res.rows[c.r] === 's', y0 = ys[c.r], y1 = ys[c.r + 1];
          if (c.k === 'l') return h += `<line class="co-d" data-s="${c.s}" pathLength="100" x1="${X(c.c) + 4}" y1="${y1 - 3}" x2="${X(c.c2) + CW - 4}" y2="${y1 - 3}" stroke="#16181f" stroke-width="2.5" stroke-linecap="round"/>`;
          if (c.k === 'br') return h += `<path class="co-d" data-s="${c.s}" pathLength="100" d="M${X(c.c) + 10} ${y1 - 2}Q${X(c.c) + 26} ${(y0 + y1) / 2} ${X(c.c) + 12} ${y0 + 2}H${X(c.c2) + CW + 6}" fill="none" stroke="#16181f" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`;
          if (c.k === 'x') return h += `<line class="co-d" data-s="${c.s}" pathLength="100" x1="${cx(c.c) - (small ? 9 : 13)}" y1="${y1 - (small ? 5 : 10)}" x2="${cx(c.c) + (small ? 9 : 13)}" y2="${y0 + (small ? 5 : 10)}" stroke="#d6336c" stroke-width="2.5" stroke-linecap="round"/>`;
          let dx = 0, dy = -16;
          if (c.fr) { dx = cx(c.fr.c) - cx(c.c); dy = (ys[c.fr.r] + ys[c.fr.r + 1]) / 2 - (y0 + y1) / 2; }
          const size = small ? 19 : c.k === 'z' ? 28 : 32, base = small ? y1 - 7 : y1 - 15, colr = COL[c.k] || '#16181f';
          const anchor = c.k === 'r' ? `x="${X(c.c) + 10}" text-anchor="start"` : `x="${cx(c.c)}" text-anchor="middle"`;
          h += `<text class="co-i" data-s="${c.s}"${c.xs != null ? ` data-x="${c.xs}"` : ''} style="--dx:${dx}px;--dy:${dy}px" ${anchor} y="${base}" font-size="${size}" font-weight="${'aqc'.includes(c.k) ? 700 : 600}" fill="${colr}" font-family="Fredoka,system-ui,sans-serif">${TT.esc(c.t)}</text>`;
        });
        $('co-pic').innerHTML = `<svg viewBox="0 0 ${W} ${HT}" style="max-width:${Math.round(W * 1.25)}px">${h}</svg>`;
        st.geo = { X, ys };
        show();
      };

      const show = () => {
        const res = st.res; if (!res || res.error) return;
        const k = st.k, n = res.steps.length, s = res.steps[k];
        el.querySelectorAll('#co-pic [data-s]').forEach(e => {
          e.classList.toggle('on', +e.dataset.s <= k);
          if (e.dataset.x != null) e.classList.toggle('old', +e.dataset.x <= k);
        });
        const fr = $('co-focus'), { X, ys } = st.geo;
        if (s.f) {
          const [r0, c0, r1, c1] = s.f, g = { x: X(c0) + 2, y: ys[r0] + 1, width: X(c1) - X(c0) + CW - 4, height: ys[r1 + 1] - ys[r0] - 2 };
          Object.entries(g).forEach(([a, v]) => { fr.setAttribute(a, v); fr.style[a] = v + 'px'; });
          fr.setAttribute('opacity', 1);
        } else fr.setAttribute('opacity', 0);
        $('co-cnt').textContent = `Step ${k + 1} of ${n}`;
        $('co-say').textContent = s.say;
        $('co-prog').style.width = (k + 1) / n * 100 + '%';
        $('co-hist').innerHTML = res.steps.slice(0, k + 1).map(x => `<li>${TT.esc(x.say)}</li>`).join('');
        $('co-hist').scrollTop = 1e6;
        $('co-next').disabled = k >= n - 1; $('co-back').disabled = k === 0;
      };
      const go = d => { if (!st.res || st.res.error) return; st.k = Math.max(0, Math.min(st.res.steps.length - 1, st.k + d)); show(); };
      const tick = () => {
        if (!el.isConnected || !st.res || st.res.error) return stop();
        if (st.k >= st.res.steps.length - 1) return stop();
        go(1); st.play = setTimeout(tick, still ? 2200 : 1700);
      };

      const sync = () => { $('co-a').value = st.a; $('co-b').value = st.b; };
      const read = () => {
        const a = Math.round(+$('co-a').value), b = Math.round(+$('co-b').value), [ma, mb] = LIM[st.op];
        if ($('co-a').value === '' || $('co-b').value === '' || !Number.isFinite(a) || !Number.isFinite(b)) return;
        if (a < 0 || b < 0 || a > ma || b > mb) { stop(); st.res = { error: `For ${OPS[st.op][1].toLowerCase()}, use whole numbers up to ${ma.toLocaleString('en-SG')} and ${mb.toLocaleString('en-SG')}.` }; $('co-pic').innerHTML = `<p class="bad" style="padding:20px">${TT.esc(st.res.error)}</p>`; $('co-say').textContent = ''; return; }
        st.a = a; st.b = b; build();
      };
      $('co-a').oninput = read; $('co-b').oninput = read;
      el.querySelectorAll('#co-m button').forEach(x => x.onclick = () => { st.op = x.dataset.m; [st.a, st.b] = START[st.op]; sync(); build(); q = null; $('co-q').textContent = 'Press New question.'; $('co-r').textContent = ''; $('co-show').hidden = true; });
      $('co-next').onclick = () => { stop(); go(1); };
      $('co-back').onclick = () => { stop(); go(-1); };
      $('co-all').onclick = () => { stop(); if (st.res && !st.res.error) { st.k = st.res.steps.length - 1; show(); } };
      $('co-reset').onclick = () => { stop(); st.k = 0; show(); };
      $('co-play').onclick = () => {
        if (st.play) return stop();
        if (st.res && !st.res.error && st.k >= st.res.steps.length - 1) { st.k = 0; show(); }
        $('co-play').textContent = 'Pause'; st.play = setTimeout(tick, 600);
      };

      $('co-new').onclick = () => {
        q = TT.col.makeQ(st.op, TT.level('co'));
        $('co-q').textContent = q.t;
        $('co-ans').value = ''; $('co-r').textContent = ''; $('co-show').hidden = true;
      };
      $('co-chk').onclick = () => {
        if (!q) return;
        const res = TT.col.checkQ(q, $('co-ans').value, st.op);
        $('co-r').className = res.ok ? 'ok' : 'bad'; $('co-r').textContent = res.msg;
        $('co-show').hidden = !res.show;
      };
      $('co-show').onclick = () => { if (!q) return; st.a = q.a; st.b = q.b; sync(); build(); $('co-show').hidden = true; };
      sync(); build();
    }
  };
})(globalThis.TT = globalThis.TT || {});
