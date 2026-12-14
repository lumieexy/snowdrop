(TT => {
  // ---- Pure logic. Every operation returns { st, steps, out }: st is the new state (the old one is never changed),
  // steps is [{line, msg, hl, snap}] with snap = the state right after that line runs, out is what the operation returns.
  const clone = o => JSON.parse(JSON.stringify(o));
  const run = (st0, fn) => { const st = clone(st0), steps = []; const add = (line, msg, hl = {}) => steps.push({ line, msg, hl, snap: clone(st) }); const out = fn(st, add); return { st, steps, out }; };
  const isNum = v => typeof v === 'number';

  const dx = TT.dx = {
    CODE: {
      stack: {
        push: `def push(item):
    if top == size - 1:
        print("Stack is full")    # overflow
    else:
        top = top + 1
        stack[top] = item`,
        pop: `def pop():
    if top == -1:
        print("Stack is empty")   # underflow
        return None
    else:
        item = stack[top]
        top = top - 1
        return item`
      },
      queue: {
        enqueue: `def enqueue(item):
    if rear == size - 1:
        print("Queue is full")
    else:
        rear = rear + 1
        queue[rear] = item`,
        dequeue: `def dequeue():
    if front > rear:
        print("Queue is empty")
        return None
    else:
        item = queue[front]
        front = front + 1
        return item`
      },
      cqueue: {
        enqueue: `def enqueue(item):
    if count == size:
        print("Queue is full")
    else:
        rear = (rear + 1) % size
        queue[rear] = item
        count = count + 1`,
        dequeue: `def dequeue():
    if count == 0:
        print("Queue is empty")
        return None
    else:
        item = queue[front]
        front = (front + 1) % size
        count = count - 1
        return item`
      },
      list: {
        insert: `def insert(item):              # keeps the list in order
    if free == -1:
        print("No free nodes")
        return
    new = free                    # take a node from the free list
    free = nodes[new].next
    nodes[new].data = item
    if head == -1 or item < nodes[head].data:
        nodes[new].next = head    # new first node
        head = new
    else:
        prev = head
        cur = nodes[head].next
        while cur != -1 and nodes[cur].data < item:
            prev = cur
            cur = nodes[cur].next
        nodes[new].next = cur
        nodes[prev].next = new`,
        delete: `def delete(item):
    prev = -1
    cur = head
    while cur != -1 and nodes[cur].data != item:
        prev = cur
        cur = nodes[cur].next
    if cur == -1:
        print("Not found")
        return
    if prev == -1:
        head = nodes[cur].next    # removing the first node
    else:
        nodes[prev].next = nodes[cur].next
    nodes[cur].next = free        # give the node back
    free = cur`
      },
      bst: {
        insert: `def insert(item):
    if root is None:
        root = Node(item)
        return
    cur = root
    while True:
        if item == cur.data:
            return                # no duplicates
        elif item < cur.data:
            if cur.left is None:
                cur.left = Node(item)
                return
            cur = cur.left
        else:
            if cur.right is None:
                cur.right = Node(item)
                return
            cur = cur.right`,
        search: `def search(item):
    cur = root
    while cur is not None:
        if item == cur.data:
            return True
        elif item < cur.data:
            cur = cur.left
        else:
            cur = cur.right
    return False`,
        inorder: `def in_order(node):
    if node is not None:
        in_order(node.left)
        print(node.data)
        in_order(node.right)`,
        preorder: `def pre_order(node):
    if node is not None:
        print(node.data)
        pre_order(node.left)
        pre_order(node.right)`,
        postorder: `def post_order(node):
    if node is not None:
        post_order(node.left)
        post_order(node.right)
        print(node.data)`
      }
    },

    // ---------- Stack: fixed-size list, top = index of the top item (-1 when empty) ----------
    stackNew: size => ({ size, top: -1, a: Array(size).fill(null) }),
    push: (s0, item) => run(s0, (s, add) => {
      add(1, `push(${item})`, { cur: [s.top] });
      if (s.top === s.size - 1) { add(2, `top (${s.top}) == size − 1 (${s.size - 1}): the stack is full.`, { bad: [s.top] }); add(3, 'Stack overflow: nothing is pushed.', { bad: [s.top] }); return false; }
      add(2, `top (${s.top}) == size − 1 (${s.size - 1})? No, there is room.`, { cur: [s.top] });
      s.top++; add(5, `top = ${s.top - 1} + 1 = ${s.top}`, { cur: [s.top] });
      s.a[s.top] = item; add(6, `stack[${s.top}] = ${item}`, { ok: [s.top] });
      return true;
    }),
    pop: s0 => run(s0, (s, add) => {
      add(1, 'pop()', { cur: [s.top] });
      if (s.top === -1) { add(2, 'top == -1: the stack is empty.', {}); add(3, 'Stack underflow: nothing to pop.', {}); add(4, 'return None', {}); return null; }
      add(2, `top == -1? No, top = ${s.top}.`, { cur: [s.top] });
      const item = s.a[s.top]; add(6, `item = stack[${s.top}] = ${item}`, { ok: [s.top] });
      s.top--; add(7, `top = ${s.top + 1} − 1 = ${s.top}. The old value is still in memory, but it is no longer part of the stack.`, { cur: [s.top] });
      add(8, `return ${item}`, { cur: [s.top] });
      return item;
    }),

    // ---------- Linear queue: front = index of the first item, rear = index of the last ----------
    queueNew: size => ({ size, front: 0, rear: -1, a: Array(size).fill(null) }),
    enqueue: (s0, item) => run(s0, (s, add) => {
      add(1, `enqueue(${item})`, {});
      if (s.rear === s.size - 1) { add(2, `rear (${s.rear}) == size − 1: the queue is full${s.front > 0 ? `, even though positions 0 to ${s.front - 1} are free. A circular queue fixes this.` : '.'}`, { bad: [s.rear] }); add(3, 'Nothing is added.', { bad: [s.rear] }); return false; }
      add(2, `rear (${s.rear}) == size − 1 (${s.size - 1})? No, there is room at the back.`, {});
      s.rear++; add(5, `rear = ${s.rear - 1} + 1 = ${s.rear}`, { cur: [s.rear] });
      s.a[s.rear] = item; add(6, `queue[${s.rear}] = ${item}`, { ok: [s.rear] });
      return true;
    }),
    dequeue: s0 => run(s0, (s, add) => {
      add(1, 'dequeue()', {});
      if (s.front > s.rear) { add(2, `front (${s.front}) > rear (${s.rear}): the queue is empty.`, {}); add(3, 'Nothing to remove.', {}); add(4, 'return None', {}); return null; }
      add(2, `front (${s.front}) > rear (${s.rear})? No, there is an item.`, { cur: [s.front] });
      const item = s.a[s.front]; add(6, `item = queue[${s.front}] = ${item}. First in, first out.`, { ok: [s.front] });
      s.front++; add(7, `front = ${s.front - 1} + 1 = ${s.front}`, { cur: [s.front] });
      add(8, `return ${item}`, {});
      return item;
    }),

    // ---------- Circular queue: count says how many items, so full (count == size) and empty (count == 0) never get mixed up ----------
    cqueueNew: size => ({ size, front: 0, rear: -1, count: 0, a: Array(size).fill(null) }),
    cenqueue: (s0, item) => run(s0, (s, add) => {
      add(1, `enqueue(${item})`, {});
      if (s.count === s.size) { add(2, `count (${s.count}) == size (${s.size}): the queue is full.`, { bad: [s.rear] }); add(3, 'Nothing is added.', { bad: [s.rear] }); return false; }
      add(2, `count (${s.count}) == size (${s.size})? No, there is room.`, {});
      const r0 = s.rear; s.rear = (s.rear + 1) % s.size;
      add(5, `rear = (${r0} + 1) % ${s.size} = ${s.rear}${r0 === s.size - 1 ? '. It wraps round to the start!' : ''}`, { cur: [s.rear] });
      s.a[s.rear] = item; add(6, `queue[${s.rear}] = ${item}`, { ok: [s.rear] });
      s.count++; add(7, `count = ${s.count - 1} + 1 = ${s.count}`, { ok: [s.rear] });
      return true;
    }),
    cdequeue: s0 => run(s0, (s, add) => {
      add(1, 'dequeue()', {});
      if (s.count === 0) { add(2, 'count == 0: the queue is empty.', {}); add(3, 'Nothing to remove.', {}); add(4, 'return None', {}); return null; }
      add(2, `count == 0? No, count = ${s.count}.`, { cur: [s.front] });
      const item = s.a[s.front]; add(6, `item = queue[${s.front}] = ${item}`, { ok: [s.front] });
      const f0 = s.front; s.front = (s.front + 1) % s.size;
      add(7, `front = (${f0} + 1) % ${s.size} = ${s.front}${f0 === s.size - 1 ? '. It wraps round to the start!' : ''}`, { cur: [s.front] });
      s.count--; add(8, `count = ${s.count + 1} − 1 = ${s.count}`, {});
      add(9, `return ${item}`, {});
      return item;
    }),
    // The items of a circular queue, front first
    queueItems: s => s.front > s.rear ? [] : s.a.slice(s.front, s.rear + 1),
    cqItems: s => Array.from({ length: s.count }, (_, i) => s.a[(s.front + i) % s.size]),

    // ---------- Ordered linked list in an array of nodes, with a free list. -1 means "points nowhere" ----------
    listNew: size => ({ head: -1, free: 0, nodes: Array.from({ length: size }, (_, i) => ({ data: null, next: i === size - 1 ? -1 : i + 1 })) }),
    listItems: s => { const out = []; for (let p = s.head, n = 0; p !== -1 && n <= s.nodes.length; p = s.nodes[p].next, n++) out.push(s.nodes[p].data); return out; },
    freeChain: s => { const out = []; for (let p = s.free, n = 0; p !== -1 && n <= s.nodes.length; p = s.nodes[p].next, n++) out.push(p); return out; },
    listInsert: (s0, item) => run(s0, (s, add) => {
      const N = s.nodes;
      add(1, `insert(${item})`, {});
      if (s.free === -1) { add(2, 'free == -1: every node is in use.', {}); add(3, 'No free nodes, so nothing is inserted.', {}); return false; }
      add(2, `free == -1? No, free = ${s.free}.`, { cur: [s.free] });
      const nw = s.free; add(5, `new = ${nw}: use node ${nw}.`, { cur: [nw] });
      s.free = N[nw].next; add(6, `free = nodes[${nw}].next = ${s.free}`, { cur: [nw] });
      N[nw].data = item; add(7, `nodes[${nw}].data = ${item}`, { cur: [nw] });
      const first = s.head === -1 || item < N[s.head].data;
      add(8, s.head === -1 ? 'head == -1: the list is empty, so this is the first node.' : `Is ${item} < ${N[s.head].data} (the first item)? ${first ? 'Yes, so it goes at the front.' : 'No.'}`, { cur: [nw], cmp: s.head === -1 ? [] : [s.head] });
      if (first) {
        N[nw].next = s.head; add(9, `nodes[${nw}].next = head = ${s.head}`, { cur: [nw] });
        s.head = nw; add(10, `head = ${nw}. Done: no data was moved, only pointers changed.`, { ok: [nw] });
        return true;
      }
      let prev = s.head; add(12, `prev = head = ${prev}`, { cur: [nw], prev });
      let cur = N[s.head].next; add(13, `cur = nodes[${prev}].next = ${cur}`, { cur: [nw], prev, at: cur });
      while (true) {
        const go = cur !== -1 && N[cur].data < item;
        add(14, cur === -1 ? 'cur == -1: reached the end of the list.' : `Is ${N[cur].data} < ${item}? ${go ? 'Yes, keep walking.' : `No, so ${item} goes before ${N[cur].data}.`}`, { cur: [nw], prev, at: cur, cmp: cur === -1 ? [] : [cur] });
        if (!go) break;
        prev = cur; add(15, `prev = ${prev}`, { cur: [nw], prev, at: cur });
        cur = N[cur].next; add(16, `cur = nodes[${prev}].next = ${cur}`, { cur: [nw], prev, at: cur });
      }
      N[nw].next = cur; add(17, `nodes[${nw}].next = cur = ${cur}`, { cur: [nw], prev, at: cur });
      N[prev].next = nw; add(18, `nodes[${prev}].next = ${nw}. Done: only two pointers changed.`, { ok: [nw], prev });
      return true;
    }),
    listDelete: (s0, item) => run(s0, (s, add) => {
      const N = s.nodes;
      add(1, `delete(${item})`, {});
      let prev = -1; add(2, 'prev = -1', {});
      let cur = s.head; add(3, `cur = head = ${cur}`, { at: cur });
      while (true) {
        const go = cur !== -1 && N[cur].data !== item;
        add(4, cur === -1 ? 'cur == -1: reached the end of the list.' : `Is ${N[cur].data} ≠ ${item}? ${go ? 'Yes, keep walking.' : 'No, found it.'}`, { at: cur, prev, cmp: cur === -1 ? [] : [cur] });
        if (!go) break;
        prev = cur; add(5, `prev = ${prev}`, { at: cur, prev });
        cur = N[cur].next; add(6, `cur = nodes[${prev}].next = ${cur}`, { at: cur, prev });
      }
      if (cur === -1) { add(7, `${item} is not in the list.`, {}); add(8, 'Not found: nothing changes.', {}); return false; }
      add(7, `cur == -1? No, ${item} is in node ${cur}.`, { at: cur, prev, bad: [cur] });
      if (prev === -1) { s.head = N[cur].next; add(11, `It is the first node, so head = nodes[${cur}].next = ${s.head}`, { bad: [cur] }); }
      else { N[prev].next = N[cur].next; add(13, `nodes[${prev}].next = nodes[${cur}].next = ${N[prev].next}. The list now skips node ${cur}.`, { bad: [cur], prev }); }
      N[cur].next = s.free; add(14, `nodes[${cur}].next = free = ${s.free}`, { bad: [cur] });
      s.free = cur; add(15, `free = ${cur}. Node ${cur} is back on the free list (its old data is left there, unused).`, { cur: [cur] });
      return true;
    }),

    // ---------- Binary search tree, nodes in an array: {data, left, right}, -1 = None ----------
    bstNew: () => ({ root: -1, nodes: [] }),
    bstInsert: (s0, item) => run(s0, (s, add) => {
      const N = s.nodes;
      add(1, `insert(${item})`, {});
      if (s.root === -1) { add(2, 'root is None: the tree is empty.', {}); N.push({ data: item, left: -1, right: -1 }); s.root = 0; add(3, `root = Node(${item})`, { ok: [0] }); return true; }
      add(2, 'root is None? No.', {});
      let cur = s.root; const path = [cur]; add(5, `cur = root (${N[cur].data})`, { cur: [cur], path: path.slice() });
      while (true) {
        add(7, `Is ${item} == ${N[cur].data}? ${item === N[cur].data ? 'Yes.' : 'No.'}`, { cur: [cur], path: path.slice() });
        if (item === N[cur].data) { add(8, `${item} is already in the tree. No duplicates, so nothing is added.`, { bad: [cur], path: path.slice() }); return false; }
        const left = item < N[cur].data, side = left ? 'left' : 'right';
        add(left ? 9 : 14, left ? `${item} < ${N[cur].data}: go LEFT.` : `${item} > ${N[cur].data}: go RIGHT.`, { cur: [cur], path: path.slice() });
        if (N[cur][side] === -1) {
          add(left ? 10 : 15, `cur.${side} is None: here is the gap.`, { cur: [cur], path: path.slice() });
          N.push({ data: item, left: -1, right: -1 }); N[cur][side] = N.length - 1;
          add(left ? 11 : 16, `cur.${side} = Node(${item}). It took ${path.length} comparison${path.length > 1 ? 's' : ''} to find its place.`, { ok: [N.length - 1], path: path.slice() });
          return true;
        }
        add(left ? 10 : 15, `cur.${side} is None? No.`, { cur: [cur], path: path.slice() });
        cur = N[cur][side]; path.push(cur); add(left ? 13 : 18, `cur = cur.${side} (${N[cur].data})`, { cur: [cur], path: path.slice() });
      }
    }),
    bstSearch: (s0, item) => run(s0, (s, add) => {
      const N = s.nodes;
      add(1, `search(${item})`, {});
      let cur = s.root; const path = [];
      add(2, cur === -1 ? 'cur = root = None (empty tree)' : `cur = root (${N[cur].data})`, { cur: cur === -1 ? [] : [cur] });
      while (true) {
        if (cur !== -1) path.push(cur);
        add(3, cur === -1 ? 'cur is None: fell off the tree.' : `cur is not None (${N[cur].data}), keep going.`, { cur: cur === -1 ? [] : [cur], path: path.slice() });
        if (cur === -1) break;
        add(4, `Is ${item} == ${N[cur].data}? ${item === N[cur].data ? 'Yes!' : 'No.'}`, { cur: [cur], path: path.slice() });
        if (item === N[cur].data) { add(5, `Found ${item} after ${path.length} comparison${path.length > 1 ? 's' : ''}.`, { ok: [cur], path: path.slice() }); return path.map(i => N[i].data); }
        if (item < N[cur].data) { add(6, `${item} < ${N[cur].data}: go LEFT.`, { cur: [cur], path: path.slice() }); cur = N[cur].left; add(7, cur === -1 ? 'cur = cur.left = None' : `cur = cur.left (${N[cur].data})`, { cur: cur === -1 ? [] : [cur], path: path.slice() }); }
        else { add(8, `${item} > ${N[cur].data}: go RIGHT.`, { cur: [cur], path: path.slice() }); cur = N[cur].right; add(9, cur === -1 ? 'cur = cur.right = None' : `cur = cur.right (${N[cur].data})`, { cur: cur === -1 ? [] : [cur], path: path.slice() }); }
      }
      add(10, `${item} is not in the tree (checked ${path.length} node${path.length === 1 ? '' : 's'}). return False`, { path: path.slice() });
      return null;
    }),
    // order: 'inorder' | 'preorder' | 'postorder'. out = the printed values.
    bstTraverse: (s0, order) => run(s0, (s, add) => {
      const N = s.nodes, out = [], name = { inorder: 'in_order', preorder: 'pre_order', postorder: 'post_order' }[order];
      // Code lines for left call, print, right call
      const L = { inorder: [3, 4, 5], preorder: [4, 3, 5], postorder: [3, 5, 4] }[order];
      const visit = (p, depth) => {
        add(1, `${name}(${N[p].data}): ${depth ? `${depth} call${depth > 1 ? 's' : ''} deep` : 'start at the root'}.`, { cur: [p], out: out.slice() });
        const steps = [
          [L[0], () => { const c = N[p].left; add(L[0], c === -1 ? `${N[p].data} has no left child: ${name}(None) does nothing.` : `Go to the left subtree of ${N[p].data}.`, { cur: [p], out: out.slice() }); if (c !== -1) { visit(c, depth + 1); add(L[0], `Back at ${N[p].data}: its left subtree is finished.`, { cur: [p], out: out.slice() }); } }],
          [L[1], () => { out.push(N[p].data); add(L[1], `print(${N[p].data}). Output so far: ${out.join(', ')}`, { ok: [p], out: out.slice() }); }],
          [L[2], () => { const c = N[p].right; add(L[2], c === -1 ? `${N[p].data} has no right child: ${name}(None) does nothing.` : `Go to the right subtree of ${N[p].data}.`, { cur: [p], out: out.slice() }); if (c !== -1) { visit(c, depth + 1); add(L[2], `Back at ${N[p].data}: its right subtree is finished.`, { cur: [p], out: out.slice() }); } }]
        ].sort((a, b) => a[0] - b[0]);
        steps.forEach(x => x[1]());
      };
      if (s.root === -1) { add(2, 'The tree is empty: nothing to print.', { out: [] }); return out; }
      visit(s.root, 0);
      add(5, `Finished. ${{ inorder: 'In-order', preorder: 'Pre-order', postorder: 'Post-order' }[order]}: ${out.join(', ')}${order === 'inorder' ? ' (in-order always gives sorted order)' : ''}`, { out: out.slice() });
      return out;
    }),
    // Fast helpers for checks and challenges
    bstBuild: items => items.reduce((s, v) => dx.bstInsert(s, v).st, dx.bstNew()),
    bstHeight: s => { const h = p => p === -1 ? 0 : 1 + Math.max(h(s.nodes[p].left), h(s.nodes[p].right)); return h(s.root); },
    // Apply a list of ['push', 3] / ['pop'] style ops; returns the final state and every output
    apply: (st, ops) => { const outs = []; ops.forEach(([f, v]) => { const r = isNum(v) || typeof v === 'string' ? dx[f](st, v) : dx[f](st); st = r.st; outs.push(r.out); }); return { st, outs }; }
  };

  // ---------- Challenge questions: makeQ(mode, level, rng) → { kind, q, ans }. Level 1 Easy, 2 Medium (the original set), 3 Hard. ----------
  // ans is the numbers of the answer joined by commas; check() pulls the numbers out of whatever was typed.
  dx.check = (q, input) => (String(input).match(/-?\d+/g) || []).join(',') === q.ans;
  dx.makeQ = (m, level = 2, rng = Math.random) => {
    const ri = (a, b) => a + Math.floor(rng() * (b - a + 1)), pk = a => a[Math.floor(rng() * a.length)], r = () => ri(1, 9);
    const distinct = (lo, hi, k) => { const a = [...Array(hi - lo + 1).keys()].map(x => x + lo); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, k); };
    const txt = ops => ops.map(([f, v]) => v === undefined ? (/deq/.test(f) ? 'dequeue()' : 'pop()') : `${/enq/.test(f) ? 'enqueue' : 'push'}(${v})`).join(', ');
    // Random pushes and pops, applied as we go; a remove only happens when there is an item, an add may overflow
    const run = (st, n, add, rem, pAdd, cnt) => { const ops = [], outs = []; for (let i = 0; i < n; i++) { const op = cnt(st) > 0 && rng() >= pAdd ? [rem] : [add, r()]; const o = dx.apply(st, [op]); st = o.st; ops.push(op); outs.push(o.outs[0]); } return { st, ops, outs }; };
    const Q = (kind, q, ans) => ({ kind, q, ans: [].concat(ans).join(',') });
    const nStack = s => s.top + 1, nQueue = s => s.rear - s.front + 1, nCq = s => s.count;
    const ORD = { preorder: 'pre-order', postorder: 'post-order', inorder: 'in-order' };
    if (m === 'stack') {
      if (level === 1) { const v = Array.from({ length: ri(3, 4) }, r), ops = [...v.map(x => ['push', x]), ['pop']]; return Q('stack-top', `Start with an empty stack. ${txt(ops)}. Which item is on top now?`, v[v.length - 2]); }
      if (level === 3) {
        const k = ri(0, 2);
        if (k === 0) { let o; do o = run(dx.stackNew(4), 9, 'push', 'pop', 0.75, nStack); while (o.st.top < 0 || !o.outs.includes(false));
          return Q('stack-over', `A stack has size 4 (a push onto a full stack is refused). Start empty. ${txt(o.ops)}. Write the stack from bottom to top.`, o.st.a.slice(0, o.st.top + 1)); }
        if (k === 1) { let o; do o = run(dx.stackNew(10), 8, 'push', 'pop', 0.55, nStack); while (o.ops.filter(x => x[0] === 'pop').length < 2);
          return Q('stack-pops', `Start with an empty stack. ${txt(o.ops)}. Write the values returned by the pop() calls, in order.`, o.outs.filter((_, i) => o.ops[i][0] === 'pop')); }
        // Postfix (reverse Polish) evaluation, the classic stack application
        let tok, val;
        do { let e = [r()], v = e[0], ok = true;
          for (let i = 0; i < 3; i++) { const n = r(), op = pk(['+', '-', '*']), left = rng() < 0.5, [x, y] = left ? [v, n] : [n, v];
            v = op === '+' ? x + y : op === '-' ? x - y : x * y; if (v < 0) ok = false; e = left ? [...e, n, op] : [n, ...e, op]; }
          tok = e; val = ok ? v : -1; } while (val < 0 || val > 500);
        return Q('postfix', `Use a stack to evaluate the postfix (reverse Polish) expression: ${tok.join(' ')}. Numbers are pushed; an operator pops two values (the first popped is the right-hand side) and pushes the result. What is the final value?`, val);
      }
      const ops = []; let n = 0; for (let i = 0; i < 7; i++) { if (n > 0 && rng() < 0.4) { ops.push(['pop']); n--; } else { ops.push(['push', r()]); n++; } }
      if (!n) ops.push(['push', r()]);
      const st = dx.apply(dx.stackNew(10), ops).st;
      return Q('stack-top', `Start with an empty stack. ${txt(ops)}. Which item is on top now?`, st.a[st.top]);
    }
    if (m === 'queue') {
      if (level === 1) { const v = [r(), r(), r()], ops = [...v.map(x => ['enqueue', x]), ['dequeue']]; return Q('queue-front', `Start with an empty queue. ${txt(ops)}. Which item is at the front now?`, v[1]); }
      if (level === 3) {
        if (rng() < 0.5) { let o; do o = run(dx.queueNew(5), 9, 'enqueue', 'dequeue', 0.65, nQueue); while (!o.outs.includes(false));
          return Q('queue-full', `A linear (not circular) queue has size 5, front = 0, rear = -1; an enqueue when rear = size − 1 is refused. ${txt(o.ops)}. How many enqueues were refused, and what are front and rear now? (e.g. 1, 2, 4)`, [o.outs.filter(x => x === false).length, o.st.front, o.st.rear]); }
        let o; do o = run(dx.queueNew(10), 8, 'enqueue', 'dequeue', 0.55, nQueue); while (o.ops.filter(x => x[0] === 'dequeue').length < 2);
        return Q('queue-out', `Start with an empty queue. ${txt(o.ops)}. Write the values returned by the dequeue() calls, in order.`, o.outs.filter((_, i) => o.ops[i][0] === 'dequeue'));
      }
      const ops = []; let n = 0; for (let i = 0; i < 6; i++) { if (n > 0 && rng() < 0.4) { ops.push(['dequeue']); n--; } else { ops.push(['enqueue', r()]); n++; } }
      const st = dx.apply(dx.queueNew(10), ops).st;
      return Q('queue-fr', `A linear queue starts with front = 0, rear = -1. ${txt(ops)}. What are front and rear now? (e.g. 2, 4)`, [st.front, st.rear]);
    }
    if (m === 'cqueue') {
      const cq = (size, n) => { const ops = []; let c = 0; for (let i = 0; i < n; i++) { if (c === size || (c > 0 && rng() < 0.45)) { ops.push(['cdequeue']); c--; } else { ops.push(['cenqueue', r()]); c++; } } return { ops, st: dx.apply(dx.cqueueNew(size), ops).st }; };
      const head = size => `Circular queue, size ${size}, front = 0, rear = -1, count = 0.`;
      if (level === 1) { const { ops, st } = cq(5, 4); return Q('cq-fr', `${head(5)} ${txt(ops)}. What are front and rear now? (e.g. 2, 4)`, [st.front, st.rear]); }
      if (level === 3) {
        const size = ri(4, 6), k = ri(0, 2); let o; do o = cq(size, size + 8); while (k === 1 ? !o.st.count : k === 2 ? o.st.count === size : false);
        if (k === 0) return Q('cq-frc', `${head(size)} ${txt(o.ops)}. What are front, rear and count now? (e.g. 2, 4, 3)`, [o.st.front, o.st.rear, o.st.count]);
        if (k === 1) return Q('cq-items', `${head(size)} ${txt(o.ops)}. Write the items still in the queue, from front to rear.`, dx.cqItems(o.st));
        return Q('cq-next', `${head(size)} ${txt(o.ops)}. At which array index (0 to ${size - 1}) will the next enqueue store its item?`, (o.st.rear + 1) % size);
      }
      const size = ri(4, 6), { ops, st } = cq(size, size + 4);
      return Q('cq-fr', `Circular queue, size ${size}, front = 0, rear = -1. ${txt(ops)}. What are front and rear now? (e.g. 2, 4)`, [st.front, st.rear]);
    }
    const lst = v => v.reduce((a, x) => dx.listInsert(a, x).st, dx.listNew(8)), LH = 'An empty ordered linked list has 8 nodes; free = 0 and the free list is 0 → 1 → 2 → … A deleted node goes back to the front of the free list.';
    if (m === 'list') {
      if (level === 1) { const v = distinct(10, 89, 3); return Q('list-items', `Insert ${v.join(', ')} into an empty ordered linked list. Follow the pointers from head and write the list.`, dx.listItems(lst(v))); }
      if (level === 3) {
        const v = distinct(10, 89, rng() < 0.5 ? 5 : 4), del = pk(v);
        if (v.length === 5) { const st = dx.listDelete(lst(v), del).st; return Q('list-free', `${LH} Insert ${v.join(', ')} in that order, then delete ${del}. What are head and free now? (e.g. 3, 0)`, [st.head, st.free]); }
        let y; do y = ri(10, 89); while (v.includes(y));
        const st = dx.listInsert(dx.listDelete(lst(v), del).st, y).st, at = st.nodes.findIndex(n => n.data === y);
        return Q('list-reuse', `${LH} Insert ${v.join(', ')} in that order, delete ${del}, then insert ${y}. Which node index now holds ${y}, and what is that node's next pointer? (e.g. 2, -1)`, [at, st.nodes[at].next]);
      }
      const v = distinct(10, 89, 4), st = lst(v);
      return Q('list-hn', `An empty ordered linked list takes nodes from the free list 0, 1, 2, … Insert ${v.join(', ')} in that order. What are head and nodes[head].next? (e.g. 3, 0)`, [st.head, st.nodes[st.head].next]);
    }
    if (level === 1) { const v = distinct(10, 99, 4); return Q('bst-trav', `Insert ${v.join(', ')} into an empty binary search tree, in that order. Write the in-order traversal.`, dx.bstTraverse(dx.bstBuild(v), 'inorder').out); }
    if (level === 3) {
      const k = ri(0, 2);
      if (k === 0) { const v = distinct(10, 99, 8), order = pk(['preorder', 'postorder']); return Q('bst-trav', `Insert ${v.join(', ')} into an empty binary search tree, in that order. Write the ${ORD[order]} traversal.`, dx.bstTraverse(dx.bstBuild(v), order).out); }
      if (k === 1) { const v = distinct(10, 99, 7); return Q('bst-height', `Insert ${v.join(', ')} into an empty binary search tree, in that order. How many levels does the tree have? (A tree with only a root has 1 level.)`, dx.bstHeight(dx.bstBuild(v))); }
      const t = dx.bstBuild(distinct(10, 99, 7)), pre = dx.bstTraverse(t, 'preorder').out;
      return Q('bst-pre2post', `The pre-order traversal of a binary search tree is ${pre.join(', ')}. Rebuild the tree and write its post-order traversal.`, dx.bstTraverse(t, 'postorder').out);
    }
    const v = distinct(10, 99, 6), order = pk(['preorder', 'postorder', 'inorder']);
    return Q('bst-trav', `Insert ${v.join(', ')} into an empty binary search tree, in that order. Write the ${ORD[order]} traversal.`, dx.bstTraverse(dx.bstBuild(v), order).out);
  };

  const MODES = [['stack', 'Stack'], ['queue', 'Queue'], ['cqueue', 'Circular queue'], ['list', 'Linked list'], ['bst', 'Binary search tree']];
  const OPS = {
    stack: [['push', 'Push', 1], ['pop', 'Pop', 0]], queue: [['enqueue', 'Enqueue', 1], ['dequeue', 'Dequeue', 0]], cqueue: [['enqueue', 'Enqueue', 1], ['dequeue', 'Dequeue', 0]],
    list: [['insert', 'Insert', 1], ['delete', 'Delete', 1]],
    bst: [['insert', 'Insert', 1], ['search', 'Search', 1], ['inorder', 'In-order', 0], ['preorder', 'Pre-order', 0], ['postorder', 'Post-order', 0]]
  };
  const FN = { stack: { push: dx.push, pop: dx.pop }, queue: { enqueue: dx.enqueue, dequeue: dx.dequeue }, cqueue: { enqueue: dx.cenqueue, dequeue: dx.cdequeue },
    list: { insert: dx.listInsert, delete: dx.listDelete }, bst: { insert: dx.bstInsert, search: dx.bstSearch, inorder: s => dx.bstTraverse(s, 'inorder'), preorder: s => dx.bstTraverse(s, 'preorder'), postorder: s => dx.bstTraverse(s, 'postorder') } };
  const ABOUT = {
    stack: 'LIFO: last in, first out. Only the top can be reached. Uses: undo, the call stack, checking brackets, back button.',
    queue: 'FIFO: first in, first out. Add at the rear, remove from the front. Problem: front moves right, so space at the start is wasted.',
    cqueue: 'FIFO, but rear and front wrap round with % size, so freed space at the start is reused. Here count tells full from empty (another way leaves one slot always empty).',
    list: 'Each node holds data and a pointer to the next node. Inserting or deleting only changes pointers: no items are shifted. Unused nodes are kept on a free list.',
    bst: 'Left subtree < node < right subtree. Search halves the tree at each step if it is balanced (about log₂ n comparisons), but a lopsided tree is as slow as a list.'
  };
  const START = {
    stack: () => [dx.apply(dx.stackNew(6), [['push', 4], ['push', 9]]).st, ['push', 2]],
    queue: () => [dx.apply(dx.queueNew(6), [['enqueue', 'A'], ['enqueue', 'B'], ['enqueue', 'C']]).st, ['dequeue']],
    cqueue: () => [dx.apply(dx.cqueueNew(6), [['cenqueue', 3], ['cenqueue', 8], ['cenqueue', 1], ['cenqueue', 6], ['cdequeue'], ['cdequeue'], ['cenqueue', 5]]).st, ['enqueue', 7]],
    list: () => [dx.apply(dx.listNew(8), [['listInsert', 20], ['listInsert', 50], ['listInsert', 35]]).st, ['insert', 42]],
    bst: () => [dx.bstBuild([50, 30, 70, 20, 40, 60, 80]), ['insert', 35]]
  };

  TT.tools.datastruct = {
    name: 'Data structures', subject: 'Computing', level: 'JC1–2',
    blurb: 'Stacks, queues, circular queues, linked lists and binary search trees: push, pop, insert and delete step by step, with pointers drawn and the Python line that is running.',
    mount(el) {
      const s = { m: 'stack', st: null, op: 'push', steps: [], i: 0, play: null, size: 6 };
      el.classList.add('dx-root');
      el.innerHTML = `<style>
        .dx-root select{width:auto}.dx-root [hidden]{display:none!important}
        .dx-code{margin:0;background:var(--soft);border-radius:10px;padding:8px 0;font:14px/1.55 ui-monospace,Consolas,monospace;overflow-x:auto}
        .dx-code div{padding:0 10px;white-space:pre}.dx-code span{display:inline-block;width:2em;opacity:.55;user-select:none}
        .dx-code .dx-now{background:var(--sun);color:#14161f}
        .dx-svg{width:100%;background:var(--soft);border-radius:14px;color:var(--ink)}
        .dx-svg text{font:700 15px Nunito,sans-serif;fill:currentColor;text-anchor:middle;dominant-baseline:middle}
        .dx-svg .sm{font-size:12px;opacity:.7}.dx-svg .ptr{fill:var(--red);font-size:13px}
        .dx-svg rect,.dx-svg circle{fill:var(--bg);stroke:currentColor;stroke-width:1.5}
        .dx-svg .in{fill:#cfe3ff}.dx-svg .cur{fill:var(--sun)}.dx-svg .ok{fill:#9be3b5}.dx-svg .bad{fill:#ffb3b3}.dx-svg .cmp{fill:var(--sun)}
        .dx-svg .path{stroke:var(--blue);stroke-width:4}.dx-svg .stale{opacity:.35}
        .dx-svg .in~text,.dx-svg .cur~text{fill:#14161f}
        .dx-svg line,.dx-svg path{stroke:currentColor;stroke-width:1.8;fill:none}
        .dx-in{width:6em}
      </style>
      <div class="seg" role="group" aria-label="Data structure">${MODES.map(([k, n]) => `<button data-m="${k}">${n}</button>`).join('')}</div>
      <div class="split" style="margin-top:12px">
        <div>
          <svg id="dx-svg" class="dx-svg" viewBox="0 0 480 300" role="img" aria-label="Picture of the data structure"></svg>
          <p id="dx-msg" class="big" style="font-size:clamp(18px,2.4vw,24px)" aria-live="polite"></p>
          <div class="row"><button class="pri" id="dx-play">▶ Play</button><button id="dx-step">Step ▸</button><button id="dx-back">◂ Back</button><button id="dx-end">Skip to end</button></div>
          <ul class="facts" id="dx-facts"></ul>
          <p class="note" id="dx-about"></p>
        </div>
        <div>
          <div class="row"><label for="dx-v">Value</label><input id="dx-v" class="dx-in mono" autocomplete="off" maxlength="4"><span id="dx-ops" class="row"></span></div>
          <div class="row"><button id="dx-clear">Empty it</button><button id="dx-rand">Random example</button><span id="dx-szw"><label for="dx-sz">Size</label> <select id="dx-sz">${[4, 5, 6, 7, 8].map(n => `<option ${n === 6 ? 'selected' : ''}>${n}</option>`).join('')}</select></span></div>
          <p id="dx-err" class="bad" aria-live="polite"></p>
          <b id="dx-name"></b> <span class="note">(Python, current line highlighted)</span>
          <pre class="dx-code" id="dx-code"></pre>
          <div class="card"><b>Challenge</b><p id="dx-q"></p>
            <div class="row"><input id="dx-a" aria-label="Your answer" class="mono" autocomplete="off"><button class="pri" id="dx-chk">Check</button><button id="dx-cnew">New challenge</button>${TT.levelSel('dx')}</div>
            <p id="dx-r" aria-live="polite"></p></div>
        </div>
      </div>`;
      const $ = id => el.querySelector('#' + id), esc = TT.esc;

      const doOp = (op, v) => {
        stop(); const r = FN[s.m][op](s.st, v);
        s.st = r.st; s.op = op; s.steps = r.steps; s.i = 0; showCode(); draw();
      };
      const showCode = () => {
        const code = dx.CODE[s.m][{ enqueue: 'enqueue', dequeue: 'dequeue' }[s.op] || s.op];
        $('dx-code').innerHTML = code.split('\n').map((l, i) => `<div data-l="${i + 1}"><span>${i + 1}</span>${esc(l)}</div>`).join('');
        $('dx-name').textContent = { push: 'push', pop: 'pop', enqueue: 'enqueue', dequeue: 'dequeue', insert: 'insert', delete: 'delete', search: 'search', inorder: 'in-order traversal', preorder: 'pre-order traversal', postorder: 'post-order traversal' }[s.op];
      };
      const mode = m => {
        stop(); s.m = m; const [st, [op, v]] = START[m]();
        if (s.size !== 6 && /stack|queue/.test(m)) { s.st = { stack: dx.stackNew, queue: dx.queueNew, cqueue: dx.cqueueNew }[m](s.size); doOp(OPS[m][0][0], 1); }
        else { s.st = st; doOp(op, v); }
        el.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m));
        $('dx-ops').innerHTML = OPS[m].map(([k, t]) => `<button data-op="${k}">${t}</button>`).join('');
        el.querySelectorAll('[data-op]').forEach(b => b.onclick = () => go(b.dataset.op));
        $('dx-szw').hidden = !/stack|queue/.test(m); $('dx-about').textContent = ABOUT[m]; $('dx-err').textContent = '';
        $('dx-v').placeholder = /list|bst/.test(m) ? '0 to 99' : 'e.g. 7'; newQ();
      };
      const go = op => {
        const needs = OPS[s.m].find(o => o[0] === op)[2], raw = $('dx-v').value.trim();
        let v;
        if (needs) {
          if (!raw) { $('dx-err').textContent = 'Type a value first.'; return; }
          if (/list|bst/.test(s.m)) {
            if (!/^\d{1,2}$/.test(raw)) { $('dx-err').textContent = 'Use a whole number from 0 to 99, so items can be put in order.'; return; }
            v = +raw;
            if (s.m === 'bst' && op === 'insert' && s.st.nodes.length >= 15) { $('dx-err').textContent = 'The tree is full for this picture (15 nodes). Press Empty it.'; return; }
          } else v = /^-?\d+$/.test(raw) && raw.length < 4 ? +raw : raw;
        }
        $('dx-err').textContent = ''; doOp(op, v);
        if (needs && op !== 'search' && op !== 'delete') $('dx-v').value = '';
      };
      $('dx-v').onkeydown = e => { if (e.key === 'Enter') go(OPS[s.m][0][0]); };
      $('dx-clear').onclick = () => { s.st = { stack: () => dx.stackNew(s.size), queue: () => dx.queueNew(s.size), cqueue: () => dx.cqueueNew(s.size), list: () => dx.listNew(8), bst: dx.bstNew }[s.m](); s.steps = [{ line: 0, msg: 'Empty. Type a value and add it.', hl: {}, snap: s.st }]; s.i = 0; draw(); };
      $('dx-sz').onchange = e => { s.size = +e.target.value; $('dx-clear').onclick(); };
      $('dx-rand').onclick = () => {
        const vals = TT.shuffle([...Array(90).keys()].map(x => x + 10));
        if (s.m === 'bst') { s.st = dx.bstBuild(vals.slice(0, TT.rint(6, 9))); doOp('inorder'); }
        else if (s.m === 'list') { s.st = dx.listNew(8); vals.slice(0, 4).forEach(v => { s.st = dx.listInsert(s.st, v).st; }); s.st = dx.listDelete(s.st, dx.listItems(s.st)[1]).st; doOp('insert', vals[5]); }
        else {
          const f = FN[s.m], k = OPS[s.m]; s.st = { stack: dx.stackNew, queue: dx.queueNew, cqueue: dx.cqueueNew }[s.m](s.size);
          for (let i = 0; i < s.size + 2; i++) s.st = (Math.random() < 0.65 ? f[k[0][0]](s.st, TT.rint(1, 9)) : f[k[1][0]](s.st)).st;
          doOp(k[0][0], TT.rint(1, 9));
        }
      };

      // ---------- Drawing ----------
      const cls = (h, i) => (h.ok || []).includes(i) ? 'ok' : (h.bad || []).includes(i) ? 'bad' : (h.cur || []).includes(i) ? 'cur' : (h.cmp || []).includes(i) ? 'cmp' : '';
      const T = (x, y, t, c = '') => `<text x="${x}" y="${y}" class="${c}">${esc(t)}</text>`;
      const arrow = (x1, y1, x2, y2, col = 'currentColor') => { const a = Math.atan2(y2 - y1, x2 - x1), h = 7; return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="stroke:${col}"/><path d="M${x2} ${y2}L${x2 - h * Math.cos(a - .45)} ${y2 - h * Math.sin(a - .45)}L${x2 - h * Math.cos(a + .45)} ${y2 - h * Math.sin(a + .45)}z" style="fill:${col};stroke:none"/>`; };
      const val = v => v === null ? '' : String(v);
      const pic = {
        stack: (st, h) => {
          const n = st.size, ch = Math.min(36, 250 / n), x = 190, w = 110, y0 = 280;
          let g = T(245, 16, 'stack', 'sm');
          for (let i = 0; i < n; i++) {
            const y = y0 - (i + 1) * ch, live = i <= st.top;
            g += `<rect x="${x}" y="${y}" width="${w}" height="${ch}" class="${cls(h, i) || (live ? 'in' : '')}"/>` + `<text x="${x + w / 2}" y="${y + ch / 2}" class="${live ? '' : 'stale'}">${esc(val(st.a[i]))}</text>` + T(x - 18, y + ch / 2, i, 'sm');
          }
          const ty = st.top === -1 ? y0 + 10 : y0 - (st.top + .5) * ch;
          g += arrow(x + w + 70, ty, x + w + 6, ty, 'var(--red)') + T(x + w + 100, ty, `top = ${st.top}`, 'ptr') + T(100, 150, `size = ${n}`, 'sm');
          return g;
        },
        queue: (st, h) => {
          const n = st.size, cw = Math.min(60, 440 / n), x0 = 240 - n * cw / 2, y = 120;
          let g = '';
          for (let i = 0; i < n; i++) {
            const live = i >= st.front && i <= st.rear;
            g += `<rect x="${x0 + i * cw}" y="${y}" width="${cw}" height="48" class="${cls(h, i) || (live ? 'in' : '')}"/>` + `<text x="${x0 + i * cw + cw / 2}" y="${y + 24}" class="${live ? '' : 'stale'}">${esc(val(st.a[i]))}</text>` + T(x0 + i * cw + cw / 2, y + 62, i, 'sm');
          }
          const cl = x => Math.max(40, Math.min(440, x)), fx = cl(x0 + (st.front + .5) * cw), rx = cl(x0 + (st.rear + .5) * cw);
          g += arrow(fx, 60, fx, y - 4, 'var(--red)') + T(fx, 48, `front = ${st.front}`, 'ptr') + arrow(rx, 230, rx, y + 72, 'var(--blue)') + `<text x="${rx}" y="244" class="ptr" style="fill:var(--blue)">rear = ${st.rear}</text>`;
          g += T(240, 284, st.front > st.rear ? 'Empty (front > rear)' : `${st.rear - st.front + 1} item${st.rear > st.front ? 's' : ''}: ${dx.queueItems(st).join(', ')}`, 'sm');
          return g;
        },
        cqueue: (st, h) => {
          const n = st.size, R = 100, cx = 240, cy = 150, live = new Set(Array.from({ length: st.count }, (_, i) => (st.front + i) % n));
          let g = `<circle cx="${cx}" cy="${cy}" r="${R}" style="fill:none;stroke-dasharray:4 6;opacity:.4"/>`;
          for (let i = 0; i < n; i++) {
            const a = -Math.PI / 2 + i * 2 * Math.PI / n, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
            g += `<rect x="${x - 24}" y="${y - 20}" width="48" height="40" rx="6" class="${cls(h, i) || (live.has(i) ? 'in' : '')}"/>` + `<text x="${x}" y="${y}" class="${live.has(i) || cls(h, i) ? '' : 'stale'}">${esc(val(st.a[i]))}</text>`;
            g += T(cx + (R - 40) * Math.cos(a), cy + (R - 40) * Math.sin(a), i, 'sm');
            const lab = [i === st.front && `front`, i === (st.rear + n) % n && st.rear !== -1 && 'rear'].filter(Boolean).join(' & ');
            if (lab) { const c = Math.cos(a), sn = Math.sin(a); g += `<text x="${x + (c > .2 ? 30 : c < -.2 ? -30 : 0)}" y="${y + (Math.abs(c) <= .2 ? 30 * Math.sign(sn) : 0)}" class="ptr" style="text-anchor:${c > .2 ? 'start' : c < -.2 ? 'end' : 'middle'}">${lab}</text>`; }
          }
          g += T(cx, cy - 10, `count = ${st.count}`) + T(cx, cy + 12, `front = ${st.front}, rear = ${st.rear}`, 'sm');
          return g;
        },
        list: (st, h) => {
          const N = st.nodes, order = []; for (let p = st.head; p !== -1 && order.length <= N.length; p = N[p].next) order.push(p);
          const w = 42, gap = 10, x0 = 52;
          let g = T(20, 60, 'head', 'ptr') + (order.length ? arrow(37, 60, x0, 60, 'var(--red)') : T(100, 60, '→ −1 (empty list)', 'sm'));
          order.forEach((p, k) => {
            const x = x0 + k * (w + gap), y = 40, c = cls(h, p) || (h.prev === p ? 'cmp' : h.at === p ? 'cur' : 'in');
            g += `<rect x="${x}" y="${y}" width="${w * .6}" height="40" class="${c}"/><rect x="${x + w * .6}" y="${y}" width="${w * .4}" height="40"/>` + T(x + w * .3, y + 20, N[p].data) + `<circle cx="${x + w * .8}" cy="${y + 20}" r="3" style="fill:currentColor"/>`;
            g += T(x + w * .3, y - 10, `[${p}]`, 'sm');
            if (h.prev === p) g += T(x + w / 2, y + 54, 'prev', 'ptr');
            if (h.at === p) g += `<text x="${x + w / 2}" y="${y + 54}" class="ptr" style="fill:var(--blue)">cur</text>`;
            g += k < order.length - 1 ? arrow(x + w * .8, y + 20, x + w + gap, y + 20) : T(x + w + 9, y + 20, '−1', 'sm');
          });
          // The node not yet linked in (cur during an insert) is drawn under the chain
          const loose = (h.cur || []).concat(h.ok || []).find(p => !order.includes(p) && N[p] && N[p].data !== null);
          if (loose !== undefined && !order.includes(loose)) g += `<rect x="190" y="100" width="70" height="28" class="cur"/>` + T(225, 114, `new: ${N[loose].data}`) + T(300, 114, `node [${loose}]`, 'sm');
          // Array table
          const cw = 50, tx = 480 / 2 - N.length * cw / 2 + 20, ty = 160;
          g += T(tx - 30, ty + 12, 'index', 'sm') + T(tx - 30, ty + 40, 'data', 'sm') + T(tx - 30, ty + 68, 'next', 'sm');
          const used = new Set(order);
          N.forEach((nd, i) => {
            const c = cls(h, i) || (used.has(i) ? 'in' : '');
            g += T(tx + i * cw + cw / 2, ty + 12, i, 'sm') + `<rect x="${tx + i * cw}" y="${ty + 26}" width="${cw}" height="28" class="${c}"/><rect x="${tx + i * cw}" y="${ty + 54}" width="${cw}" height="28" class="${c}"/>` +
              `<text x="${tx + i * cw + cw / 2}" y="${ty + 40}" class="${used.has(i) ? '' : 'stale'}">${esc(val(nd.data))}</text>` + T(tx + i * cw + cw / 2, ty + 68, nd.next);
          });
          g += `<text x="${tx}" y="${ty + 106}" class="ptr" style="text-anchor:start">head = ${st.head}</text><text x="${tx + 110}" y="${ty + 106}" class="ptr" style="text-anchor:start;fill:var(--blue)">free = ${st.free}${st.free === -1 ? ' (full)' : `  →  free list: ${dx.freeChain(st).join(' → ')} → −1`}</text>`;
          return g;
        },
        bst: (st, h) => {
          const N = st.nodes; if (st.root === -1) return T(240, 150, 'Empty tree: root is None', 'sm');
          const pos = {}; let k = 0; const H = dx.bstHeight(st), dy = Math.min(60, 240 / Math.max(1, H - 1 || 1));
          const lay = (p, d) => { if (p === -1) return; lay(N[p].left, d + 1); pos[p] = [0, 26 + d * dy, k++]; lay(N[p].right, d + 1); };
          lay(st.root, 0); const cnt = k, dxp = 440 / Math.max(1, cnt);
          Object.values(pos).forEach(q => { q[0] = 20 + dxp * (q[2] + .5); });
          const path = h.path || []; let g = '';
          N.forEach((nd, p) => ['left', 'right'].forEach(sd => { const c = nd[sd]; if (c !== -1 && pos[c]) g += `<line x1="${pos[p][0]}" y1="${pos[p][1]}" x2="${pos[c][0]}" y2="${pos[c][1]}" class="${path.includes(p) && path.includes(c) ? 'path' : ''}"/>`; }));
          const r = Math.min(17, dxp / 2 - 1);
          N.forEach((nd, p) => { if (!pos[p]) return; g += `<circle cx="${pos[p][0]}" cy="${pos[p][1]}" r="${r}" class="${cls(h, p) || (path.includes(p) ? 'in' : '')}"/><text x="${pos[p][0]}" y="${pos[p][1]}" style="font-size:${r < 14 ? 12 : 15}px">${nd.data}</text>`; });
          if (h.out) g += `<text x="10" y="290" style="text-anchor:start;fill:var(--blue)">Output: ${h.out.join(', ')}</text>`;
          return g;
        }
      };
      const draw = () => {
        const z = s.steps[s.i], st = z.snap;
        $('dx-svg').innerHTML = pic[s.m](st, z.hl);
        $('dx-msg').textContent = z.msg;
        el.querySelectorAll('#dx-code div').forEach(d => d.classList.toggle('dx-now', +d.dataset.l === z.line));
        const f = [`Step <b>${s.i + 1} of ${s.steps.length}</b>`];
        if (s.m === 'stack') f.push(`Items, bottom to top: <b>${esc(st.a.slice(0, st.top + 1).join(', ') || 'none')}</b>`, st.top === st.size - 1 ? '<b>Full</b>: top == size − 1' : st.top === -1 ? '<b>Empty</b>: top == −1' : `${st.top + 1} of ${st.size} used`);
        if (s.m === 'queue') f.push(`Items, front to rear: <b>${esc(dx.queueItems(st).join(', ') || 'none')}</b>`, st.rear === st.size - 1 ? `<b>Full</b>: rear == size − 1${st.front > 0 ? `, yet ${st.front} slot${st.front > 1 ? 's are' : ' is'} wasted at the start` : ''}` : st.front > st.rear ? '<b>Empty</b>: front > rear' : '');
        if (s.m === 'cqueue') f.push(`Items, front to rear: <b>${esc(dx.cqItems(st).join(', ') || 'none')}</b>`, st.count === st.size ? '<b>Full</b>: count == size' : st.count === 0 ? '<b>Empty</b>: count == 0' : `${st.count} of ${st.size} used`, 'Next free slot: (rear + 1) % size');
        if (s.m === 'list') f.push(`Following the pointers from head: <b>${dx.listItems(st).join(' → ') || 'empty'}</b>`, `Free nodes: <b>${dx.freeChain(st).length}</b>`);
        if (s.m === 'bst') f.push(`Nodes: <b>${st.nodes.length}</b>, height: <b>${dx.bstHeight(st)}</b> level${dx.bstHeight(st) === 1 ? '' : 's'}`, 'Blue = path followed, yellow = looking now, green = found / added, red = duplicate');
        $('dx-facts').innerHTML = f.filter(Boolean).map(x => `<li>${x}</li>`).join('');
        $('dx-play').textContent = s.play ? '❚❚ Pause' : '▶ Play';
      };
      const stop = () => { clearInterval(s.play); s.play = null; };
      const step = d => { s.i = Math.max(0, Math.min(s.steps.length - 1, s.i + d)); draw(); };
      $('dx-step').onclick = () => { stop(); step(1); };
      $('dx-back').onclick = () => { stop(); step(-1); };
      $('dx-end').onclick = () => { stop(); s.i = s.steps.length - 1; draw(); };
      $('dx-play').onclick = () => {
        if (s.play) { stop(); draw(); return; }
        if (s.i >= s.steps.length - 1) s.i = 0;
        s.play = setInterval(() => { if (!el.isConnected) return stop(); if (s.i >= s.steps.length - 1) { stop(); draw(); return; } step(1); }, 900); draw();
      };
      el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => mode(b.dataset.m));

      // ---------- Challenge ----------
      let ans;
      const newQ = () => { const q = dx.makeQ(s.m, TT.level('dx')); ans = q.ans; $('dx-q').textContent = q.q; $('dx-a').value = ''; $('dx-r').textContent = ''; };
      $('dx-cnew').onclick = newQ;
      $('dx-chk').onclick = () => {
        const ok = dx.check({ ans }, $('dx-a').value);
        $('dx-r').textContent = ok ? 'Correct, well done!' : `Not yet. The answer is ${ans.replace(/,/g, ', ')}.`; $('dx-r').className = ok ? 'ok' : 'bad';
      };
      mode('stack');
    }
  };
  // Printable worksheet questions (worksheet.js): the challenge above as plain text.
  TT.qmakers.datastruct = { make: lv => { const Q = TT.dx.makeQ(TT.pick(['stack', 'queue', 'cqueue', 'list', 'bst']), lv); return { q: Q.q, a: Q.ans }; } };
})(globalThis.TT = globalThis.TT || {});
