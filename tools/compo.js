(TT => {
  const L = TT.lang;
  const types = [
    { id: 'story', name: 'Story', bands: [0, 1, 2, 3, 4, 5], parts: [
      ['1. Who, where, when', 'Start close to the action. What can the reader see or hear?'], ['2. The problem begins', 'What goes wrong? What does the character want?'],
      ['3. The worst moment', 'Slow down here. Use short sentences, actions and feelings.'], ['4. How it is solved', 'The character should do something, not just be lucky.'], ['5. What changed', 'What did the character learn, feel or decide?']],
      topics: [['A lost pet', 'A surprise at the void deck', 'My first day at a new school', 'Caught in the rain'], ['A promise that was hard to keep', 'An accident at the hawker centre', 'The day I told the truth', 'A stranger who helped'], ['Write about a time when doing the right thing cost you something.', 'Write about a decision you still think about.', 'Write a story that begins and ends in the same place.']] },
    { id: 'describe', name: 'Description', bands: [2, 3, 4, 5], parts: [
      ['1. First impression', 'One strong image of the place or person.'], ['2. Sights', 'Move in an order: near to far, or left to right.'], ['3. Sounds, smells, textures', 'Choose two that only this place would have.'], ['4. People and movement', 'What are they doing? Use exact verbs.'], ['5. The feeling it leaves', 'End on one small detail, not a summary.']],
      topics: [['A wet market in the morning', 'Your favourite corner at home'], ['An MRT station at rush hour', 'A person in your family at work'], ['A place that feels different at night', 'A neighbourhood that is disappearing']] },
    { id: 'message', name: 'Email or letter', bands: [2, 3, 4, 5], parts: [
      ['1. Who is it for, and why?', 'This decides how formal to be. Greet them correctly.'], ['2. Reason for writing', 'Say it in the first two sentences.'], ['3. Details they need', 'Cover every point in the task. Use your own words.'], ['4. What you want them to do', 'Be clear and polite. Give a date if it matters.'], ['5. Closing', 'Dear Sir or Madam ends with Yours faithfully. Dear Mrs Lim ends with Yours sincerely. Friends get a warm close.']],
      topics: [['Thank your neighbour for looking after your cat.', 'Invite a friend to a class picnic.'], ['Ask your teacher for permission to hold a charity sale.', 'Complain to a shop about a faulty fan and ask for a refund.'], ['Write to the Town Council proposing a better use for an empty space.', 'Write to your principal to argue for or against longer recess.']] },
    { id: 'explain', name: 'Explaining essay', bands: [4, 5], parts: [
      ['1. Introduction', 'Say what the topic is and why it matters.'], ['2. First point', 'Point, explain, example, link back.'], ['3. Second point', 'A different side, not the same idea in new words.'], ['4. Third point', 'Point, explain, example, link back.'], ['5. Conclusion', 'What should the reader now understand?']],
      topics: [['Why do people enjoy team sports?', 'What makes a good friend?'], ['How can teenagers look after their mental health?', 'Why do some people prefer online shopping?'], ['What can a city do to become kinder to older people?', 'How does social media change the way we see ourselves?']] },
    { id: 'argue', name: 'Argument essay', bands: [4, 5], parts: [
      ['1. Your stand', 'Answer the question clearly in one sentence.'], ['2. Strongest reason', 'Point, explain, evidence, link to your stand.'], ['3. Second reason', 'Look at a different group of people or a different effect.'], ['4. The other side', 'State the best opposing view fairly, then show why it is not enough.'], ['5. Conclusion', 'Weigh both sides. Do not add new points.']],
      topics: [['Should homework be banned on weekends?', 'Are pets good for families?'], ['Should students be allowed to use phones during recess?', 'Is it better to live in a city?'], ['"Technology has made us less patient." Do you agree?', '"Competition brings out the worst in people." How far do you agree?']] }];
  const o = { types, tips: [
    ['Plan for five minutes', 'A plan stops you from running out of ideas halfway.'], ['PEEL paragraphs', 'Point, Explain, Example, Link. One idea in each paragraph.'],
    ['Show, do not tell', 'Instead of "He was scared", try "His fingers would not stop shaking".'], ['Keep time to check', 'Look for missing words, tenses that jump about, and full stops.']] };
  TT.compoTypes = types;
  TT.tools.compo = {
    name: 'Writing planner', subject: 'English', level: 'P1–Sec 4', levels: true, words: 'composition essay situational writing email letter narrative argumentative expository peel g1 g2 g3',
    blurb: 'Plan a story, email, description or essay box by box, with prompts, a word count and a plan you can print.',
    mount: el => L.planner(el, 'co', o)
  };
  TT.qmakers.compo = L.plannerQmaker(o);
})(globalThis.TT = globalThis.TT || {});
