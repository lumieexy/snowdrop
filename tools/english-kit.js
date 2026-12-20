// Copied whole from tuition-content/toolkit-src/english-content.js (TT.englishKit). Do not edit by hand.
(TT => {
const module = { exports: {} };
// Final content for the two English tools: emailreport and adverts. All written by us. Do not retype: copy this file.
// Bank shape is the same as tool-questions-3.js: [question with {}, options, [[text, right option, reason]]], or a function rnd => { q, opts, ans, why }.

// ---------- 1. Emails and reports ----------
// Build it: parts are in the right order. Each part: [name, text, what it does].
const TASKS = [
  { id: 'friend', name: 'Email to a friend', task: 'Invite your friend Siti to your birthday picnic.', reader: 'a friend', tone: 'friendly', parts: [
    ['Greeting', 'Hi Siti,', 'A friendly greeting suits a friend.'],
    ['Why you are writing', 'I am having a birthday picnic, and I would love you to come!', 'The reader knows the reason at once.'],
    ['Details', 'It is on Saturday 13 March, from 4 pm to 6 pm, at Bishan Park.', 'She needs the day, the time and the place.'],
    ['What to do next', 'Please tell me by Wednesday if you can join us.', 'Say what you want her to do, and by when.'],
    ['Closing', 'See you soon,\nHui Min', 'A warm closing suits a friend.']] },
  { id: 'teacher', name: 'Email to a teacher', task: 'Ask your teacher, Mr Tan, for permission to hold a book sale.', reader: 'a teacher', tone: 'polite and formal', parts: [
    ['Subject', 'Request to hold a class book sale', 'A clear subject line says what the email is about.'],
    ['Greeting', 'Dear Mr Tan,', 'Use Dear and the name for a teacher.'],
    ['Why you are writing', 'I am writing to request permission to hold a book sale for charity.', 'The purpose comes first, in polite words.'],
    ['Details', 'We would like to hold it in the canteen on Friday 12 March, during recess. Our class has collected 80 books.', 'He needs these facts before he can decide.'],
    ['What you would like', 'Could you please let us know by 5 March if we may go ahead?', 'A polite request with a date.'],
    ['Closing', 'Thank you.\nYours sincerely,\nRavi', 'Dear Mr Tan ends with Yours sincerely.']] },
  { id: 'complaint', name: 'Complaint to a shop', task: 'Your new fan is faulty. Write to the shop. You do not know who will read it.', reader: 'a stranger', tone: 'calm and formal', parts: [
    ['Subject', 'Faulty fan bought on 3 March', 'It names the problem and the date.'],
    ['Greeting', 'Dear Sir or Madam,', 'Use this when you do not know the name.'],
    ['Why you are writing', 'I am writing to complain about a fan that I bought from your shop on 3 March.', 'It says what the email is about.'],
    ['What went wrong', 'The fan stopped working after two days. I have attached a photo of the receipt.', 'Facts and proof, with no angry words.'],
    ['What you would like', 'I would like to request a refund or a new fan.', 'Say clearly what you want the shop to do.'],
    ['Closing', 'I look forward to your reply.\nYours faithfully,\nAisha Rahman', 'Dear Sir or Madam ends with Yours faithfully.']] },
  { id: 'report', name: 'Short report', task: 'Write a report to the principal about long queues in the canteen.', reader: 'the principal', tone: 'formal', parts: [
    ['Title', 'Report on canteen queues', 'The reader knows the topic at once.'],
    ['Introduction', 'This report looks at why canteen queues are long. We asked 40 students on 8 March.', 'It gives the purpose and how you found out.'],
    ['Findings', 'Of the 40 students, 28 wait for more than ten minutes. Only two stalls sell rice.', 'Findings are facts. Use the numbers.'],
    ['Recommendation', 'We recommend opening a third rice stall, so that students have time to eat.', 'It says what should be done, and why.'],
    ['Name and date', 'Prepared by: Wei Jie, Student Council\n10 March', 'It shows who wrote the report and when.']] }
];
// Change the tone: [to a friend, to a teacher or stranger, what changed].
const TONES = [
  ['Can you send me the notes?', 'Could you please send me the notes?', '"Could you please" is more polite than "Can you".'],
  ['Sorry I can\'t make it.', 'I am sorry that I cannot attend.', 'No short forms, and "attend" is more formal than "make it".'],
  ['I wanna ask about the trip.', 'I would like to ask about the trip.', '"Wanna" is for speaking. Write "would like to".'],
  ['The hall is way too hot!', 'The hall is too warm in the afternoon.', 'Give a calm fact. Leave out "way" and the exclamation mark.'],
  ['Pls reply asap, thx.', 'I would appreciate a reply by Friday. Thank you.', 'Use full words, and give a date.'],
  ['You guys should fix the lights.', 'I would like to suggest that the lights be repaired.', 'A suggestion sounds better than an order.'],
  ['Loads of kids hate the queue.', 'Many students are unhappy with the queue.', '"Loads of kids" and "hate" are too informal. If you have numbers, use them.'],
  ['Thanks a bunch!', 'Thank you for your help.', 'Say what you are thankful for.']
];
// What is missing? text: sentences in order. points: [point in the task, index of the sentence that covers it, or -1]. fix: the sentence to add and where it goes.
const GAPS = [
  { name: 'Lost water bottle', task: 'Email your teacher, Mdm Lim, about a water bottle you lost.', text: ['Dear Mdm Lim,', 'I am writing to ask for help to find my water bottle.', 'It is blue and has a star sticker on it.', 'Could you please let me know if you find it?', 'Yours sincerely,\nJun Hao'],
    points: [['what you lost', 1], ['what it looks like', 2], ['where you last had it', -1], ['what you want her to do', 3]], fix: ['I last had it in the music room on Tuesday.', 3] },
  { name: 'School camp', task: 'Email parents about the school camp.', text: ['Dear Parents,', 'We are writing to tell you about the Secondary 1 camp.', 'It will be held at school from 9 to 11 March.', 'Students need to bring a water bottle, a cap and a change of clothes.', 'Yours sincerely,\nMs Nair'],
    points: [['which event', 1], ['the dates and place', 2], ['what to bring', 3], ['when to return the consent form', -1]], fix: ['Please return the consent form by 1 March.', 4] },
  { name: 'Report on litter', task: 'Write a short report to the principal about litter at the field.', text: ['Report on litter at the school field', 'This report looks at litter at the field. We counted it on 5 March.', 'We found 46 pieces of litter. Thirty of them were drink packets.', 'There is only one bin, and it is far from the benches.', 'Prepared by: the Green Club, 6 March'],
    points: [['what the report is about', 1], ['what you found', 2], ['a likely cause', 3], ['a recommendation with a reason', -1]], fix: ['We recommend placing two bins beside the benches, so that students can throw packets away easily.', 4] }
];

// ---------- 2. Posters and adverts ----------
const K = '#14161f', BLUE = '#1e5fbf', RED = '#c92a2a', SEA = '#8ecbef', SAND = '#ead9b5', SUN = '#ffcc29', LEAF = '#5aa469', GREY = '#c3c8d2', PALE = '#fff3c4';
const tx = (x, y, s, z = 14, c = K, a = 'middle') => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="${z}" font-weight="700" fill="${c}">${s}</text>`;
const rc = (x, y, w, h, f, r = 8, s = K) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${s}" stroke-width="2"/>`;
const pa = (d, f = 'none', w = 2) => `<path d="${d}" fill="${f}" stroke="${K}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const ci = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${K}" stroke-width="2"/>`;
const gr = (id, s) => `<g id="${id}">${s}</g>`;
const sv = s => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 300">${s}</svg>`;
const bottle = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})">${pa('M-8 22V-8Q-8 -14 -4 -16V-24H4V-16Q8 -14 8 -8V22Z', '#e8f6ff')}${rc(-5, -30, 10, 7, BLUE, 2)}</g>`;
const child = (x, y, f) => ci(x, y - 34, 11, SAND) + pa(`M${x - 12} ${y}L${x - 8} ${y - 22}H${x + 8}L${x + 12} ${y}Z`, f) + pa(`M${x + 8} ${y - 18}L${x + 24} ${y - 6}M${x - 8} ${y - 18}L${x - 20} ${y - 30}`, 'none', 3);
const P = {};
P.beach = sv(rc(60, 6, 400, 288, '#fffdf6') + gr('headline', tx(260, 46, 'OUR BEACH NEEDS YOU!', 28, RED))
  + gr('picture', pa('M72 62H448V140H72Z', SEA) + pa('M72 122Q160 110 260 122T448 122V176H72Z', SAND) + ci(410, 84, 14, SUN) + child(190, 164, RED) + child(330, 164, LEAF) + bottle(262, 154, 80) + bottle(396, 156, -70) + bottle(120, 152, 60))
  + gr('slogan', tx(260, 204, 'Small hands, big change.', 20, BLUE)) + gr('details', tx(260, 230, 'Saturday 13 March, 8 am to 10 am, East Coast Park', 14))
  + gr('action', rc(150, 240, 220, 28, SUN, 14) + tx(260, 259, 'Sign up by 5 March', 15)) + gr('small', tx(260, 286, 'Children under 12 must come with an adult.', 14)));
