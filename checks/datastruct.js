// Checks for data structures: node checks/datastruct.js
const assert = require('assert');
require('../app.js');
require('../tools/datastruct.js');
const D = globalThis.TT.dx;
const eq = assert.deepStrictEqual;
// Every step's line must exist in the code it belongs to
const linesOk = (r, code) => { const n = code.split('\n').length; r.steps.forEach(z => assert.ok(z.line >= 1 && z.line <= n, `line ${z.line} > ${n}: ${z.msg}`)); };

// ---- Stack (size 3): push 4, 9, 2, then a 4th push overflows; pops come back LIFO; pop on empty underflows
let st = D.stackNew(3);
['4', 9, 2].forEach(v => { const r = D.push(st, v); linesOk(r, D.CODE.stack.push); assert.equal(r.out, true); st = r.st; });
assert.equal(st.top, 2);
let r = D.push(st, 7); assert.equal(r.out, false); eq(r.st, st);                       // overflow: unchanged
eq(D.stackNew(3).a, [null, null, null]);
const popped = []; for (let i = 0; i < 3; i++) { r = D.pop(st); linesOk(r, D.CODE.stack.pop); popped.push(r.out); st = r.st; }
eq(popped, [2, 9, '4']); assert.equal(st.top, -1);
r = D.pop(st); assert.equal(r.out, null); assert.equal(r.st.top, -1);                   // underflow
assert.equal(st.a[0], '4');                                                             // pop does not erase memory

// ---- Linear queue (size 4): A B C in, A out → front 1, rear 2. Fill to rear 3, then "full" with a free slot at 0
let q = D.apply(D.queueNew(4), [['enqueue', 'A'], ['enqueue', 'B'], ['enqueue', 'C'], ['dequeue']]);
eq(q.outs, [true, true, true, 'A']); assert.equal(q.st.front, 1); assert.equal(q.st.rear, 2); eq(D.queueItems(q.st), ['B', 'C']);
q = D.apply(q.st, [['enqueue', 'D'], ['enqueue', 'E']]);
eq(q.outs, [true, false]);                                                              // rear == size − 1: full though slot 0 is free
q = D.apply(q.st, [['dequeue'], ['dequeue'], ['dequeue'], ['dequeue']]);
eq(q.outs, ['B', 'C', 'D', null]); assert.ok(q.st.front > q.st.rear);

// ---- Circular queue (size 4), worked by hand:
// enq 1,2,3 → front 0 rear 2 count 3; deq ×2 → front 2, count 1; enq 4 → rear 3; enq 5 → rear (3+1)%4 = 0 (wraps); enq 6 → rear 1, count 4 = full
let c = D.apply(D.cqueueNew(4), [['cenqueue', 1], ['cenqueue', 2], ['cenqueue', 3], ['cdequeue'], ['cdequeue'], ['cenqueue', 4], ['cenqueue', 5], ['cenqueue', 6]]);
eq(c.outs, [true, true, true, 1, 2, true, true, true]);
assert.equal(c.st.front, 2); assert.equal(c.st.rear, 1); assert.equal(c.st.count, 4); eq(D.cqItems(c.st), [3, 4, 5, 6]);
r = D.cenqueue(c.st, 7); assert.equal(r.out, false); linesOk(r, D.CODE.cqueue.enqueue);  // full: count == size
assert.ok(r.steps.some(z => /full/.test(z.msg)));
c = D.apply(c.st, [['cdequeue'], ['cdequeue'], ['cdequeue'], ['cdequeue'], ['cdequeue']]);
eq(c.outs, [3, 4, 5, 6, null]); assert.equal(c.st.count, 0); assert.equal(c.st.front, 2); // front wrapped 2→3→0→1→2
r = D.cenqueue(D.cqueueNew(5), 9); assert.ok(r.steps.some(z => z.msg === 'rear = (-1 + 1) % 5 = 0'));

