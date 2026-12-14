(TT => {
  const PY = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';

  // Turn a Python error report into plain English for a 13–16 year old.
  TT.pyExplain = report => {
    const lines = String(report || '').trim().split('\n'), last = lines[lines.length - 1] || '';
    const m = last.match(/^(\w+)(?::\s*(.*))?$/) || [], type = m[1] || 'Error', msg = m[2] || '';
    const at = [...String(report).matchAll(/File "main\.py", line (\d+)/g)].pop(), line = at ? +at[1] : null;
    const L = line ? `line ${line}` : 'your program', q = (msg.match(/'([^']+)'/) || [])[1];
    const text = {
      SyntaxError: `Python could not understand ${L}. Look for a missing colon : at the end of an if, elif, else, for, while or def line, a bracket or quote that is opened but not closed, or = where you meant == in a comparison.`,
      IndentationError: `The spaces at the start of ${L} are wrong. Every line inside an if, for, while or def must be pushed in by 4 spaces, and lines in the same block must line up exactly.`,
      TabError: `${L} mixes tabs and spaces at the start. Use 4 spaces only.`,
      NameError: `${L} uses the name ${q ? `"${q}"` : 'something'}, but Python has never heard of it. Check the spelling and capitals, make sure the variable is given a value on an earlier line, and put quotes around words that are meant to be text.`,
      TypeError: `${L} mixes types that do not go together, such as adding text and a number ("5" + 3). Remember input() always gives text: use int(input()) for a whole number, or str(n) to join a number into a sentence.`,
      ZeroDivisionError: `${L} divides by zero, which has no answer. Check the value of the number you divide by, or use an if to avoid dividing when it is 0.`,
      IndexError: `${L} asks for a list position that does not exist. Positions start at 0, so a list of 3 items has positions 0, 1 and 2 only. Check your loop range and use len(list).`,
      ValueError: `${L} got a value of the right type but it does not make sense, e.g. int("abc") or int("3.5"). Check what was typed in the Input box.`,
      EOFError: `${L} called input() but there are no more lines in the Input box. Add one line of input for each input() your program runs.`,
      KeyError: `${L} looks up a dictionary key that is not there.`,
      AttributeError: `${L} uses a method or property that this type of value does not have. Check the spelling, e.g. .append() is for lists, .upper() is for strings.`
    }[type] || `${L} caused a ${type}. Read the last line of the message for the reason.`;
    return { type, msg, line, text: text[0].toUpperCase() + text.slice(1) };
  };

  // Runs inside the worker. Fresh namespace per run; input() reads the Input box lines; traceback keeps only the student's frames.
  const RUNNER = `
import sys, traceback, linecache
def _run(src, text):
    lines = text.split('\\n') if text else []
    def _input(prompt=''):
        print(prompt, end='')
        if not lines:
            print()
            raise EOFError('the Input box has no more lines')
        v = lines.pop(0)
        print(v)
        return v
    linecache.cache['main.py'] = (len(src), None, src.splitlines(True), 'main.py')
    ns = {'__name__': '__main__', 'input': _input}
    try:
        exec(compile(src, 'main.py', 'exec'), ns)
        return ''
    except SystemExit:
        return ''
    except BaseException as e:
        fr = [f for f in traceback.extract_tb(e.__traceback__) if f.filename == 'main.py']
        out = ''.join(traceback.format_list(fr))
        if out: out = 'Traceback (most recent call last):\\n' + out
        return out + ''.join(traceback.format_exception_only(type(e), e))
    finally:
        sys.stdout.flush()
`;
  const WORKER = `let py;
self.onmessage = async e => {
  try {
    if (!py) {
      postMessage({ t: 'status', s: 'dl' });
      importScripts('${PY}pyodide.js');
      postMessage({ t: 'status', s: 'start' });
      py = await loadPyodide({ indexURL: '${PY}' });
      py.setStdout({ batched: s => postMessage({ t: 'out', s }) });
      py.setStderr({ batched: s => postMessage({ t: 'out', s }) });
      py.runPython(${JSON.stringify(RUNNER)});
      postMessage({ t: 'status', s: 'ready' });
    }
    postMessage({ t: 'done', err: py.globals.get('_run')(e.data.code, e.data.text) });
  } catch (x) { postMessage({ t: 'fail', s: String(x && x.message || x) }); }
};`;

  TT.pyExamples = {
    'Hello': ['print("Hello, world!")\nprint("My first Python program")\n\n# Lines starting with # are comments: Python ignores them.\nname = "Ali"\nprint("Hello,", name)\n', ''],
    'Input and output': ['# input() reads one line from the Input box. It always gives text (a string).\nname = input("What is your name? ")\nage = int(input("How old are you? "))   # int() turns the text into a whole number\nprint("Hi", name + "!")\nprint("Next year you will be", age + 1)\n', 'Mei Ling\n14'],
    'If / else grades': ['mark = int(input("Enter your mark: "))\n\nif mark >= 75:\n    grade = "A"\nelif mark >= 60:\n    grade = "B"\nelif mark >= 50:\n    grade = "C"\nelse:\n    grade = "Fail"\n\nprint("Your grade is", grade)\n', '68'],
    'Loops': ['# A for loop repeats a fixed number of times.\nfor i in range(1, 6):\n    print(i, "x 7 =", i * 7)\n\n# A while loop repeats while a condition is True.\ncount = 10\nwhile count > 0:\n    print(count, end=" ")\n    count = count - 3\nprint()\nprint("Lift off!")\n', ''],
    'Lists and functions': ['def average(numbers):\n    """Return the mean of a list of numbers."""\n    total = 0\n    for n in numbers:\n        total = total + n\n    return total / len(numbers)\n\nmarks = [72, 85, 64, 90]\nmarks.append(58)\nprint("Marks:", marks)\nprint("Highest:", max(marks))\nprint("Average:", round(average(marks), 1))\nprint("First mark is", marks[0], "and last is", marks[-1])\n', ''],
    'Bank account': ['# A small project. Each Input line is a command: d 50 (deposit), w 20 (withdraw) or q (quit).\nbalance = 100\nprint("Starting balance: $", balance)\n\nwhile True:\n    cmd = input("Command: ")\n    if cmd == "q":\n        break\n    action, amount = cmd.split()\n    amount = int(amount)\n    if action == "d":\n        balance = balance + amount\n        print("Deposited", amount)\n    elif action == "w":\n        if amount > balance:\n            print("Not enough money!")\n        else:\n            balance = balance - amount\n            print("Withdrew", amount)\n    print("Balance is now", balance)\n\nprint("Goodbye")\n', 'd 50\nw 30\nw 500\nq'],
    'Find the bug': ['# This program has a bug. Press Run and read the explanation.\nprices = [2.50, 1.20, 3.00]\ntotal = 0\nfor p in prices:\n    total = total + p\nprint("Total:", Total)\n', '']
  };

  // lv: 1 Easy, 2 Medium (the original six), 3 Hard. model = one correct program, out = its output lines (used by checks/code.js).
  TT.pyChallenges = [
    { task: 'Print the numbers 1 to 5, one on each line, using a loop.', input: '', ok: (o, c) => o.join() === '1,2,3,4,5' && /\b(for|while)\b/.test(c), model: 'for i in range(1, 6):\n    print(i)', out: ['1', '2', '3', '4', '5'] },
    { task: 'Use a loop to add up 1 + 2 + 3 + … + 100 and print the total.', input: '', ok: (o, c) => o[o.length - 1] === '5050' && /\b(for|while)\b/.test(c), model: 't = 0\nfor i in range(1, 101):\n    t = t + i\nprint(t)', out: ['5050'] },
    { task: 'The Input box has a number of seconds (200). Print it as minutes and seconds, exactly like: 3 min 20 s  (hint: // and %).', input: '200', ok: o => o[o.length - 1] === '3 min 20 s', model: 's = int(input())\nprint(s // 60, "min", s % 60, "s")', out: ['3 min 20 s'] },
    { task: 'Write a function is_even(n) that returns True or False. Then print(is_even(7)) and print(is_even(10)).', input: '', ok: (o, c) => o.slice(-2).join() === 'False,True' && /def\s+is_even/.test(c), model: 'def is_even(n):\n    return n % 2 == 0\nprint(is_even(7))\nprint(is_even(10))', out: ['False', 'True'] },
    { task: 'marks = [56, 78, 91, 45]. Print the highest mark using a loop, without using max().', input: '', ok: (o, c) => o[o.length - 1] === '91' && !/max\s*\(/.test(c) && /\bfor\b/.test(c), model: 'marks = [56, 78, 91, 45]\nbest = marks[0]\nfor m in marks:\n    if m > best:\n        best = m\nprint(best)', out: ['91'] },
    { task: 'Read a word from the Input box (python) and print it backwards.', input: 'python', ok: o => o[o.length - 1] === 'nohtyp', model: 'print(input()[::-1])', out: ['nohtyp'] },
    { lv: 1, task: 'Print exactly: Hello, world!', input: '', ok: o => o[o.length - 1] === 'Hello, world!', model: 'print("Hello, world!")', out: ['Hello, world!'] },
    { lv: 1, task: 'The Input box has a name (Sam). Read it with input() and print: Hello Sam', input: 'Sam', ok: (o, c) => /^Hello,? Sam!?$/.test(o[o.length - 1] || '') && /input\s*\(/.test(c), model: 'name = input()\nprint("Hello", name)', out: ['Hello Sam'] },
    { lv: 1, task: 'The Input box has a number (7). Read it, turn it into a whole number with int(), and print double it.', input: '7', ok: (o, c) => o[o.length - 1] === '14' && /int\s*\(/.test(c), model: 'n = int(input())\nprint(n * 2)', out: ['14'] },
    { lv: 1, task: 'Use a for loop to print the 3 times table from 3 to 15, one number on each line.', input: '', ok: (o, c) => o.join() === '3,6,9,12,15' && /\bfor\b/.test(c), model: 'for i in range(1, 6):\n    print(i * 3)', out: ['3', '6', '9', '12', '15'] },
    { lv: 3, task: 'The Input box has 5 marks on one line: 56 78 91 45 62. Read them, then print their mean rounded to 1 decimal place.', input: '56 78 91 45 62', ok: o => o[o.length - 1] === '66.4', model: 'marks = [int(x) for x in input().split()]\nprint(round(sum(marks) / len(marks), 1))', out: ['66.4'] },
    { lv: 3, task: 'Validation: keep reading a mark with input() until it is from 0 to 100, then print: Valid: 85. (The Input box has -5, 120 and 85 on separate lines.)', input: '-5\n120\n85', ok: (o, c) => o[o.length - 1] === 'Valid: 85' && /\bwhile\b/.test(c), model: 'mark = int(input())\nwhile mark < 0 or mark > 100:\n    mark = int(input())\nprint("Valid:", mark)', out: ['Valid: 85'] },
    { lv: 3, task: 'Read a word from the Input box (programming) and use a loop to count its vowels (a, e, i, o, u). Print the count.', input: 'programming', ok: (o, c) => o[o.length - 1] === '3' && /\b(for|while)\b/.test(c), model: 'n = 0\nfor ch in input():\n    if ch in "aeiou":\n        n = n + 1\nprint(n)', out: ['3'] },
    { lv: 3, task: 'Write a function is_prime(n) that returns True or False. Use it to print every prime number below 30.', input: '', ok: (o, c) => o.join(' ').split(/[\s,]+/).join(' ') === '2 3 5 7 11 13 17 19 23 29' && /def\s+is_prime/.test(c), model: 'def is_prime(n):\n    if n < 2:\n        return False\n    for d in range(2, n):\n        if n % d == 0:\n            return False\n    return True\nfor n in range(30):\n    if is_prime(n):\n        print(n)', out: ['2', '3', '5', '7', '11', '13', '17', '19', '23', '29'] },
    { lv: 3, task: 'names = ["Ali", "Ben", "Chen", "Dina"]. Read a name from the Input box (Chen). Use a loop (not .index() or in) to print its position counting from 0, or -1 if it is not in the list.', input: 'Chen', ok: (o, c) => o[o.length - 1] === '2' && /\b(for|while)\b/.test(c) && !/\.index\s*\(/.test(c), model: 'names = ["Ali", "Ben", "Chen", "Dina"]\nt = input()\npos = -1\nfor i in range(len(names)):\n    if names[i] == t:\n        pos = i\nprint(pos)', out: ['2'] },
    { lv: 3, task: 'FizzBuzz: print the numbers 1 to 15, one per line, but print Fizz for multiples of 3, Buzz for multiples of 5 and FizzBuzz for multiples of both.', input: '', ok: o => o.join() === '1,2,Fizz,4,Buzz,Fizz,7,8,Fizz,Buzz,11,Fizz,13,14,FizzBuzz', model: 'for i in range(1, 16):\n    if i % 15 == 0:\n        print("FizzBuzz")\n    elif i % 3 == 0:\n        print("Fizz")\n    elif i % 5 == 0:\n        print("Buzz")\n    else:\n        print(i)', out: '1,2,Fizz,4,Buzz,Fizz,7,8,Fizz,Buzz,11,Fizz,13,14,FizzBuzz'.split(',') }
  ];
  // A random challenge at this level, not the same as the last one.
  TT.pyPick = (level = 2, prev = null, rnd = Math.random) => { const c = TT.pyChallenges.filter(x => (x.lv || 2) === level && x !== prev); return c[Math.floor(rnd() * c.length)]; };

  TT.tools.code = {
    name: 'Python lab', subject: 'Computing', level: 'Sec 3–4', blurb: 'Write and run real Python in the browser, with input, examples and errors explained in plain English.',
    mount(el) {
      const names = Object.keys(TT.pyExamples);
      el.classList.add('py-root');
      el.innerHTML = `<style>
        .py-root [hidden]{display:none!important}
        .py-ed{display:grid;grid-template-columns:auto 1fr;border:2px solid var(--line);border-radius:10px;overflow:hidden;background:var(--bg);height:360px}
        .py-gut,.py-ta{font:15px/1.5 ui-monospace,Consolas,monospace!important}
        .py-gut{margin:0;padding:10px 8px;text-align:right;background:var(--soft);color:var(--ink);opacity:.75;overflow:hidden;user-select:none;min-width:2.6em}
        .py-gut span{display:block}.py-gut span.py-bad{background:var(--bad);color:#fff;border-radius:4px}
        .py-ta{border:0!important;border-radius:0!important;margin:0!important;padding:10px!important;resize:none;white-space:pre;overflow:auto;tab-size:4;width:100%;height:100%;min-height:0!important;box-shadow:none!important}
        .py-out{margin:0;min-height:140px;max-height:320px;overflow:auto;white-space:pre-wrap;background:#14161f;color:#f3f1ea;border-radius:10px;padding:10px;font:14px/1.45 ui-monospace,Consolas,monospace}
        .py-out .py-e{color:#ff8f9f}.py-out .py-s{color:#9fb4ff}
        .py-in{font:14px/1.4 ui-monospace,Consolas,monospace;width:100%;min-height:70px}
      </style>
      <div class="split">
        <div>
          <div class="chips row" id="py-ex" aria-label="Example programs">${names.map(n => `<button class="chip" data-n="${TT.esc(n)}">${TT.esc(n)}</button>`).join('')}</div>
          <div id="py-ask" class="row" hidden><span>Replace your code with this example?</span><button id="py-yes">Yes, replace</button><button id="py-no">No, keep mine</button></div>
          <label for="py-ta">Your program</label>
          <div class="py-ed"><pre class="py-gut" id="py-gut" aria-hidden="true"></pre><textarea id="py-ta" class="py-ta" wrap="off" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea></div>
          <div class="row"><button class="pri" id="py-run">▶ Run</button><button id="py-stop" disabled>■ Stop</button><button id="py-save">Save .py</button><button id="py-load">Open .py</button><input type="file" id="py-file" accept=".py,.txt,text/plain" hidden></div>
          <p class="note">Tab adds 4 spaces. Shift+Tab removes them. Ctrl+Enter runs.</p>
        </div>
        <div>
          <label for="py-in">Input box: one line for each input()</label>
          <textarea id="py-in" class="py-in" spellcheck="false"></textarea>
          <p class="note" id="py-st" aria-live="polite">Python loads the first time you press Run (about 10 MB, then it is cached).</p>
          <pre class="py-out" id="py-out" aria-live="polite" aria-label="Output"></pre>
          <div class="card" id="py-why" hidden></div>
          <div class="card"><b>Challenge</b><p id="py-q"></p>
            <div class="row"><button class="pri" id="py-new">New challenge</button><button id="py-chk">Check my program</button>${TT.levelSel('py')}</div>
            <p id="py-r" aria-live="polite"></p></div>
        </div>
      </div>`;
      const $ = id => el.querySelector('#' + id), ta = $('py-ta'), gut = $('py-gut'), out = $('py-out');
      let loaded = '', pending = null, worker = null, busy = false, t0 = 0, phase = '', timer = null, nOut = 0, outLines = [], onDone = null, chal = null;

      const gutter = bad => { const n = ta.value.split('\n').length; gut.innerHTML = Array.from({ length: n }, (_, i) => `<span${i + 1 === bad ? ' class="py-bad"' : ''}>${i + 1}</span>`).join(''); gut.scrollTop = ta.scrollTop; };
      const load = n => { const [c, inp] = TT.pyExamples[n]; ta.value = loaded = c; $('py-in').value = inp; gutter(); el.querySelectorAll('#py-ex .chip').forEach(b => b.setAttribute('aria-pressed', b.dataset.n === n)); $('py-ask').hidden = true; };
      ta.oninput = () => gutter();
      ta.onscroll = () => { gut.scrollTop = ta.scrollTop; };
      ta.onkeydown = e => {
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(); return; }
        if (e.key !== 'Tab') return;
        e.preventDefault();
        const s = ta.selectionStart, v = ta.value;
        if (!e.shiftKey) { ta.setRangeText('    ', s, ta.selectionEnd, 'end'); }
        else { const ls = v.lastIndexOf('\n', s - 1) + 1, k = (v.slice(ls).match(/^ {1,4}/) || [''])[0].length; if (k) { ta.setRangeText('', ls, ls + k, 'end'); ta.selectionStart = ta.selectionEnd = Math.max(ls, s - k); } }
        gutter();
      };
      el.querySelectorAll('#py-ex .chip').forEach(b => b.onclick = () => {
        if (ta.value === loaded || !ta.value.trim()) return load(b.dataset.n);
        pending = b.dataset.n; $('py-ask').hidden = false; $('py-yes').focus();
      });
      $('py-yes').onclick = () => pending && load(pending);
      $('py-no').onclick = () => { $('py-ask').hidden = true; };

      const print = (s, cls) => { const sp = document.createElement('span'); if (cls) sp.className = cls; sp.textContent = s + '\n'; out.appendChild(sp); out.scrollTop = out.scrollHeight; };
      const status = s => { $('py-st').textContent = s; };
      const buttons = () => { $('py-run').disabled = busy; $('py-stop').disabled = !busy; $('py-chk').disabled = busy; };
      const finish = err => {
        busy = false; buttons();
        const why = $('py-why');
        if (err) {
          print(err.trimEnd(), 'py-e');
          const x = TT.pyExplain(err);
          why.hidden = false;
          why.innerHTML = `<b class="bad">${TT.esc(x.type)}${x.line ? ' on line ' + x.line : ''}</b><p>${TT.esc(x.text)}</p>`;
          gutter(x.line);
          if (x.line) { const ls = ta.value.split('\n'); ta.setSelectionRange(ls.slice(0, x.line - 1).join('\n').length + (x.line > 1), ls.slice(0, x.line).join('\n').length); }
        }
        status(err ? 'Finished with an error.' : `Finished in ${((performance.now() - t0) / 1000).toFixed(2)} s.`);
        const f = onDone; onDone = null; if (f) f(outLines, err);
      };
      const kill = why => { if (worker) worker.terminate(); worker = null; if (busy) { print(why, 'py-e'); busy = false; buttons(); status('Stopped. Python will restart on the next Run (a few seconds).'); onDone = null; } };
      const tick = () => {
        if (!el.isConnected) { clearInterval(timer); timer = null; kill(''); return; }
        if (!busy) return;
        const s = ((performance.now() - t0) / 1000).toFixed(0);
        if (phase === 'dl') status(`Loading Python 1/2: downloading… ${s} s`);
        else if (phase === 'start') status(`Loading Python 2/2: starting… ${s} s`);
        else if (phase === 'run' && performance.now() - t0 > 4000) status(`Still running after ${s} s. If it is stuck in a loop, press Stop.`);
      };
      const msg = ({ data: d }) => {
        if (d.t === 'status') { phase = d.s === 'ready' ? 'run' : d.s; if (d.s === 'ready') { t0 = performance.now(); status('Python ready. Running…'); } else tick(); }
        else if (d.t === 'out') { nOut++; outLines.push(d.s); print(d.s); if (nOut > 2000) kill('Stopped: more than 2000 lines of output. Is there a loop that never ends?'); }
        else if (d.t === 'done') finish(d.err);
        else if (d.t === 'fail') { kill(''); print('Python could not start: ' + d.s + '\nCheck the internet connection and try again.', 'py-e'); status('Could not load Python.'); }
      };
      const run = () => {
        if (busy) return;
        out.textContent = ''; $('py-why').hidden = true; gutter(); nOut = 0; outLines = [];
        if (!worker) {
          try { worker = new Worker(URL.createObjectURL(new Blob([WORKER], { type: 'text/javascript' }))); }
          catch (e) { print('This browser could not start a background worker: ' + e.message, 'py-e'); return; }
          worker.onmessage = msg;
          worker.onerror = e => { kill(''); print('Python stopped: ' + (e.message || 'worker error'), 'py-e'); };
          phase = 'dl';
        } else phase = 'run';
        if (!timer) timer = setInterval(tick, 500);
        busy = true; buttons(); t0 = performance.now(); status(phase === 'run' ? 'Running…' : 'Loading Python…');
        worker.postMessage({ code: ta.value, text: $('py-in').value.replace(/\n+$/, '') });
      };
      $('py-run').onclick = run;
      $('py-stop').onclick = () => kill('■ Stopped by you.');

      $('py-save').onclick = () => {
        const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ta.value], { type: 'text/x-python' })); a.download = 'program.py';
        document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      };
      $('py-load').onclick = () => $('py-file').click();
      $('py-file').onchange = e => {
        const f = e.target.files[0]; if (!f) return;
        const r = new FileReader(); r.onload = () => { ta.value = loaded = String(r.result).replace(/\r\n/g, '\n').replace(/\t/g, '    '); gutter(); status('Opened ' + f.name); }; r.readAsText(f); e.target.value = '';
      };

      const newChal = () => { chal = TT.pyPick(TT.level('py'), chal); $('py-q').textContent = chal.task; $('py-r').textContent = ''; };
      $('py-new').onclick = newChal;
      $('py-chk').onclick = () => {
        const c = chal; $('py-in').value = c.input; $('py-r').textContent = 'Running your program…'; $('py-r').className = '';
        onDone = (o, err) => {
          const ok = !err && c.ok(o.map(s => s.trim()).filter(Boolean), ta.value);
          $('py-r').textContent = err ? 'Your program has an error. Fix it first (see the explanation above).' : ok ? 'Correct, well done!' : 'Not yet. Compare your output with what the task asks for, character by character.';
          $('py-r').className = ok ? 'ok' : 'bad';
        };
        run();
      };
      load('Input and output'); newChal();
    }
  };
  // Printable worksheet questions (worksheet.js): the challenge above as plain text.
  TT.qmakers.code = { make: lv => { const c = TT.pyPick(lv); return { q: c.task.replace(/(t)he Input box/gi, '$1he input'), a: c.model + '\n\nOutput:\n' + c.out.join('\n') }; } };
})(globalThis.TT = globalThis.TT || {});