const cup = (x, y) => pa(`M${x - 30} ${y - 44}H${x + 30}L${x + 22} ${y + 40}H${x - 22}Z`, SUN) + pa(`M${x - 34} ${y - 44}Q${x} ${y - 68} ${x + 34} ${y - 44}Z`, '#fff') + pa(`M${x + 4} ${y - 56}L${x + 16} ${y - 84}`, 'none', 5) + ci(x, y, 13, '#ff9f43');
P.juice = sv(rc(60, 6, 400, 288, PALE) + gr('headline', tx(260, 46, 'ONLY 2 DAYS LEFT!', 30, RED)) + gr('picture', cup(150, 156))
  + gr('name', tx(330, 88, 'Sunny Sip Juice', 22)) + gr('crowd', tx(330, 120, 'Everyone is sipping it!', 18, BLUE)) + gr('offer', ci(330, 178, 42, RED) + tx(330, 177, '50%', 24, '#fff') + tx(330, 198, 'OFF*', 18, '#fff'))
  + gr('slogan', tx(260, 250, 'Sip the sunshine.', 20)) + gr('small', tx(260, 282, '*Second cup only. Same size or smaller.', 14)));
P.library = sv(rc(60, 6, 400, 288, '#fff') + gr('headline', rc(60, 6, 400, 50, BLUE) + tx(260, 40, 'Library hours in March', 24, '#fff'))
  + gr('details', [['Monday to Thursday', '8 am to 5 pm'], ['Friday', '8 am to 4 pm'], ['Saturday and Sunday', 'Closed']].map(([a, b], i) => tx(90, 98 + i * 36, a, 17, K, 'start') + tx(430, 98 + i * 36, b, 17, K, 'end') + pa(`M90 ${108 + i * 36}H430`, 'none', 1)).join(''))
  + gr('rule', tx(260, 216, 'You may borrow up to 4 books for 2 weeks.', 16)) + gr('contact', tx(260, 250, 'Questions? Ask at the counter.', 16)) + gr('small', tx(260, 282, 'Closed on public holidays.', 14)));