// ---- Ordered linked list with a free list (8 nodes). Insert 20, 50, 35 → nodes 0, 1, 2; order 20 → 35 → 50
let L = D.listNew(8);
eq(D.freeChain(L), [0, 1, 2, 3, 4, 5, 6, 7]);
[20, 50, 35].forEach(v => { const x = D.listInsert(L, v); linesOk(x, D.CODE.list.insert); L = x.st; });
eq(D.listItems(L), [20, 35, 50]);
assert.equal(L.head, 0); assert.equal(L.nodes[0].next, 2); assert.equal(L.nodes[2].next, 1); assert.equal(L.nodes[1].next, -1); assert.equal(L.free, 3);
L = D.listInsert(L, 5).st; assert.equal(L.head, 3); assert.equal(L.nodes[3].next, 0);  // new smallest becomes head
// Delete 35 (node 2): 20's next becomes 50's node, node 2 goes to the front of the free list
r = D.listDelete(L, 35); linesOk(r, D.CODE.list.delete); L = r.st;
eq(D.listItems(L), [5, 20, 50]); assert.equal(L.nodes[0].next, 1); assert.equal(L.free, 2); assert.equal(L.nodes[2].next, 4);
r = D.listDelete(L, 5); L = r.st; assert.equal(L.head, 0); eq(D.listItems(L), [20, 50]);  // delete the head
r = D.listDelete(L, 99); assert.equal(r.out, false); eq(r.st, L);                        // not found
L = D.listInsert(L, 40).st; assert.equal(L.nodes[L.head].next, 3);                        // reuses node 3 (last freed)
eq(D.listItems(L), [20, 40, 50]);
let full = D.listNew(2); full = D.listInsert(full, 1).st; full = D.listInsert(full, 2).st;
r = D.listInsert(full, 3); assert.equal(r.out, false); eq(r.st, full);                   // no free nodes

// ---- Binary search tree: 50 30 70 20 40 60 80 (a balanced tree)
let T = D.bstBuild([50, 30, 70, 20, 40, 60, 80]);
assert.equal(D.bstHeight(T), 3);
eq(D.bstTraverse(T, 'inorder').out, [20, 30, 40, 50, 60, 70, 80]);
eq(D.bstTraverse(T, 'preorder').out, [50, 30, 20, 40, 70, 60, 80]);
eq(D.bstTraverse(T, 'postorder').out, [20, 40, 30, 60, 80, 70, 50]);
['inorder', 'preorder', 'postorder'].forEach(o => linesOk(D.bstTraverse(T, o), D.CODE.bst[o]));
// print lines: in-order prints on line 4, pre-order on 3, post-order on 5
eq(D.bstTraverse(T, 'preorder').steps.filter(z => /^print/.test(z.msg)).map(z => z.line), Array(7).fill(3));
eq(D.bstTraverse(T, 'postorder').steps.filter(z => /^print/.test(z.msg)).map(z => z.line), Array(7).fill(5));
// Search paths: present and absent
eq(D.bstSearch(T, 60).out, [50, 70, 60]);
r = D.bstSearch(T, 65); assert.equal(r.out, null); eq(r.steps[r.steps.length - 1].hl.path.map(i => T.nodes[i].data), [50, 70, 60]);
linesOk(r, D.CODE.bst.search);
// Insert 35 goes right of 30, left of 40; duplicates are refused
r = D.bstInsert(T, 35); linesOk(r, D.CODE.bst.insert); const n35 = r.st.nodes.length - 1;
assert.equal(r.st.nodes[3 + 1].left, n35);                                               // node 4 is 40
r = D.bstInsert(T, 40); assert.equal(r.out, false); eq(r.st, T);
// In-order is sorted for random trees; a sorted insert order makes a lopsided tree
for (let k = 0; k < 30; k++) { const v = [...new Set(Array.from({ length: 12 }, () => Math.floor(Math.random() * 99)))]; eq(D.bstTraverse(D.bstBuild(v), 'inorder').out, v.slice().sort((a, b) => a - b)); }
assert.equal(D.bstHeight(D.bstBuild([1, 2, 3, 4, 5])), 5);
eq(D.bstTraverse(D.bstNew(), 'inorder').out, []);
assert.equal(D.bstSearch(D.bstNew(), 3).out, null);
console.log('datastruct ok');
