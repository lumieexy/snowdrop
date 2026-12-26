// English and Chinese games.
(T => {
  const { esc, rint, pick, shuffle } = T, W = G.words = {}, times = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const rows = s => s.trim().split('\n').map(l => l.split('|').map(x => x.trim()));

  // ---- Grammar gates ---- sentence | right | wrong;wrong | why
  W.gates = [`
The cat ___ on the mat every day.|sleeps|sleep;sleeping|One cat, so the verb takes an s: sleeps.
I ___ two brothers.|have|has;having|Use have with I, you, we and they.
They ___ playing football now.|are|is;am|They is more than one, so use are.
Yesterday we ___ to the zoo.|went|go;goes|Yesterday tells you it is over. The past of go is went.
There ___ three eggs in the box.|are|is;be|Three eggs is more than one, so use are.
She has ___ umbrella.|an|a;some|Umbrella starts with a vowel sound, so use an.
The book is ___ the table.|on|at;into|Something resting on top of a flat place is on it.
My sister can ___ very fast.|run|runs;ran|After can, use the plain verb.
This bag is mine. That one is ___.|yours|your;you|Yours stands alone. Your needs a noun after it.
Mei is ___ than her brother.|taller|tall;tallest|Two people are compared, so use taller.`, `
Each of the boys ___ a water bottle.|has|have;having|Each means every single one, so the verb is singular.
The children ___ their homework before dinner yesterday.|finished|finish;have finished|Yesterday needs the simple past.
Neither of the answers ___ correct.|is|are;were|Neither means not one and not the other, so it takes a singular verb.
Ali ___ his bicycle when it started to rain.|was riding|is riding;rides|A longer past action was cut short by another past action.
We have lived here ___ 2019.|since|for;from|Use since with a starting point. Use for with a length of time.
There is not ___ milk left in the bottle.|much|many;few|Milk cannot be counted, so use much.
The scissors ___ in the drawer.|are|is;was|Scissors is always treated as plural.
She sang ___ than anyone else.|more beautifully|more beautiful;most beautifully|It describes how she sang, so an adverb is needed.
The boy ___ won the race is my cousin.|who|which;whose|Use who for a person who does the action.
He ran quickly ___ he still missed the bus.|but|so;because|The second part is the opposite of what you expect, so use but.`, `
Neither the teacher nor the pupils ___ aware of the change.|were|was;is|With neither ... nor, the verb follows the nearer noun: pupils.
By the time we arrived, the show ___.|had started|has started;starts|The earlier of two past actions takes had.
If I ___ you, I would apologise.|were|am;be|This is imagined, not real, so use were.
The news about the floods ___ shocking.|was|were;are|News looks plural but takes a singular verb.
He denied ___ the window.|breaking|to break;break|Deny is followed by the -ing form.
The bag of oranges ___ on the counter.|is|are;were|The subject is bag, not oranges.
Yesterday she asked me where I ___ at that moment.|was going|am going;was I going|Reported questions use statement order and move back one tense.
Not only did he win, ___ he also broke the record.|but|and;so|Not only is paired with but also.
The letter ___ by the principal yesterday.|was signed|signed;has signed|The letter receives the action, so use the passive past.
Hardly had I sat down ___ the bell rang.|when|than;then|Hardly had is paired with when.`, `
The number of absentees ___ risen this week.|has|have;are|The number of takes a singular verb. A number of takes a plural verb.
I look forward to ___ from you.|hearing|hear;be hearing|Here to is a preposition, so an -ing form follows.
Had she known about the test, she ___ harder.|would have studied|would study;had studied|An unreal past needs would have with the past participle.
The committee recommended that he ___ present.|be|is;was|After recommend that, use the plain form be.
She is one of those students who ___ early.|arrive|arrives;is arriving|Who refers to those students, which is plural.
Running down the stairs, ___.|he dropped his phone|his phone fell;the phone was dropped|The person who is running must come right after the comma.
Between you and ___, the plan will not work.|me|I;myself|After a preposition such as between, use me.
The data were ___ over six months.|collected|collecting;collect|The passive needs the past participle.
He is used to ___ up early.|waking|wake;woke|Be used to is followed by a noun or an -ing form.
She speaks as though she ___ everything.|knew|has known;will know|As though with an imagined idea takes the past form.`, `
Scarcely ___ the speech when the lights went out.|had he begun|he had begun;did he began|Starting with scarcely turns the subject and helping verb around.
The proposal, along with its annexes, ___ to be revised.|needs|need;are needing|Along with does not change the subject, which is proposal.
It is high time we ___ action.|took|take;have taken|It is high time takes the past form.
The report was criticised for ___ key evidence.|omitting|omit;omission|The preposition for needs an -ing form before an object.
Were the policy ___, costs would fall.|to be adopted|adopting;is adopted|Were ... to be is a formal way to say if it were adopted.
Less water was wasted and ___ complaints were received.|fewer|less;lesser|Complaints can be counted, so use fewer.
The witness, ___ testimony was vital, did not appear.|whose|who's;whom|Whose shows that the testimony belongs to the witness.
Not until midnight ___ the results.|did they announce|they announced;they did announce|Starting with not until turns the subject and helping verb around.
The reasons for the delay ___ unclear.|remain|remains;is remaining|The subject is reasons, which is plural.
He would rather you ___ him the truth.|told|tell;had tell|Would rather with a different subject takes the past form.`].map(rows);
  G.add({
    id: 'gates', name: 'Grammar gates', subject: 'English', lv: [0, 1, 2, 3, 4], blurb: 'Run through the gate that fits the sentence.', how: 'Read the sentence and tap the gate with the right words. The runner only gets through if it is correct.',
    play(c) {
      c.rounds({ name: 'Gate', items: shuffle(W.gates[c.k]), show([s, a, w, why], done) {
        const xs = shuffle([a, ...w.split(';')]), [p, q] = s.split('___');
        c.stage(`<p class="g-sent">${esc(p)}<span class="gap"></span>${esc(q)}</p><div class="g-gates">${xs.map((x, i) => `<button type="button" data-i="${i}"><i></i><b>${esc(x)}</b></button>`).join('')}</div><div class="g-run" aria-hidden="true"><svg viewBox="0 0 40 50"><circle cx="22" cy="8" r="7" fill="#e8a400"/><path d="M21 15l-3 16-10 12M18 31l10 6 2 11M20 20l12 6M20 20L8 26" stroke="#e8a400" stroke-width="5" fill="none" stroke-linecap="round"/></svg></div>`);
        const bs = c.$$('[data-i]');
        bs.forEach((b, i) => b.onclick = () => { const ok = xs[i] === a; bs.forEach(x => x.disabled = true); bs[xs.indexOf(a)].classList.add('right'); if (!ok) b.classList.add('wrong'); c.$('.gap').textContent = a; const r = c.$('.g-run'), R = r.getBoundingClientRect(), B = b.getBoundingClientRect(); r.style.transform = `translate(${B.left + B.width / 2 - R.left - R.width / 2}px,-24px)`; done(ok, { q: s, a, why }); });
      } });
    },
  });

  // ---- Typo police ---- sentence with [wrong>right;other choices] | why
  W.typo = [`
My brother [like>likes;liking] to read comics.|Brother is one person, so the verb takes an s.
We [buyed>bought;buying] fish at the market.|The past of buy is bought.
There are many [childs>children;childrens] in the hall.|The plural of child is children.
She put her shoes [wear>where;were] she could find them.|Where is about a place. Wear is about clothes.
The [whether>weather;wether] is very hot today.|Weather is sun, rain and wind. Whether is about a choice.
He is [more>;most] taller than me.|Taller already compares, so more is not needed. Leave it out.
I did not [saw>see;seen] the sign.|After did not, use the plain verb.
The dog wagged [it's>its;its'] tail.|Its shows belonging. It's means it is.`, `
They have [practise>practised;practising] for weeks.|Have needs the past participle: practised.
He was so tired that he could [hard>hardly;harder] walk.|Hardly means almost not. Hard means with effort.
She was [exciting>excited;excite] about the trip.|A person feels excited. The trip is exciting.
[Their>There;They're] is a hole in my sock.|There points to something. Their shows belonging.
The [principle>principal;princepal] spoke at assembly.|The principal is the head of a school. A principle is a rule or belief.
We [seperated>separated;seprated] the paper from the plastic.|Separate has an a in the middle: sep-a-rate.
He gave me some useful [advise>advice;advices] about exams.|Advice is the noun. Advise is the verb. Advice has no plural.
I am looking forward to [meet>meeting;met] you.|Look forward to is followed by the -ing form.
The medicine had no [affect>effect;affects] on him.|Effect is usually the noun. Affect is usually the verb.`, `
The team lost [there>their;they're] lead in the last minute.|Their shows belonging.
It was a [definate>definite;definit] improvement.|Definite has finite inside it.
She could [of>have;off] won the match.|Could have is correct. Could've only sounds like could of.
The report was full of [unneccessary>unnecessary;unnecesary] detail.|Unnecessary has one c and two s's.
We must not [loose>lose;lost] hope.|Lose means to stop having. Loose means not tight.
She [persuated>persuaded;pursuaded] them to stay.|Persuade is spelt with per and ends in -ded in the past.
Few people [was>were;is] at the meeting.|Few people is plural, so use were.`, `
This [phenomena>phenomenon;phenomenons] is not fully understood.|Phenomenon is singular. Phenomena is plural.
Her speech was very [persuasion>persuasive;persuade].|An adjective is needed to describe the speech.
The company must [insure>ensure;assure] that workers are safe.|Ensure means make certain. Insure is about insurance.
The two brothers are [complimentary>complementary;complement] in skills: one designs, one builds.|Complementary means they complete each other. Complimentary means praising or free.
Many of the houses [has>have;having] been rebuilt.|Many of the houses is plural.
He [adviced>advised;advise] them to wait.|Advise is the verb, so its past is advised.
Her [weired>weird;wierd] behaviour worried us.|Weird breaks the i before e rule: w-e-i-r-d.`].map(s => rows(s).map(([s, why]) => { const m = s.match(/^(.*?)\[(.+?)>(.*?)(?:;(.+?))?\](.*)$/); return { pre: m[1].trim(), bad: m[2], good: m[3], alt: m[4], post: m[5], why }; }));
  G.add({
    id: 'typo', name: 'Typo police', subject: 'English', lv: [1, 2, 3, 4], blurb: 'Catch the wrong word, then fix it.', how: 'One word in the sentence is wrong. Tap it to catch it, then choose the fix. It could be spelling, grammar or the wrong word.',
    play(c) {
      c.rounds({ name: 'Case', items: shuffle(W.typo[c.k]), show(r, done) {
        const words = [...r.pre.split(/\s+/).filter(Boolean).map(w => [w, 0]), [r.bad + (r.post.match(/^[.,?!:;]+/) || [''])[0], 1], ...r.post.replace(/^[.,?!:;]+/, '').trim().split(/\s+/).filter(Boolean).map(w => [w, 0])], full = words.map(w => w[0]).join(' '), right = r.good || 'leave it out';
        c.stage(`<p>Tap the wrong word.</p><div class="g-wordrow">${words.map(([w, b]) => `<button type="button" data-b="${b}">${esc(w)}</button>`).join('')}</div><div class="fix"></div>`);
        const info = { q: full, a: r.good ? `${r.bad} → ${r.good}` : `leave out “${r.bad}”`, why: r.why };
        c.$$('.g-wordrow button').forEach(b => b.onclick = () => {
          c.$$('.g-wordrow button').forEach(x => x.disabled = true); const hit = b.dataset.b === '1'; c.$('[data-b="1"]').classList.add(hit ? 'right' : 'wrong'); if (!hit) { b.classList.add('wrong'); return done(false, info); }
          G.sfx('tap'); const xs = shuffle([right, r.alt, r.good ? 'leave it out' : `keep “${r.bad}”`]);
          c.$('.fix').innerHTML = `<p><b>Caught it! How do you fix “${esc(r.bad)}”?</b></p><div class="g-bins small">${xs.map((x, i) => `<button type="button" data-f="${i}">${esc(x)}</button>`).join('')}</div>`;
          c.$$('[data-f]').forEach(f => f.onclick = () => { const ok = xs[+f.dataset.f] === right; c.$$('[data-f]').forEach((x, i) => { x.disabled = true; if (xs[i] === right) x.classList.add('right'); }); if (!ok) f.classList.add('wrong'); done(ok, info); });
        });
      } });
    },
  });

  // ---- Punctuation patrol ---- a mark goes at each ~x~ | why
  W.punct = [`
Where is my red bag~?~|This asks something, so it ends with a question mark.
I like apples~,~ pears and grapes.|A comma separates things in a list. No comma is needed before and here.
My name is Tom~.~ I am seven.|These are two sentences, so end the first with a full stop.
What a big fish~!~|A strong feeling takes an exclamation mark.
Can you help me~?~ I am lost.|The first sentence is a question.
We saw lions~,~ tigers and bears at the zoo.|A comma separates things in a list.
Look out~!~ The pot is hot.|A warning shouted out takes an exclamation mark.
It is raining~.~ Bring your umbrella.|End the first sentence before the next one starts.`, `
After lunch~,~ we went back to class.|Put a comma after an opening phrase that tells you when.
Mrs Tan~,~ my teacher~,~ loves gardening.|My teacher is extra information, so a comma goes on each side.
If it rains~,~ the match will be cancelled.|Put a comma after the if part when it comes first.
Ben~,~ please close the door.|A comma follows the name of the person you speak to.
You will come with us~,~ won't you~?~|A comma goes before the question tag, and the sentence ends with a question mark.
The box was old~,~ dusty and heavy.|A comma separates describing words in a list.
Although he was tired~,~ he finished the race.|Put a comma after the although part when it comes first.`, `
Bring these items~:~ a pen, a ruler and an eraser.|A colon introduces a list after a complete statement.
However~,~ no one was hurt.|A comma follows however at the start of a sentence.
The museum~,~ which opened in 1990~,~ is free.|The which part is extra information, so a comma goes on each side.
He had one goal~:~ to win.|A colon points to what comes next.
When the bell rang~,~ everyone packed up.|Put a comma after the when part when it comes first.
Unfortunately~,~ the shop was closed.|A comma follows an opening adverb that comments on the whole sentence.
My aunt~,~ a nurse~,~ works at night.|A nurse is extra information, so a comma goes on each side.`, `
The road was flooded~;~ the bus could not pass.|A semicolon joins two complete sentences that are closely linked. A comma alone is not enough.
She trained hard~;~ however~,~ she did not win.|Put a semicolon before however and a comma after it when it joins two sentences.
The results were clear~:~ the new method worked.|A colon introduces an explanation of what came before.
To be honest~,~ I expected more.|A comma follows an opening phrase.
The plan~,~ in my view~,~ is too costly.|In my view interrupts the sentence, so a comma goes on each side.
He was late~;~ nevertheless~,~ he was calm.|Put a semicolon before nevertheless and a comma after it.
Three cities took part~:~ Delhi, Hanoi and Manila.|A colon introduces a list after a complete statement.`].map(s => rows(s).map(([t, why]) => { const marks = [], words = []; for (const w of t.split(' ')) { const m = w.match(/^(.*?)~(.)~$/); words.push(m ? m[1] : w); if (m) marks.push([words.length - 1, m[2]]); } return { words, marks, why, full: t.replace(/~/g, '') }; }));
  G.add({
    id: 'punct', name: 'Punctuation patrol', subject: 'English', lv: [0, 1, 2, 3], blurb: 'Drop each mark into its proper place.', how: 'Tap a mark, then tap the gap where it belongs. Place every mark, then press Check.',
    play(c) {
      const NAME = { ',': 'comma', '.': 'full stop', '?': 'question mark', '!': 'exclamation mark', ':': 'colon', ';': 'semicolon' };
      c.rounds({ name: 'Sentence', items: shuffle(W.punct[c.k]), show(r, done) {
        const need = shuffle([...r.marks.map(m => m[1])]), put = {}; let held = 0;
        const draw = () => {
          const left = need.map((m, i) => [m, i]).filter(([, i]) => !Object.values(put).includes(i)); if (!left.some(([, i]) => i === held)) held = left[0]?.[1];
          c.stage(`<p>Marks to place:</p><div class="g-tiles big">${left.map(([m, i]) => `<button type="button" data-m="${i}" aria-pressed="${i === held}" aria-label="${NAME[m]}">${m}</button>`).join('') || '<b>All placed</b>'}</div><p class="g-sent">${r.words.map((w, i) => `<span>${esc(w)}</span><button type="button" class="slot ${put[i] !== undefined ? 'on' : ''}" data-g="${i}" aria-label="${put[i] !== undefined ? NAME[need[put[i]]] : 'gap'} after ${esc(w)}">${put[i] !== undefined ? need[put[i]] : ''}</button>`).join(' ')}</p><button type="button" class="pri lg" data-go ${left.length ? 'disabled' : ''}>Check</button>`);
          c.$$('[data-m]').forEach(b => b.onclick = () => { held = +b.dataset.m; draw(); });
          c.$$('[data-g]').forEach(b => b.onclick = () => { const g = b.dataset.g; if (put[g] !== undefined) delete put[g]; else if (held !== undefined) { put[g] = held; G.sfx('tap'); } draw(); });
          c.$('[data-go]').onclick = () => { const ok = r.marks.every(([g, m]) => need[put[g]] === m); c.$$('.g-stage button').forEach(b => b.disabled = true); r.marks.forEach(([g, m]) => { const b = c.$(`[data-g="${g}"]`); b.classList.add('right'); b.textContent = m; }); done(ok, { q: r.words.join(' '), a: r.full, why: r.why }); };
        };
        draw();
      } });
    },
  });

  // ---- Word vault ---- word | clue
  W.vault = [`
garden|A place outside where flowers grow
kitchen|The room where food is cooked
pencil|You write and draw with it
hungry|How you feel when you need food
bridge|It lets you cross over a river or road
monkey|An animal that climbs trees and has a long tail
winter|The coldest time of the year in some countries
library|A place where you borrow books
whisper|To speak very softly
island|Land with water all around it`, `
ancient|Very, very old
harvest|To gather crops when they are ready
curious|Wanting to know more
shelter|A place that keeps you safe from bad weather
journey|A trip from one place to another
stubborn|Not willing to change your mind
fragile|Easily broken
rescue|To save someone from danger
exhausted|Extremely tired
generous|Happy to give and share`, `
reluctant|Not willing or eager to do something
abundant|More than enough of something
hesitate|To pause before you act because you are unsure
persevere|To keep trying even when it is hard
drowsy|Sleepy
conceal|To hide something
vivid|Very bright, or very clear in your mind
famished|Extremely hungry
deceive|To make someone believe something untrue
triumph|A great victory`, `
ambiguous|Having more than one possible meaning
resilient|Able to recover quickly from problems
inevitable|Certain to happen
meticulous|Very careful about every small detail
scarce|Hard to find because there is little of it
empathy|Understanding how another person feels
obsolete|No longer used because something newer exists
advocate|To speak in support of an idea
contradict|To say the opposite of something
prominent|Important, or easy to notice`, `
ephemeral|Lasting for only a very short time
pragmatic|Dealing with things in a practical way
scrutinise|To look at something very closely
mitigate|To make something less harmful or serious
ubiquitous|Found everywhere
candid|Honest and direct
exacerbate|To make a bad situation worse
nuance|A small but important difference in meaning
impartial|Not favouring any side
tenacious|Not giving up easily`].map(rows);
  G.add({
    id: 'vault', name: 'Word vault', subject: 'English', lv: [0, 1, 2, 3, 4], blurb: 'Read the clue, guess the letters, crack the vault.', how: 'Each word has a clue about its meaning. Tap letters to fill it in. Seven wrong letters and the alarm goes off for that word.',
    play(c) {
      c.rounds({ name: 'Word', items: shuffle(W.vault[c.k]).slice(0, 6), show([w, clue], done) {
        const used = new Set(); let bad = 0, over = false;
        const draw = () => { c.stage(`<div class="g-vault b${bad}"><svg viewBox="0 0 120 100" aria-hidden="true"><rect x="10" y="6" width="100" height="84" rx="8" fill="#64748b"/><g style="transform:rotate(${used.size * 32}deg);transform-origin:60px 48px"><circle cx="60" cy="48" r="28" fill="#cbd5e1" stroke="#14161f" stroke-width="4"/><path d="M60 22v52M34 48h52" stroke="#14161f" stroke-width="5"/></g></svg><p>Alarm: <b>${'●'.repeat(bad)}${'○'.repeat(7 - bad)}</b></p></div><p class="g-clue">${esc(clue)}</p><div class="g-word" aria-label="${w.length} letters">${[...w].map(l => `<span>${used.has(l) || over ? l : ''}</span>`).join('')}</div><div class="g-keys">${[...'abcdefghijklmnopqrstuvwxyz'].map(l => `<button type="button" data-l="${l}" class="${used.has(l) ? (w.includes(l) ? 'right' : 'wrong') : ''}" ${used.has(l) || over ? 'disabled' : ''}>${l}</button>`).join('')}</div>`); c.$$('[data-l]').forEach(b => b.onclick = () => hit(b.dataset.l)); };
        const hit = l => { if (over || used.has(l)) return; used.add(l); if (!w.includes(l)) bad++; const won = [...w].every(x => used.has(x)); over = won || bad >= 7; if (!over) G.sfx(w.includes(l) ? 'tap' : 'bad'); draw(); if (over) { c.key = null; done(won, { q: clue, a: w, why: won ? `${w}: ${clue.toLowerCase()}.` : '' }); } };
        c.key = e => { const l = e.key.toLowerCase(); if (/^[a-z]$/.test(l)) hit(l); }; draw();
      } });
    },
  });

  // ---- Synonym pairs ----
  W.syn = ['big|large;happy|glad;fast|quick;small|tiny;begin|start;shut|close;sick|ill;shout|yell;gift|present;angry|mad', 'brave|courageous;scared|afraid;clever|intelligent;rich|wealthy;answer|reply;tired|weary;strange|odd;ask|enquire;choose|select;beautiful|pretty;error|mistake', 'huge|enormous;foolish|silly;furious|enraged;assist|help;vacant|empty;peculiar|unusual;delighted|overjoyed;gather|assemble;purchase|buy;feeble|weak;genuine|real', 'reluctant|unwilling;concise|brief;hostile|unfriendly;abundant|plentiful;essential|vital;thrifty|economical;commence|begin;fatigue|tiredness;arrogant|haughty;tranquil|peaceful;deceive|mislead', 'candid|frank;diligent|industrious;obsolete|outdated;futile|pointless;lucid|clear;novel|original;prudent|cautious;refute|disprove;verbose|wordy;benevolent|kind;ambivalent|undecided'].map(s => s.split(';').map(p => p.split('|')));
  G.add({ id: 'synonyms', name: 'Synonym pairs', subject: 'English', lv: [0, 1, 2, 3, 4], blurb: 'Match words with the same meaning.', how: 'Turn over two cards at a time and match the words that mean nearly the same. Try to finish in as few turns as you can.',  play(c) { G.pairs(c, shuffle(W.syn[c.k]).slice(0, c.k ? 8 : 6)); } });

  // ================= Chinese =================
  W.zh = ['苹果|apple;老师|teacher;学校|school;妈妈|mother;水|water;书包|school bag;小狗|puppy;朋友|friend;花|flower;飞机|aeroplane', '图书馆|library;医生|doctor;天气|weather;礼物|gift;早餐|breakfast;帮助|to help;干净|clean;勇敢|brave;邻居|neighbour;健康|healthy;迟到|to be late', '环境|environment;经验|experience;鼓励|to encourage;骄傲|proud;节约|to save, not waste;后悔|to regret;准时|on time;善良|kind-hearted;紧张|nervous;保护|to protect;垃圾|rubbish', '科技|technology;压力|pressure, stress;沟通|to communicate;责任|responsibility;传统|tradition;效率|efficiency;影响|to influence;独立|independent;污染|pollution;竞争|to compete;态度|attitude', '全球化|globalisation;谣言|rumour;隐私|privacy;弱势|disadvantaged;可持续|sustainable;偏见|prejudice;包容|tolerant, inclusive;创新|to innovate;忽略|to overlook;权利|rights;老龄化|ageing of a population'].map(s => s.split(';').map(p => p.split('|')));
  G.add({ id: 'zhpairs', name: '词语配对 Word pairs', subject: 'Chinese', lv: [0, 1, 2, 3, 4], blurb: 'Match each Chinese word to its meaning.', how: 'Turn over two cards at a time. Match the Chinese word with its English meaning.',  play(c) { G.pairs(c, shuffle(W.zh[c.k]).slice(0, c.k ? 8 : 6), 'zh'); } });

  // measure word | noun
  W.liang = [`
本|书
只|小鸟
条|鱼
把|雨伞
张|纸
朵|花
支|铅笔
杯|牛奶
辆|汽车
件|衣服
双|鞋子
棵|树`, `
座|山
匹|马
头|牛
架|飞机
艘|船
首|歌
幅|画
家|商店
封|信
块|蛋糕
顶|帽子
面|镜子`, `
场|比赛
阵|风
滴|眼泪
串|葡萄
盏|灯
扇|门
番|话
趟|车
篇|文章
股|力量
排|椅子
叠|报纸`].map(rows);
  G.add({
    id: 'measure', name: '量词超市 Measure word mart', subject: 'Chinese', lv: [0, 1, 2], blurb: 'Pick the right measure word for each thing.', how: '看一看，选出正确的量词。Look at the thing and choose the measure word that goes with it.',
    play(c) {
      const all = W.liang[c.k], also = { 书: ['套'], 花: ['束', '支', '把', '棵'], 雨伞: [], 山: [], 灯: ['排', '串'], 鞋子: ['只'], 风: ['股', '场'], 话: ['篇', '串'], 报纸: ['张', '份'], 歌: ['支'], 牛: ['只'], 门: ['排'], 比赛: ['次'], 树: [], 小鸟: [], 椅子: ['叠'], 纸: [], 车: ['排'], 画: ['张'], 蛋糕: [], 信: [], 铅笔: ['把'], 葡萄: [], 飞机: [], 船: ['条', '只'], 眼泪: ['串'], 商店: [], 文章: ['叠'], 镜子: ['块'], 鱼: [], 衣服: [], 帽子: [] };
      const reason = { 本: '用于书和本子', 只: '用于小动物', 条: '用于细长的东西和鱼', 把: '用于有把手的东西', 张: '用于平的东西', 朵: '用于花和云', 支: '用于细长的笔', 杯: '用于杯子里的饮料', 辆: '用于陆地上的车', 件: '用于衣服和事情', 双: '用于成对的东西', 棵: '用于植物', 座: '用于山、桥和大楼', 匹: '用于马', 头: '用于大的牲畜', 架: '用于飞机和钢琴', 艘: '用于船', 首: '用于歌曲和诗', 幅: '用于图画', 家: '用于商店和公司', 封: '用于信', 块: '用于块状的东西', 顶: '用于帽子和帐篷', 面: '用于镜子和旗子', 场: '用于比赛和电影', 阵: '用于一段时间的风和雨', 滴: '用于小滴的液体', 串: '用于连在一起的东西', 盏: '用于灯', 扇: '用于门和窗', 番: '用于一段话', 趟: '用于来回的车次', 篇: '用于文章', 股: '用于力量和气味', 排: '用于成行的东西', 叠: '用于一层层放好的东西' };
      c.rounds({ name: 'Item', items: shuffle(all), show([m, n], done) { const wrong = shuffle(all.map(x => x[0]).filter(x => x !== m && !(also[n] || []).includes(x))).slice(0, 3), xs = shuffle([m, ...wrong]); c.stage(`<div class="g-belt zh"><div class="g-item">一 <span class="gap">?</span> ${n}</div></div><div class="g-bins zh">${xs.map((x, i) => `<button type="button" data-i="${i}">${x}</button>`).join('')}</div>`); const bs = c.$$('[data-i]'); bs.forEach((b, i) => b.onclick = () => { bs.forEach(x => x.disabled = true); bs[xs.indexOf(m)].classList.add('right'); if (xs[i] !== m) b.classList.add('wrong'); c.$('.gap').textContent = m; done(xs[i] === m, { q: `一（ ）${n}`, a: `一${m}${n}`, why: `“${m}”${reason[m]}。` }); }); } });
    },
  });

  W.radical = [
    [['氵 water', '木 tree', '口 mouth'], '河0 海0 洗0 树1 林1 桌1 吃2 唱2 喝2 江0 椅1 叫2'], [['扌 hand', '讠 speech', '艹 grass', '足 foot'], '打0 拉0 推0 说1 话1 请1 草2 花2 菜2 跑3 跳3 踢3'], [['忄 heart', '钅 metal', '火 or 灬 fire', '衤 clothes'], '怕0 忙0 快0 铁1 针1 钟1 烧2 热2 煮2 裤3 袖3 衬3'],
  ];
  G.add({ id: 'radical', name: '部首分类 Radical sort', subject: 'Chinese', lv: [0, 1, 2], blurb: 'Sort characters by their radical.', how: '看清楚每个字的部首，放进正确的篮子里。Look for the radical in each character. It often gives a clue to the meaning.',  play(c) { const [bins, s] = W.radical[c.k]; G.sorter(c, { bins, cls: 'zh', ask: '这个字是什么部首？ Which radical does it have?', items: shuffle(s.split(' ')).map(x => [x[0], +x[1], `“${x[0]}”的部首是“${/热|煮/.test(x[0]) ? '灬' : bins[+x[1]].split(' ')[0]}”，和 ${bins[+x[1]].split(' ').at(-1)} 有关。`]) }); } });

  // idiom | meaning | decoy characters
  W.idiom = [`
一心一意|只想着一件事，很专心 To do something with full attention|二想
七上八下|心里很不安 To feel very uneasy|九中
人山人海|人非常多 Packed with people|大水
五颜六色|颜色很多 Of many colours|七彩
自言自语|自己跟自己说话 To talk to oneself|听见
东张西望|到处看 To look all around|南看`, `
半途而废|事情没做完就停止 To give up halfway|全路
守株待兔|不努力，只等着好运 To wait for luck without working|猪树
画蛇添足|做多余的事，反而不好 To spoil something by adding too much|龙手
亡羊补牢|出了错以后马上改正，还不算晚 To fix a mistake before it gets worse|牛晚
井底之蛙|见识很少的人 A person who has seen little of the world|天上
专心致志|把心思全放在一件事上 With complete concentration|用力
争先恐后|大家抢着向前 To rush to be first|快来`, `
持之以恒|长久地坚持下去 To keep going for a long time|心力
废寝忘食|非常努力，忘了睡觉和吃饭 To work so hard you forget to sleep and eat|睡饭
雪中送炭|在别人最需要的时候帮助他 To give help when it is needed most|冰火
见义勇为|看到正确的事就勇敢去做 To act bravely for what is right|人力
未雨绸缪|事先做好准备 To prepare before trouble comes|后风
饮水思源|不忘记帮助过自己的人 To remember where your blessings come from|河念
众志成城|大家团结，力量就很大 Unity is strength|力墙`].map(rows);
  G.add({ id: 'idiom', name: '成语拼图 Idiom puzzle', subject: 'Chinese', lv: [2, 3, 4], blurb: 'Put four characters in order to make the idiom.', how: '看意思，按顺序点出四个字。Read the meaning, then tap the four characters in order. Two characters do not belong.',  play(c) { c.rounds({ name: 'Idiom', items: shuffle(W.idiom[c.k]), show([w, m, x], done) { G.order(c, { want: [...w], extra: [...x], clue: m, cls: 'zh', join: '' }, done, `${w}：${m}`); } }); } });

  // tiles in order (/), other right orders after ||, then why
  W.train = [
    [['我/爱/我的/妈妈/。', 'I love my mother.'], ['弟弟/在/公园/跑步/。', 'My brother runs in the park.', '先说谁，再说在哪里，最后说做什么。'], ['小猫/喜欢/吃/鱼/。', 'The kitten likes to eat fish.'], ['老师/教/我们/写字/。', 'The teacher teaches us to write.'], ['妹妹/有/一个/红/气球/。', 'My sister has a red balloon.'], ['今天/的/天气/很/热/。', 'The weather today is very hot.']],
    [['我/每天/七点/起床/。', 'I get up at seven every day.', '时间放在动作的前面。', '每天/我/七点/起床/。||每天/七点/我/起床/。'], ['哥哥/跑得/比/我/快/。', 'My elder brother runs faster than me.', '比较句：甲 + 动作 + 比 + 乙 + 怎么样。', '哥哥/比/我/跑得/快/。'], ['因为/下雨/，/所以/我们/没有/出去/。', 'Because it rained, we did not go out.', '“因为”和“所以”要一起用。', '我们/因为/下雨/，/所以/没有/出去/。'], ['他/把/作业/做完/了/。', 'He finished the homework.', '“把”字句：谁 + 把 + 什么 + 怎么样。'], ['图书馆里/有/很多/有趣的/书/。', 'There are many interesting books in the library.'], ['爸爸/一边/做饭/一边/唱歌/。', 'Father sings while he cooks.', '“一边……一边……”表示两件事同时做。', '爸爸/一边/唱歌/一边/做饭/。']],
    [['虽然/他/很累/，/但是/他/没有/放弃/。', 'Although he was tired, he did not give up.', '“虽然”和“但是”要一起用。', '他/虽然/很累/，/但是/他/没有/放弃/。'], ['小明/的/钱包/被/小偷/偷走/了/。', 'Xiao Ming’s wallet was stolen by a thief.', '“被”字句：什么 + 被 + 谁 + 怎么样。'], ['只要/努力/，/就/会/有/进步/。', 'As long as you work hard, you will improve.', '“只要……就……”表示条件。'], ['我们/应该/养成/节约/用水/的/好习惯/。', 'We should form the good habit of saving water.'], ['他/不但/聪明/，/而且/很/谦虚/。', 'He is not only clever but also modest.', '“不但……而且……”表示更进一步。', '他/不但/很/聪明/，/而且/谦虚/。'], ['如果/明天/下雨/，/运动会/就/会/取消/。', 'If it rains tomorrow, the sports day will be cancelled.', '“如果……就……”表示假设。', '明天/如果/下雨/，/运动会/就/会/取消/。||如果/明天/下雨/，/就/会/取消/运动会/。||明天/如果/下雨/，/就/会/取消/运动会/。']],
  ];
  const cut = s => s.replace(/\/，/g, '，').split('/');
  G.add({ id: 'train', name: '句子火车 Sentence train', subject: 'Chinese', lv: [0, 1, 2], blurb: 'Join the word carriages into a proper sentence.', how: '把词语按顺序连成句子。Tap the words in order to build the sentence. The English meaning helps you.',  play(c) { c.rounds({ name: 'Train', items: shuffle(W.train[c.k]), show([s, en, why, other], done) { G.order(c, { want: cut(s), also: other ? other.split('||').map(cut) : [], clue: en, cls: 'zh', join: '' }, done, why); } }); } });
})(TT);