// Tap a part: [id, name, what it is for]. purpose and reader are the answers to the two questions under the poster.
const POSTERS = {
  beach: { name: 'Beach clean-up', purpose: 'to persuade', reader: 'students and families', why: 'It gives facts, but every part pushes you to sign up.', parts: [
    ['headline', 'Headline', 'Big red capitals catch the eye. "YOU" speaks straight to the reader.'], ['picture', 'Picture', 'Children tidying a littered beach: it shows the problem, and that anyone can help.'],
    ['slogan', 'Slogan', 'Short and easy to remember. "Small" against "big" is a contrast: a little effort does a lot.'], ['details', 'Details', 'The day, time and place. Without them nobody could come.'],
    ['action', 'Call to action', 'It tells you exactly what to do, and by when.'], ['small', 'Small print', 'A rule that some readers must know.']] },
  juice: { name: 'Juice advert', purpose: 'to persuade', reader: 'people who may buy a drink', why: 'It wants you to buy, so the good news is big and the condition is tiny.', parts: [
    ['headline', 'Headline', 'Urgency: little time is left, so you feel you must hurry.'], ['picture', 'Picture', 'A large, bright cup makes the drink look fresh.'], ['name', 'Product name', '"Sunny" makes you think of good weather and feeling happy.'],
    ['crowd', 'Peer pressure', '"Everyone" makes you afraid of being left out. Is it true? There is no proof.'], ['offer', 'Offer', 'The big number catches the eye. The star * means there is a condition.'], ['slogan', 'Slogan', 'Repeated s sounds make it easy to remember.'],
    ['small', 'Small print', 'The important condition: only the second cup is half price.']] },
  library: { name: 'Library notice', purpose: 'to inform', reader: 'students who use the library', why: 'It gives facts only. There is no slogan and nothing to persuade you.', parts: [
    ['headline', 'Headline', 'It names the topic, so readers know if they need it.'], ['details', 'Table', 'Facts in rows are quick to find.'], ['rule', 'Rule', 'A plain fact, with no persuading words.'], ['contact', 'Contact', 'Where to get help.'], ['small', 'Small print', 'An extra fact: check it before you go on a public holiday.']] }
};
// Change the reader: the same music night, three readers. Only the words and the picture change.
const note = (x, y, c) => `<ellipse cx="${x}" cy="${y}" rx="11" ry="8" fill="${c}" stroke="${K}" stroke-width="2"/>` + pa(`M${x + 10} ${y - 2}V${y - 44}Q${x + 26} ${y - 38} ${x + 22} ${y - 22}`, 'none', 3);
const person = (x, y, f, hair) => ci(x, y - 46, 14, SAND) + pa(`M${x - 14} ${y - 48}Q${x} ${y - 72} ${x + 14} ${y - 48}Z`, hair) + pa(`M${x - 20} ${y}Q${x - 20} ${y - 30} ${x} ${y - 30}T${x + 20} ${y}Z`, f);
const READERS = {
  students: { name: 'Students', head: 'Your friends. Your songs.', line: 'Sing along with the school band!', act: 'Grab a free ticket at recess', why: 'Short, lively words. "Your friends" makes it feel fun and shared.', pic: person(210, 190, RED, K) + person(260, 190, SUN, K) + person(310, 190, LEAF, K) + note(130, 140, BLUE) + note(390, 150, RED) },
  parents: { name: 'Parents', head: 'Come and hear them shine', line: 'Your child has practised for months.', act: 'Reserve two seats by 5 March', why: 'It appeals to pride in their child, and gives a clear date to plan for.', pic: person(225, 190, BLUE, K) + person(300, 190, SUN, K) + note(130, 140, BLUE) + note(390, 150, LEAF) },
  seniors: { name: 'Older neighbours', head: 'An evening of old favourites', line: 'Easy seats near the door. Tea is served.', act: 'Call the school office to book', why: 'Songs they know, comfort, and booking by phone answer what they may need.', pic: person(225, 190, LEAF, GREY) + person(300, 190, RED, GREY) + note(130, 140, BLUE) + pa('M380 158H416V176Q416 190 398 190T380 176Z', '#fff') + pa('M416 164Q430 164 428 174T414 180') }
};
for (const [k, r] of Object.entries(READERS)) P['music_' + k] = sv(rc(60, 6, 400, 288, '#fffdf6') + gr('headline', tx(260, 46, r.head, 25, RED)) + gr('line', tx(260, 80, r.line, 17, BLUE)) + gr('picture', r.pic) + gr('details', tx(260, 222, 'School Music Night, Friday 12 March, 7 pm, School Hall', 14)) + gr('action', rc(130, 238, 260, 32, SUN, 16) + tx(260, 260, r.act, 15)));
// Chart trick: the same two numbers, two axes. Animate the bars and the axis from one to the other.
const CHART = { title: 'Customers who like it', bars: [['Sunny Sip', 92], ['Breezy', 90]], from: { zero: 0, cut: 88 }, to: 100,
  say: { zero: 'The axis starts at 0%. The bars are almost the same: 92% and 90%.', cut: 'The axis starts at 88%. Sunny Sip now looks twice as good, but the numbers have not changed.' } };
