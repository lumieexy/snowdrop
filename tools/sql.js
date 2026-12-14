(TT => {
  // ---- Pure logic: a small SQL engine (SQLite-like) over three built-in tables. No libraries, no eval. ----
  const SCHEMA = {
    Class: { cols: [['ClassID', 'text'], ['Tutor', 'text'], ['Room', 'text']], pk: ['ClassID'], fk: {} },
    Student: { cols: [['StudentID', 'int'], ['Name', 'text'], ['ClassID', 'text']], pk: ['StudentID'], fk: { ClassID: ['Class', 'ClassID'] } },
    Result: { cols: [['StudentID', 'int'], ['Subject', 'text'], ['Mark', 'int']], pk: ['StudentID', 'Subject'], fk: { StudentID: ['Student', 'StudentID'] } },
  };
  const rows = (cols, data) => data.map(r => Object.fromEntries(cols.map((c, i) => [c, r[i]])));
  const BASE = {
    Class: rows(['ClassID', 'Tutor', 'Room'], [['C1', 'Mr Tan', 'B201'], ['C2', 'Ms Lim', 'B202'], ['C3', 'Mdm Wong', 'C105']]),
    Student: rows(['StudentID', 'Name', 'ClassID'], [[1, 'Aisha', 'C1'], [2, 'Ben', 'C1'], [3, 'Chloe', 'C2'], [4, 'Daniel', 'C2'], [5, 'Farah', 'C3'], [6, 'Gopal', 'C3'], [7, 'Hui Min', 'C1']]),
    Result: rows(['StudentID', 'Subject', 'Mark'], [[1, 'Computing', 78], [1, 'Maths', 85], [2, 'Computing', 64], [2, 'Maths', 59], [2, 'Physics', 71], [3, 'Computing', 91], [3, 'Maths', 88],
      [4, 'Computing', 55], [4, 'Physics', 62], [5, 'Computing', 82], [5, 'Maths', 74], [5, 'Physics', 80], [6, 'Maths', 45], [7, 'Computing', 70], [7, 'Physics', 90]]),
  };
  const KW = new Set('SELECT DISTINCT FROM WHERE AND OR NOT LIKE IS NULL ORDER BY ASC DESC GROUP HAVING JOIN INNER LEFT RIGHT OUTER ON AS INSERT INTO VALUES UPDATE SET DELETE'.split(' '));
  const AGG = new Set(['COUNT', 'SUM', 'AVG', 'MIN', 'MAX']);
  const fail = m => { throw new Error(m); };

  const tokenize = src => {
    const out = []; let i = 0;
    while (i < src.length) {
      const c = src[i], s = i;
      if (/\s/.test(c)) { i++; continue; }
      if (c === "'" || c === '"' || c === '‘' || c === '“') {
        const q = c === '‘' ? '’' : c === '“' ? '”' : c; let v = ''; i++;
        for (;;) {
          if (i >= src.length) fail(`The text starting ${src.slice(s, s + 12)}… is never closed. Add the closing ${q}.`);
          if (src[i] === q) { if (src[i + 1] === q) { v += q; i += 2; continue; } i++; break; }
          v += src[i++];
        }
        out.push({ t: 'str', v, s, e: i }); continue;
      }
      let m = /^\d+(\.\d+)?/.exec(src.slice(i));
      if (m) { i += m[0].length; out.push({ t: 'num', v: +m[0], s, e: i }); continue; }
      m = /^[A-Za-z_][A-Za-z0-9_]*/.exec(src.slice(i));
      if (m) { i += m[0].length; out.push({ t: 'id', v: m[0], u: m[0].toUpperCase(), s, e: i }); continue; }
      if (src.startsWith('==', i)) fail('SQL compares with a single =, not ==.');
      m = /^(<>|!=|<=|>=|[=<>,().*;+\-/])/.exec(src.slice(i));
      if (m) { i += m[0].length; out.push({ t: 'sym', v: m[0], s, e: i }); continue; }
      fail(`I don't understand the character "${c}".`);
    }
    return out;
  };

  // Recursive-descent parser. Returns a list of statements.
  const parse = src => {
    const tk = tokenize(src); let i = 0;
    const peek = (o = 0) => tk[i + o], kw = (k, o = 0) => peek(o)?.t === 'id' && peek(o).u === k, sym = (v, o = 0) => peek(o)?.t === 'sym' && peek(o).v === v;
    const what = t => t ? (t.t === 'str' ? `'${t.v}'` : String(t.v)) : 'the end';
    const need = k => { if (!kw(k)) fail(`Expected ${k} but found ${what(peek())}.`); return tk[i++]; };
    const needSym = v => { if (!sym(v)) fail(`Expected "${v}" but found ${what(peek())}.`); return tk[i++]; };
    const name = what2 => { const t = peek(); if (t?.t !== 'id' || KW.has(t.u)) fail(`Expected ${what2} but found ${what(t)}.`); i++; return t.v; };
    const text = (a, b) => src.slice(tk[a].s, tk[b - 1].e);
    const expr = () => orE();
    const orE = () => { let a = andE(); while (kw('OR')) { i++; a = { k: 'or', a, b: andE() }; } return a; };
    const andE = () => { let a = notE(); while (kw('AND')) { i++; a = { k: 'and', a, b: notE() }; } return a; };
    const notE = () => kw('NOT') ? (i++, { k: 'not', a: notE() }) : cmp();
    const cmp = () => {
      const a = add();
      if (peek()?.t === 'sym' && ['=', '<>', '!=', '<', '>', '<=', '>='].includes(peek().v)) { const op = tk[i++].v; return { k: 'cmp', op: op === '!=' ? '<>' : op, a, b: add() }; }
      if (kw('LIKE') || (kw('NOT') && kw('LIKE', 1))) { const not = kw('NOT'); i += not ? 2 : 1; return { k: 'like', not, a, b: add() }; }
      if (kw('IS')) { i++; const not = kw('NOT') ? (i++, true) : false; need('NULL'); return { k: 'isnull', not, a }; }
      return a;
    };
    const add = () => { let a = mul(); while (sym('+') || sym('-')) { const op = tk[i++].v; a = { k: 'ar', op, a, b: mul() }; } return a; };
    const mul = () => { let a = un(); while (sym('*') || sym('/')) { const op = tk[i++].v; a = { k: 'ar', op, a, b: un() }; } return a; };
    const un = () => sym('-') ? (i++, { k: 'ar', op: '-', a: { k: 'lit', v: 0 }, b: un() }) : prim();
    const prim = () => {
      const t = peek();
      if (!t) fail('The statement stops too early. Something is missing at the end.');
      if (t.t === 'num' || t.t === 'str') { i++; return { k: 'lit', v: t.v }; }
      if (sym('(')) { i++; const e = expr(); needSym(')'); return e; }
      if (kw('NULL')) { i++; return { k: 'lit', v: null }; }
      if (t.t === 'id' && AGG.has(t.u) && sym('(', 1)) {
        i += 2; let arg = null, distinct = false;
        if (sym('*')) { if (t.u !== 'COUNT') fail(`${t.u}(*) is not allowed. Only COUNT(*) is; use ${t.u}(a column).`); i++; } else { if (kw('DISTINCT')) { i++; distinct = true; } arg = expr(); }
        needSym(')'); return { k: 'agg', f: t.u, arg, distinct };
      }
      if (t.t === 'id' && !KW.has(t.u)) {
        i++; if (sym('.')) { i++; return { k: 'col', t: t.v, c: name('a column name after the dot') }; }
        return { k: 'col', t: null, c: t.v };
      }
      fail(`I didn't expect ${what(t)} here.`);
    };
    const tableRef = () => { const tb = name('a table name'); let al = tb; if (kw('AS')) { i++; al = name('a short name after AS'); } else if (peek()?.t === 'id' && !KW.has(peek().u)) al = name(''); return { tb, al }; };
    const select = () => {
      need('SELECT'); const st = { k: 'select', items: [], from: [], distinct: false };
      if (kw('DISTINCT')) { i++; st.distinct = true; }
      do {
        if (sym('*')) { i++; st.items.push({ star: true }); continue; }
        if (peek()?.t === 'id' && sym('.', 1) && sym('*', 2)) { st.items.push({ star: peek().v }); i += 3; continue; }
        const a = i, e = expr(); let label = text(a, i);
        if (kw('AS')) { i++; label = peek()?.t === 'str' ? tk[i++].v : name('a column name after AS'); } else if (peek()?.t === 'id' && !KW.has(peek().u)) label = name('');
        st.items.push({ e, label });
      } while (sym(',') && ++i);
      if (!kw('FROM')) fail(peek() ? `Expected FROM or a comma but found ${what(peek())}. Put commas between columns.` : 'Every SELECT here needs FROM and a table name.');
      i++; st.from.push(tableRef());
      for (;;) {
        if (sym(',')) { i++; st.from.push(tableRef()); continue; }
        if (kw('LEFT') || kw('RIGHT') || kw('OUTER')) fail('Only INNER JOIN (plain JOIN) is in this playground.');
        if (kw('JOIN') || (kw('INNER') && kw('JOIN', 1))) { i += kw('INNER') ? 2 : 1; const r = tableRef(); if (!kw('ON')) fail(`JOIN ${r.tb} needs ON, e.g. ON Student.StudentID = Result.StudentID.`); i++; r.on = expr(); st.from.push(r); continue; }
        break;
      }
      if (kw('WHERE')) { i++; st.where = expr(); }
      if (kw('GROUP')) { i++; need('BY'); st.group = []; do st.group.push(expr()); while (sym(',') && ++i); }
      if (kw('HAVING')) { i++; st.having = expr(); }
      if (kw('ORDER')) { i++; need('BY'); st.order = []; do { const e = expr(); let desc = false; if (kw('DESC')) { i++; desc = true; } else if (kw('ASC')) i++; st.order.push({ e, desc }); } while (sym(',') && ++i); }
      return st;
    };
    const stmt = () => {
      if (kw('SELECT')) return select();
      if (kw('INSERT')) {
        i++; need('INTO'); const st = { k: 'insert', tb: name('a table name'), rows: [] };
        if (sym('(')) { i++; st.cols = []; do st.cols.push(name('a column name')); while (sym(',') && ++i); needSym(')'); }
        need('VALUES');
        do { needSym('('); const r = []; do r.push(expr()); while (sym(',') && ++i); needSym(')'); st.rows.push(r); } while (sym(',') && ++i);
        return st;
      }
      if (kw('UPDATE')) {
        i++; const st = { k: 'update', tb: name('a table name'), set: [] }; need('SET');
        do { const c = name('a column name'); needSym('='); st.set.push([c, expr()]); } while (sym(',') && ++i);
        if (kw('WHERE')) { i++; st.where = expr(); }
        return st;
      }
      if (kw('DELETE')) { i++; need('FROM'); const st = { k: 'delete', tb: name('a table name') }; if (kw('WHERE')) { i++; st.where = expr(); } return st; }
      fail(peek() ? `A statement must start with SELECT, INSERT, UPDATE or DELETE, not ${what(peek())}.` : 'Type a query first.');
    };
    const out = [];
    while (i < tk.length) {
      if (sym(';')) { i++; continue; }
      out.push(stmt());
      if (i < tk.length && !sym(';')) fail(`I didn't expect ${what(peek())} here. Check the order: SELECT … FROM … WHERE … GROUP BY … ORDER BY.`);
    }
    if (!out.length) fail('Type a query first.');
    return out;
  };

  // ---- Values and evaluation (rows are {alias: {Column: value}}) ----
  const isNum = v => typeof v === 'number' || (typeof v === 'string' && v.trim() !== '' && isFinite(v));
  const compare = (a, b) => isNum(a) && isNum(b) ? +a - +b : String(a) < String(b) ? -1 : String(a) > String(b) ? 1 : 0;
  const truth = v => v === null ? null : !!(isNum(v) ? +v : 0);
  const b01 = v => v === null ? null : v ? 1 : 0;
  const findTable = n => Object.keys(SCHEMA).find(t => t.toLowerCase() === String(n).toLowerCase()) || fail(`There is no table called ${n}. The tables are ${Object.keys(SCHEMA).join(', ')}.`);
  const findCol = (tb, c) => SCHEMA[tb].cols.find(x => x[0].toLowerCase() === c.toLowerCase())?.[0];
  // Fill in which source (alias) and canonical column name each column reference means.
  const resolve = (e, srcs, aggOk = true, inAgg = false) => {
    if (!e) return;
    if (e.k === 'col') {
      if (e.src) return;   // already resolved (SELECT * columns)
      if (e.t) {
        const s = srcs.find(s => s.al.toLowerCase() === e.t.toLowerCase()) || fail(`There is no table called ${e.t} in this query.`);
        e.src = s.al; e.col = findCol(s.tb, e.c) || fail(`Table ${s.tb} has no column called ${e.c}. Its columns are ${SCHEMA[s.tb].cols.map(c => c[0]).join(', ')}.`);
      } else {
        const hits = srcs.filter(s => findCol(s.tb, e.c));
        if (!hits.length) fail(`There is no column called ${e.c}. The columns here are ${[...new Set(srcs.flatMap(s => SCHEMA[s.tb].cols.map(c => c[0])))].join(', ')}.`);
        if (hits.length > 1) fail(`${e.c} is in more than one table (${hits.map(s => s.al).join(' and ')}). Write ${hits.map(s => s.al + '.' + findCol(s.tb, e.c)).join(' or ')}.`);
        e.src = hits[0].al; e.col = findCol(hits[0].tb, e.c);
      }
      return;
    }
    if (e.k === 'agg') {
      if (!aggOk) fail(`${e.f} cannot go in WHERE, ON or SET: they look at one row at a time. Use GROUP BY with HAVING instead.`);
      if (inAgg) fail(`You can't put one of COUNT, SUM, AVG, MIN, MAX inside another.`);
      return resolve(e.arg, srcs, aggOk, true);
    }
    ['a', 'b'].forEach(k => resolve(e[k], srcs, aggOk, inAgg));
  };
  const hasAgg = e => !!e && (e.k === 'agg' || hasAgg(e.a) || hasAgg(e.b));
  const bareCols = (e, out = []) => { if (!e || e.k === 'agg') return out; if (e.k === 'col') out.push(e); bareCols(e.a, out); bareCols(e.b, out); return out; };
  const ev = (e, row, grp) => {
    switch (e.k) {
      case 'lit': return e.v;
      case 'col': return row ? row[e.src][e.col] : null;
      case 'and': { const a = truth(ev(e.a, row, grp)), b = truth(ev(e.b, row, grp)); return a === false || b === false ? 0 : a === null || b === null ? null : 1; }
      case 'or': { const a = truth(ev(e.a, row, grp)), b = truth(ev(e.b, row, grp)); return a === true || b === true ? 1 : a === null || b === null ? null : 0; }
      case 'not': { const a = truth(ev(e.a, row, grp)); return a === null ? null : b01(!a); }
      case 'isnull': return b01((ev(e.a, row, grp) === null) !== e.not);
      case 'cmp': {
        const a = ev(e.a, row, grp), b = ev(e.b, row, grp); if (a === null || b === null) return null;
        const c = compare(a, b); return b01({ '=': c === 0, '<>': c !== 0, '<': c < 0, '>': c > 0, '<=': c <= 0, '>=': c >= 0 }[e.op]);
      }
      case 'like': {
        const a = ev(e.a, row, grp), p = ev(e.b, row, grp); if (a === null || p === null) return null;
        const re = new RegExp('^' + String(p).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%/g, '.*').replace(/_/g, '.') + '$', 'is');
        return b01(re.test(String(a)) !== e.not);
      }
      case 'ar': {
        const a = ev(e.a, row, grp), b = ev(e.b, row, grp); if (a === null || b === null) return null;
        if (!isNum(a) || !isNum(b)) fail(`You can only do ${e.op} with numbers, not text like '${isNum(a) ? b : a}'.`);
        if (e.op === '/' && +b === 0) return null;
        const r = { '+': +a + +b, '-': +a - +b, '*': +a * +b, '/': +a / +b }[e.op];
        return isFinite(r) ? r : fail('That number is too big to work with.');
      }
      case 'agg': {
        if (!grp) fail(`${e.f} needs a group of rows.`);
        let vs = e.arg ? grp.map(r => ev(e.arg, r)).filter(v => v !== null) : grp;
        if (e.distinct) vs = [...new Set(vs.map(v => JSON.stringify(v)))].map(v => JSON.parse(v));
        if (e.f === 'COUNT') return vs.length;
        if (!vs.length) return null;
        if (e.f === 'MIN' || e.f === 'MAX') return vs.reduce((m, v) => (compare(v, m) < 0) === (e.f === 'MIN') ? v : m);
        if (vs.some(v => !isNum(v))) fail(`${e.f} needs numbers, but it was given text such as '${vs.find(v => !isNum(v))}'.`);
        const s = vs.reduce((t, v) => t + +v, 0); return e.f === 'SUM' ? s : s / vs.length;
      }
    }
  };

  const runSelect = (db, st) => {
    const srcs = st.from.map(f => ({ ...f, tb: findTable(f.tb) }));
    srcs.forEach((s, j) => { if (srcs.findIndex(t => t.al.toLowerCase() === s.al.toLowerCase()) !== j) fail(`${s.al} is used twice. Give one of them a short name, e.g. FROM Student S1, Student S2.`); });
    srcs.forEach((s, j) => s.on && resolve(s.on, srcs.slice(0, j + 1), false));
    resolve(st.where, srcs, false); (st.group || []).forEach(e => resolve(e, srcs, false)); resolve(st.having, srcs);
    const items = st.items.flatMap(it => it.star ? (it.star === true ? srcs : [srcs.find(s => s.al.toLowerCase() === it.star.toLowerCase()) || fail(`There is no table called ${it.star} in this query.`)])
      .flatMap(s => SCHEMA[s.tb].cols.map(([c]) => ({ e: { k: 'col', src: s.al, col: c }, label: c, star: true }))) : [it]);
    items.forEach(it => resolve(it.e, srcs));
    const dup = new Set(items.filter((it, j) => items.findIndex(x => x.label === it.label) !== j).map(it => it.label));
    items.forEach(it => { if (it.star && dup.has(it.label)) it.label = it.e.src + '.' + it.label; });
    // FROM and JOIN: build every combination, keeping those that pass ON.
    let rs = [{}];
    srcs.forEach(s => { rs = rs.flatMap(r => db[s.tb].map(x => ({ ...r, [s.al]: x }))); if (s.on) rs = rs.filter(r => truth(ev(s.on, r))); });
    if (st.where) rs = rs.filter(r => truth(ev(st.where, r)));
    const grouped = !!st.group || !!st.having || items.some(it => hasAgg(it.e)) || (st.order || []).some(o => hasAgg(o.e));
    let out;
    if (grouped) {
      const key = c => c.src + '.' + c.col, gk = new Set((st.group || []).filter(e => e.k === 'col').map(key));
      items.forEach(it => bareCols(it.e).forEach(c => { if (!gk.has(key(c))) fail(st.group ? `${c.col} is not in GROUP BY, so each group could have many values of it. Add it to GROUP BY or wrap it in COUNT, SUM, AVG, MIN or MAX.` : `You mixed ${c.col} with COUNT/SUM/AVG/MIN/MAX. Those give one row, so add GROUP BY ${c.col}.`); }));
      const groups = new Map();
      if (!st.group) groups.set('', rs);
      else rs.forEach(r => { const k = JSON.stringify(st.group.map(e => ev(e, r))); groups.has(k) ? groups.get(k).push(r) : groups.set(k, [r]); });
      out = [...groups.values()].filter(g => !st.having || truth(ev(st.having, g[0] || null, g))).map(g => ({ v: items.map(it => ev(it.e, g[0] || null, g)), row: g[0] || null, grp: g }));
    } else out = rs.map(r => ({ v: items.map(it => ev(it.e, r)), row: r }));
    if (st.order) {
      const keys = st.order.map(o => {
        if (o.e.k === 'lit' && typeof o.e.v === 'number') { const n = o.e.v; if (n < 1 || n > items.length || n % 1) fail(`ORDER BY ${n}: there are only ${items.length} column(s).`); return { f: x => x.v[n - 1], desc: o.desc }; }
        const j = o.e.k === 'col' && !o.e.t ? items.findIndex(it => it.label.toLowerCase() === o.e.c.toLowerCase()) : -1;
        if (j >= 0) return { f: x => x.v[j], desc: o.desc };
        resolve(o.e, srcs); return { f: x => ev(o.e, x.row, x.grp), desc: o.desc };
      });
      out = out.map(x => ({ ...x, k: keys.map(k => k.f(x)) })).sort((a, b) => {
        for (let j = 0; j < keys.length; j++) {
          const p = a.k[j], q = b.k[j], c = p === q ? 0 : p === null ? -1 : q === null ? 1 : compare(p, q);
          if (c) return keys[j].desc ? -c : c;
        }
        return 0;
      });
    }
    let vals = out.map(x => x.v);
    if (st.distinct) { const seen = new Set(); vals = vals.filter(v => { const k = JSON.stringify(v); return !seen.has(k) && seen.add(k); }); }
    return { cols: items.map(it => it.label), rows: vals };
  };

  // Primary keys unique and not empty, types right, every foreign key points at a real row.
  const integrity = (db, op) => {
    for (const [tb, S] of Object.entries(SCHEMA)) {
      const seen = new Set();
      for (const r of db[tb]) {
        for (const [c, ty] of S.cols) if (ty === 'int' && r[c] !== null && !(isNum(r[c]) && +r[c] % 1 === 0)) return `${tb}.${c} must be a whole number, not '${r[c]}'.`;
        if (S.pk.some(c => r[c] === null)) return `${S.pk.join(' and ')} is the primary key of ${tb}, so it can't be NULL (empty).`;
        const k = JSON.stringify(S.pk.map(c => r[c]));
        if (seen.has(k)) return `${tb} already has a row with ${S.pk.map(c => `${c} = ${r[c]}`).join(' and ')}. A primary key must be unique.`;
        seen.add(k);
        for (const [c, [pt, pc]] of Object.entries(S.fk)) if (r[c] !== null && !db[pt].some(p => p[pc] === r[c]))
          return op === 'delete' || tb !== op ? `That would leave ${tb} rows with ${c} = ${r[c]} pointing at a ${pt} that doesn't exist (foreign key). Delete or change those ${tb} rows first.`
            : `${c} = ${r[c]} is a foreign key, but there is no ${pt} with ${pc} = ${r[c]}. Add that ${pt} first.`;
      }
    }
    return '';
  };
  const fix = (tb, c, v) => v === null ? null : SCHEMA[tb].cols.find(x => x[0] === c)[1] === 'int' ? (isNum(v) ? +v : v) : String(v);
  const clone = db => JSON.parse(JSON.stringify(db));
  const run1 = (db, st) => {
    if (st.k === 'select') return runSelect(db, st);
    const tb = findTable(st.tb), w = clone(db), src = [{ tb, al: tb }];
    const where = st.where && (resolve(st.where, src, false), r => truth(ev(st.where, { [tb]: r })));
    let n = 0, msg;
    if (st.k === 'insert') {
      const cols = (st.cols || SCHEMA[tb].cols.map(c => c[0])).map(c => findCol(tb, c) || fail(`Table ${tb} has no column called ${c}.`));
      st.rows.forEach(vs => {
        if (vs.length !== cols.length) fail(`${cols.length} column(s) but ${vs.length} value(s). They must match: ${tb}(${cols.join(', ')}).`);
        vs.forEach(e => resolve(e, [], false));
        const r = Object.fromEntries(SCHEMA[tb].cols.map(([c]) => [c, null]));
        cols.forEach((c, j) => { r[c] = fix(tb, c, ev(vs[j], null)); });
        w[tb].push(r); n++;
      });
      msg = `${n} row${n === 1 ? '' : 's'} inserted into ${tb}.`;
    } else if (st.k === 'update') {
      const set = st.set.map(([c, e]) => { resolve(e, src, false); return [findCol(tb, c) || fail(`Table ${tb} has no column called ${c}.`), e]; });
      w[tb] = w[tb].map(r => { if (where && !where(r)) return r; n++; const nr = { ...r }; set.forEach(([c, e]) => { nr[c] = fix(tb, c, ev(e, { [tb]: r })); }); return nr; });
      msg = `${n} row${n === 1 ? '' : 's'} updated in ${tb}.` + (st.where ? '' : ' (No WHERE, so every row changed.)');
    } else {
      w[tb] = w[tb].filter(r => (where && !where(r)) || !++n);
      msg = `${n} row${n === 1 ? '' : 's'} deleted from ${tb}.` + (st.where ? '' : ' (No WHERE, so every row went.)');
    }
    const bad = integrity(w, st.k === 'delete' ? 'delete' : tb);
    if (bad) fail(bad + ' Nothing was changed.');
    Object.assign(db, w);
    return { msg };
  };
  const sql = TT.sql = {
    SCHEMA, BASE, fresh: () => clone(BASE), tokenize, parse, integrity,
    run: (db, src) => parse(src).map(st => run1(db, st)),
    // Same rows (and the same order if the model answer sorts)? Numbers compared to 2 d.p.
    same: (a, b, ordered) => {
      if (!a.rows || !b.rows || a.cols.length !== b.cols.length || a.rows.length !== b.rows.length) return false;
      const k = r => JSON.stringify(r.map(v => typeof v === 'number' ? Math.round(v * 100) / 100 : v));
      const x = a.rows.map(k), y = b.rows.map(k);
      if (!ordered) { x.sort(); y.sort(); }
      return x.every((v, j) => v === y[j]);
    },
  };
  const show = v => v === null ? '<i class="note">NULL</i>' : typeof v === 'number' && v % 1 ? TT.esc(+v.toFixed(2)) : TT.esc(v);

  const EX = [
    ['All students', 'SELECT * FROM Student;'],
    ['WHERE', "SELECT Name, ClassID FROM Student\nWHERE ClassID = 'C1' OR StudentID > 5;"],
    ['LIKE', "SELECT Name FROM Student\nWHERE Name LIKE '%a%';"],
    ['ORDER BY', 'SELECT StudentID, Subject, Mark FROM Result\nWHERE Mark >= 70\nORDER BY Mark DESC;'],
    ['JOIN', "SELECT Student.Name, Result.Mark\nFROM Student JOIN Result ON Student.StudentID = Result.StudentID\nWHERE Result.Subject = 'Computing';"],
    ['Comma join', 'SELECT Name, Tutor, Room\nFROM Student, Class\nWHERE Student.ClassID = Class.ClassID;'],
    ['GROUP BY', 'SELECT Subject, COUNT(*), AVG(Mark), MAX(Mark)\nFROM Result\nGROUP BY Subject;'],
    ['INSERT', "INSERT INTO Student VALUES (8, 'Ivan', 'C2');"],
    ['UPDATE', "UPDATE Result SET Mark = Mark + 5\nWHERE Subject = 'Maths';"],
    ['DELETE', 'DELETE FROM Result WHERE Mark < 60;'],
    ['Broken key', "INSERT INTO Result VALUES (9, 'Maths', 60);"],
  ];
  const TASKS = [
    ['List the names of all the students in class C2.', "SELECT Name FROM Student WHERE ClassID = 'C2'"],
    ['How many students are in each class? Show ClassID and the count.', 'SELECT ClassID, COUNT(*) FROM Student GROUP BY ClassID'],
    ['Show each subject and its average mark.', 'SELECT Subject, AVG(Mark) FROM Result GROUP BY Subject'],
    ['List every Computing mark with the student’s name, highest mark first.', "SELECT Name, Mark FROM Student JOIN Result ON Student.StudentID = Result.StudentID WHERE Subject = 'Computing' ORDER BY Mark DESC"],
    ['Show each student’s name with their tutor’s name.', 'SELECT Name, Tutor FROM Student JOIN Class ON Student.ClassID = Class.ClassID'],
    ['List the StudentID and mark of every Physics result under 75.', "SELECT StudentID, Mark FROM Result WHERE Subject = 'Physics' AND Mark < 75"],
    ['Which students have a name starting with A, B or C?', "SELECT Name FROM Student WHERE Name LIKE 'A%' OR Name LIKE 'B%' OR Name LIKE 'C%'"],
    ['Show each StudentID with their total marks, only for students whose total is over 150.', 'SELECT StudentID, SUM(Mark) FROM Result GROUP BY StudentID HAVING SUM(Mark) > 150'],
  ];
  // Easy: one table, one condition. Hard: two joins, GROUP BY with HAVING, DISTINCT, sorting on an aggregate.
  const EASY = [
    ['Show every row and column of the Class table.', 'SELECT * FROM Class'],
    ['List the names of all the students.', 'SELECT Name FROM Student'],
    ['Show every row of Result with a mark of 80 or more.', 'SELECT * FROM Result WHERE Mark >= 80'],
    ['Which room is class C3 in? Show just the Room.', "SELECT Room FROM Class WHERE ClassID = 'C3'"],
    ['List the StudentID and Mark of every Maths result.', "SELECT StudentID, Mark FROM Result WHERE Subject = 'Maths'"],
  ];
  const HARD = [
    ['List the student name, tutor, subject and mark of every result over 80, highest mark first. (Three tables.)', 'SELECT Name, Tutor, Subject, Mark FROM Student JOIN Class ON Student.ClassID = Class.ClassID JOIN Result ON Student.StudentID = Result.StudentID WHERE Mark > 80 ORDER BY Mark DESC'],
    ['For each tutor, show the tutor’s name and the average of all their students’ marks.', 'SELECT Tutor, AVG(Mark) FROM Class JOIN Student ON Class.ClassID = Student.ClassID JOIN Result ON Student.StudentID = Result.StudentID GROUP BY Tutor'],
    ['Show the name of every student who has results in more than one subject, with how many subjects they took.', 'SELECT Name, COUNT(*) FROM Student JOIN Result ON Student.StudentID = Result.StudentID GROUP BY Name HAVING COUNT(*) > 1'],
    ['Show each subject with its highest and lowest mark, the subject with the highest top mark first.', 'SELECT Subject, MAX(Mark), MIN(Mark) FROM Result GROUP BY Subject ORDER BY MAX(Mark) DESC'],
    ['List, once each, the names of students in Mr Tan’s class who scored under 65 in any subject.', "SELECT DISTINCT Name FROM Student JOIN Class ON Student.ClassID = Class.ClassID JOIN Result ON Student.StudentID = Result.StudentID WHERE Tutor = 'Mr Tan' AND Mark < 65"],
    ['Show each ClassID with the number of Computing results from its students, only for classes with at least 2 of them.', "SELECT ClassID, COUNT(*) FROM Student JOIN Result ON Student.StudentID = Result.StudentID WHERE Subject = 'Computing' GROUP BY ClassID HAVING COUNT(*) >= 2"],
  ];
  sql.POOLS = { 1: EASY, 2: TASKS, 3: HARD };
  // A task for this level (1 Easy, 2 Medium: the original list, 3 Hard), not the same as prev. task = [question, model answer].
  sql.makeQ = (level = 2, rng = Math.random, prev = null) => { const P = sql.POOLS[level] || TASKS; let t; do t = P[Math.floor(rng() * P.length)]; while (P.length > 1 && t === prev); return t; };
  // Does this SQL answer the task? Runs both on fresh data; order matters only when the model answer sorts.
  sql.checkTask = (task, src) => {
    const mine = sql.run(sql.fresh(), src).pop(), want = sql.run(sql.fresh(), task[1])[0], ordered = /ORDER BY/i.test(task[1]);
    if (!mine || !mine.rows) return { ok: false, msg: 'This question wants a SELECT query.' };
    const ok = sql.same(mine, want, ordered);
    return { ok, msg: ok ? 'Correct! Your query gives the right rows.' : `Not yet. Yours gives ${mine.rows.length} row(s) × ${mine.cols.length} column(s); the answer has ${want.rows.length} × ${want.cols.length}.` + (ordered && sql.same(mine, want, false) ? ' The rows are right but not in the right order.' : '') };
  };

  TT.tools.sql = {
    name: 'SQL playground', subject: 'Computing', level: 'JC1–2',
    blurb: 'Run SELECT, JOIN, GROUP BY, INSERT, UPDATE and DELETE on three linked tables, with keys marked and errors explained in plain English.',
    mount(el) {
      let db = sql.fresh(), task = null;
      el.innerHTML = `<style>
        .sq-ed{font-family:ui-monospace,Consolas,monospace;font-size:16px;min-height:130px;resize:vertical}
        .sq-k{display:inline-block;font-size:11px;font-weight:800;border-radius:6px;padding:1px 5px;margin-left:4px;vertical-align:1px}
        .sq-pk{background:var(--sun);color:#14161f}.sq-fk{background:var(--blue);color:#fff}
        .sq-cap{margin:10px 0 0}.sq-ty{font-size:12px;font-weight:400;opacity:.7}.sq-t td,.sq-t th{padding:5px 8px;font-size:15px;white-space:nowrap}
        .sq-tabs{display:grid;gap:10px}
      </style>
      <div class="split"><div class="panel">
        <label for="sq-q"><b>Your SQL</b></label>
        <textarea id="sq-q" class="sq-ed" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea>
        <div class="row"><button class="pri" id="sq-run">Run</button><button id="sq-reset">Reset the data</button></div>
        <div class="row chips">${EX.map(([t], j) => `<button class="chip" data-x="${j}">${t}</button>`).join('')}</div>
        <div id="sq-out" aria-live="polite"></div>
        <div class="card"><b>Try a question</b><p id="sq-tq">Press New question, write a SELECT and press Check.</p>
          <div class="row"><button class="pri" id="sq-new">New question</button>${TT.levelSel('sq')}<button id="sq-chk">Check my SQL</button></div><p id="sq-r" aria-live="polite"></p><p class="note tt-teacher" id="sq-ta"></p></div>
      </div>
      <div class="panel"><b>The tables</b> <span class="note">(<span class="sq-k sq-pk">PK</span> primary key: unique for each row. <span class="sq-k sq-fk">FK</span> foreign key: must match a primary key in the other table.)</span>
        <div class="sq-tabs" id="sq-tabs"></div>
        <p class="note">INSERT, UPDATE and DELETE change this copy only. Reset the data puts it back.</p>
      </div></div>`;
      const $ = id => el.querySelector('#' + id);
      const table = (cols, rs, cap = '') => `${cap}<div class="scroll"><table class="sq-t"><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr>${rs.map(r => `<tr>${r.map(v => `<td>${show(v)}</td>`).join('')}</tr>`).join('')}</table></div>`;
      const tabs = () => {
        $('sq-tabs').innerHTML = Object.entries(sql.SCHEMA).map(([tb, S]) => table(S.cols.map(([c, ty]) => TT.esc(c) + '<br>' + (S.pk.includes(c) ? '<span class="sq-k sq-pk">PK</span>' : '') + (S.fk[c] ? `<span class="sq-k sq-fk">FK → ${S.fk[c][0]}</span>` : '') + ` <span class="sq-ty">${ty === 'int' ? 'number' : 'text'}</span>`),
          db[tb].map(r => S.cols.map(([c]) => r[c])), `<p class="sq-cap"><b>${tb}</b> (${db[tb].length} row${db[tb].length === 1 ? '' : 's'}${S.pk.length > 1 ? '; the primary key is the pair ' + S.pk.join(' + ') : ''})</p>`)).join('');
      };
      const runQ = () => {
        let html;
        try {
          html = sql.run(db, $('sq-q').value).map(r => r.msg ? `<p class="ok big">${TT.esc(r.msg)}</p>` : `<p class="note">${r.rows.length} row${r.rows.length === 1 ? '' : 's'}</p>` + table(r.cols.map(TT.esc), r.rows)).join('');
        } catch (e) { html = `<p class="bad"><b>Error:</b> ${TT.esc(e.message)}</p>`; }
        $('sq-out').innerHTML = html; tabs();
      };
      $('sq-run').onclick = runQ;
      $('sq-q').onkeydown = e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); runQ(); } };
      $('sq-reset').onclick = () => { db = sql.fresh(); $('sq-out').innerHTML = '<p class="ok">Data reset to the original rows.</p>'; tabs(); };
      el.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { $('sq-q').value = EX[+b.dataset.x][1]; runQ(); });
      $('sq-new').onclick = () => {
        task = sql.makeQ(TT.level('sq'), Math.random, task);
        $('sq-tq').textContent = task[0]; $('sq-r').textContent = ''; $('sq-ta').textContent = 'Teacher: ' + task[1];
      };
      $('sq-chk').onclick = () => {
        if (!task) { $('sq-r').className = 'bad'; $('sq-r').textContent = 'Press New question first.'; return; }
        const r = $('sq-r');
        try {
          const c = sql.checkTask(task, $('sq-q').value);
          r.className = c.ok ? 'ok' : 'bad'; r.textContent = c.msg;
        } catch (e) { r.className = 'bad'; r.textContent = 'Error: ' + e.message; }
      };
      $('sq-q').value = EX[4][1]; runQ();
    }
  };
  // Printable worksheet questions (worksheet.js): the challenge above as plain text.
  TT.qmakers.sql = { make: lv => { const t = TT.sql.makeQ(lv), tables = Object.entries(SCHEMA).map(([n, s]) => `${n}(${s.cols.map(c => c[0]).join(', ')})`).join('\n');
    return { q: `${t[0]}\nWrite the SQL statement.\n\nTables:\n${tables}`, a: t[1] }; } };
})(globalThis.TT = globalThis.TT || {});