const chart = from => { const y = v => 246 - (v - from) / (100 - from) * 180, ticks = from ? [88, 92, 96, 100] : [0, 25, 50, 75, 100]; return sv(tx(270, 32, CHART.title, 18) + gr('axis', pa('M120 60V246H470') + ticks.map(v => tx(110, y(v) + 5, v + '%', 14, K, 'end') + pa(`M114 ${y(v).toFixed(1)}H120`)).join('')) + gr('bars', CHART.bars.map(([n, v], i) => rc(170 + i * 150, +y(v).toFixed(1), 90, +(246 - y(v)).toFixed(1), i ? SEA : SUN, 0) + tx(215 + i * 150, y(v) - 8, v + '%', 16) + tx(215 + i * 150, 270, n, 16)).join(''))); };
P.chart_zero = chart(0); P.chart_cut = chart(88);

// ---------- Practice questions ----------
const int = (rnd, a, b) => a + Math.floor(rnd() * (b - a + 1));
const order = (rnd, r, wrong) => { const o = [r, ...new Set(wrong.filter(x => x !== r))].slice(0, 4), s = o.map(v => [rnd(), v]).sort((a, b) => a[0] - b[0]).map(x => x[1]); return { opts: s, ans: s.indexOf(r) }; };
const $ = n => '$' + (n % 1 ? n.toFixed(2) : n);
const findingQ = rnd => {
  const n = int(rnd, 4, 10) * 10, a = int(rnd, n / 2 + 2, n - 8), b = int(rnd, 2, n - a - 1), r = `Most students (${a} out of ${n}) want a longer recess.`;
  return { q: `${n} students were asked: ${a} want a longer recess, ${b} want more food choices and ${n - a - b} have no opinion. Which is the best finding for a report?`, ...order(rnd, r, ['Many students want things to change.', `Most students (${b} out of ${n}) want more food choices.`, 'We should have a longer recess.']), why: `It names the biggest group and uses the numbers: ${a} out of ${n}. "We should" is a recommendation, not a finding.` };
};
const offerQ = rnd => {
  const p = int(rnd, 2, 6) * 2, r = $(p * 1.5);
  return { q: `An advert says "50% OFF*". The small print says "*second cup only". One cup costs $${p}. How much do two cups cost?`, ...order(rnd, r, [$(p), $(p * 2), $(p / 2), $(p * 2.5)]), why: `First cup $${p}, second cup ${$(p / 2)}: ${r} in all. You save 25%, not 50%.` };
};
const payQ = rnd => {
  const h = int(rnd, 3, 6), s = int(rnd, 1, 4), w = int(rnd, 9, 13), r = `$${h * w}`;
  return { q: `A job advert says: "Cashier wanted, ${s} pm to ${s + h} pm, $${w} per hour." How much is the pay for one day?`, ...order(rnd, r, [`$${w}`, `$${(h + 1) * w}`, `$${(h - 1) * w}`, `$${h + w}`]), why: `${s} pm to ${s + h} pm is ${h} hours. ${h} × $${w} = ${r}.` };
};
const bank = {
  emailreport: {
    easy: [
      ['How should it begin? {}', ['Hi Ken,', 'Dear Mdm Lim,', 'Dear Sir or Madam,'], [
        ['An email to your friend Ken', 0, 'A friendly greeting suits a friend.'], ['An email to your teacher, Mdm Lim', 1, 'Use Dear and the name for a teacher.'], ['An email to a shop, when you do not know the name', 2, 'Use this when you do not know who will read it.']]],
      ['How should it end? {}', ['Yours sincerely,', 'Yours faithfully,', 'See you soon,'], [
        ['A letter that begins Dear Mr Lim', 0, 'A name at the start goes with Yours sincerely.'], ['A letter that begins Dear Sir or Madam', 1, 'No name goes with Yours faithfully.'], ['An email to your cousin about a picnic', 2, 'A warm closing suits family and friends.']]],
      ['Who is it for? {}', ['a friend', 'a teacher'], [
        ['Hey! Wanna come over on Friday?', 0, '"Hey" and "wanna" are informal.'], ['I would like to ask if I may hand in my work on Monday.', 1, '"I would like to ask if I may" is polite and formal.'], ['Could you please sign my form by Thursday?', 1, '"Could you please" is polite.'], ['Guess what! I got the part in the play!', 0, 'Exclamation marks and "Guess what" sound like a chat.']]],
      ['Which part of the email is it? {}', ['the purpose', 'the details', 'the closing'], [
        ['I am writing to ask for help to find my bag.', 0, 'It says why you are writing.'], ['It is on Friday 12 March at 2 pm in the hall.', 1, 'It gives the day, the time and the place.'], ['Thank you. Yours sincerely, Priya', 2, 'It thanks the reader and ends the email.']]]],
    medium: [
      ['Which is the better sentence to a teacher or a stranger? {}', ['the first', 'the second'], [
        ['First: "Can\'t come, sorry." Second: "I am sorry that I cannot attend."', 1, 'Full words and a full sentence are more formal.'], ['First: "Could you please repair the tap?" Second: "Fix the tap now."', 0, 'A request is more polite than an order.'], ['First: "The noise is driving us nuts!" Second: "The noise makes it hard to study at night."', 1, 'A calm fact helps the reader to understand the problem.'], ['First: "I would appreciate a reply by Friday." Second: "Reply asap pls."', 0, 'Full words and a clear date.']]],
      ['What is this email to parents about Sports Day missing? {}', ['the date', 'the place', 'what to wear', 'the start time'], [
        ['Sports Day starts at 8 am at Bishan Stadium. Students must wear PE attire.', 0, 'Parents cannot plan without the date.'], ['Sports Day is on 12 March at 8 am. Students must wear PE attire.', 1, 'It does not say where to go.'], ['Sports Day is on 12 March at 8 am at Bishan Stadium.', 2, 'Students would not know what to wear.'], ['Sports Day is on 12 March at Bishan Stadium. Students must wear PE attire.', 3, 'It does not say when to arrive.']]],
      ['Finding or recommendation? {}', ['finding', 'recommendation'], [
        ['Of the 40 students, 28 wait for more than ten minutes.', 0, 'It is a fact from a survey.'], ['We recommend opening a third rice stall.', 1, 'It says what should be done.'], ['There is only one bin near the field.', 0, 'It is a fact that someone saw.'], ['The school should place two more bins near the benches.', 1, '"Should" shows a suggestion.']]],
      ['Which subject line is best? {}', ['Hello!!!', 'Request to change my shift on 13 March', 'Broken light outside Room 5-3', 'Important'], [
        ['You want to work on a different day.', 1, 'It names the request and the date.'], ['You want someone to repair a light.', 2, 'It names the problem and the place.']]]],
    hard: [
      ['What kind of writing does the task need? {}', ['report', 'proposal', 'speech', 'complaint'], [
        ['Tell the principal what your survey about recess found.', 0, 'A report gives findings.'], ['Ask the principal to approve your plan for a school garden.', 1, 'A proposal puts forward a plan and asks for approval.'], ['Persuade your schoolmates at assembly to donate books.', 2, 'A speech is written to be heard.'], ['Tell a shop that the kettle you bought leaks, and ask for a refund.', 3, 'A complaint says what went wrong and what you want.']]],
      ['What is the main problem with this sentence in a formal email? {}', ['it is too informal', 'it is rude', 'it is not clear', 'it is not needed'], [
        ['"The new timetable is kinda cool." (feedback to the principal)', 0, '"Kinda cool" is for friends.'], ['"Your staff are useless." (a complaint to a shop)', 1, 'Say what went wrong. Do not insult the reader.'], ['"Something is wrong with a thing in the block." (a repair request)', 2, 'The reader needs to know what is broken, and where.'], ['"My favourite colour is green." (a request for a refund)', 3, 'It does not help the reader to decide.']]],
      ['Which reason best supports this recommendation? {}', ['so that diners can return trays easily', 'so that students can drink water safely', 'so that residents stay dry when it rains'], [
        ['We recommend placing tray return racks near the exits.', 0, 'The reason must match the suggestion.'], ['We recommend building a shelter at the bus stop.', 2, 'The reason must match the suggestion.'], ['We recommend repairing the water cooler on Level 2.', 1, 'The reason must match the suggestion.']]],
      findingQ]
  },
  adverts: {
    easy: [
      ['Which part of a poster is it? {}', ['headline', 'slogan', 'call to action', 'small print'], [
        ['The biggest words at the top, which catch the eye', 0, 'The headline grabs attention first.'], ['A short, catchy phrase that is easy to remember', 1, 'One example is "Small hands, big change."'], ['"Sign up by 5 March"', 2, 'It tells the reader what to do.'], ['Tiny words at the bottom that add a condition', 3, 'Always read them before you decide.']]],
      ['Who is it for? {}', ['older adults', 'parents', 'students'], [
        ['Free eye checks for seniors at the community club', 0, '"Seniors" names the group.'], ['Is your child ready for Primary 1? Join our talk.', 1, '"Your child" speaks to parents.'], ['Exams over? Join our holiday coding club!', 2, '"Exams over?" speaks to students.']]],
      ['Inform or persuade? {}', ['to inform', 'to persuade'], [
        ['The library closes at 4 pm on Fridays.', 0, 'It only gives a fact.'], ['Make the library your second home!', 1, 'It wants you to visit more often.'], ['Lift B is being repaired. Please use Lift A.', 0, 'It tells people what they need to know.'], ['Do not miss the best show of the year!', 1, '"Best" is an opinion, and it wants you to go.']]]],
    medium: [
      ['Which technique is used? {}', ['urgency', 'peer pressure', 'contrast', 'appeal to emotion'], [
        ['Only 2 days left!', 0, 'Little time makes people hurry.'], ['Do not be the only one who has not joined!', 1, 'It makes people afraid of being left out.'], ['One minute of your time. Years of clean water.', 2, 'A short time is set against a long benefit.'], ['Luna waits by the door every day. Give her a home.', 3, 'A lonely pet makes readers feel sad and want to help.']]],
      ['What is the effect? {}', ['it makes the reader hurry', 'it makes the reader feel trust', 'it speaks straight to the reader'], [
        ['"Ends tonight!"', 0, 'This is urgency.'], ['A photo of a named dentist, with the name of her clinic', 1, 'A real, named expert can be checked.'], ['"YOU can save water today."', 2, '"You" makes the message personal.']]],
      ['What does the small print change? {}', ['the offer is for some people only', 'the offer is for a short time only', 'the offer costs more than it seems'], [
        ['"Free drink!*" *For members only.', 0, 'Other customers must pay.'], ['"Half price!*" *3 pm to 5 pm only.', 1, 'At other times you pay the full price.'], ['"Free toy!*" *Delivery $6.', 2, 'You still have to pay $6.']]],
      payQ],
    hard: [
      ['Why should you be careful? {}', ['the axis does not start at zero', 'no total is given', 'the expert is not named', 'it compares only with their own product'], [
        ['A bar chart starts at 88%, so 92% looks twice as tall as 90%.', 0, 'Cutting the axis makes a small difference look big.'], ['"9 in 10 of those we asked loved it!" It does not say how many were asked.', 1, 'Perhaps only ten people were asked.'], ['"Experts say it works."', 2, 'You cannot check who said it.'], ['"Low sugar*" *compared with our original drink.', 3, 'It may still have a lot of sugar.']]],
      ['Which is the best full answer? {}', ['The word "only" creates urgency, so readers feel they must act quickly.', 'The words "your child" speak to parents, so they feel it is about their family.', 'The contrast shows that a small effort has a big result.'], [
        ['"Only 5 seats left!" Explain the effect.', 0, 'It names the word, the technique and the effect.'], ['"Give your child a head start." Explain the effect.', 1, 'It names the words, the reader and the effect.'], ['"Two minutes to sort. A cleaner city for years." Explain the effect.', 2, 'It names the technique and what it suggests.']]],
      ['Photo and words: what is the link? {}', ['the photo supports the words', 'the photo goes against the words', 'the photo adds something the words leave out'], [
        ['Words: "Our park is full of life." Photo: children playing beside tall trees.', 0, 'Both give the same message.'], ['Words: "Our park is spotless." Photo: an overflowing bin.', 1, 'The photo makes the words hard to believe.'], ['Words: "New playground opens on Saturday." Photo: a child in a wheelchair on a special swing.', 2, 'The photo shows that the playground is for everyone. The words do not say so.']]],
      offerQ]
  }
};
const make = (tool, lv, rnd = Math.random) => {
  const sets = bank[tool][['easy', 'medium', 'hard'][lv - 1]], s = sets[Math.floor(rnd() * sets.length)];
  if (typeof s === 'function') return s(rnd);
  const it = s[2][Math.floor(rnd() * s[2].length)];
  return { q: s[0].replace('{}', () => it[0]), opts: s[1], ans: it[1], why: it[2] };
};
module.exports = { TASKS, TONES, GAPS, POSTERS, READERS, CHART, pictures: P, bank, make };

TT.englishKit = module.exports;
})(globalThis.TT = globalThis.TT || {});
