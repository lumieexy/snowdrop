(TT => {
  const L = TT.lang;
  const read = L.parse(`
0|Ali has a small green boat. He takes it to the pond. Splash! The boat goes round and round. "Look, it can spin!" he shouts.|Stop at each full stop. Make Splash! sound loud and happy.
0|Mum gives me a warm bun. I share it with Mei. She smiles and says, "Thank you!" We sit under the tree and eat.|Say "Thank you!" the way Mei would say it.
1|The wind howled all night. In the morning, Priya ran to the window. The old rain tree had fallen across the path! "Nobody touch it," warned Uncle Raj, "the branches may still move."|Slow down for the warning. Let your voice rise at the exclamation mark.
1|Every Saturday, Grandfather repairs clocks at the void deck. He never asks for money. "Listen," he tells the children, "every clock has its own heartbeat."|Pause before Grandfather speaks, and make his voice gentle.
2|Nobody had expected the quietest boy in class to volunteer. Yet there he stood, hands trembling, facing two hundred schoolmates. He took a breath, unfolded a crumpled sheet of paper and began. By the third line, the hall had fallen completely silent.|Build up slowly. Drop your voice on "completely silent".
3|Good morning, everyone. Please check that you have your safety shoes and gloves. The lift on the left is being repaired, so use the one near the canteen. If you feel unwell at any time, tell your supervisor at once.|Speak clearly, as if giving instructions at work. Stress the words people must remember.
4|We are often told to follow our passion, as though it were waiting for us like a bus. For most people, however, interest grows slowly. It begins with curiosity, survives boredom and, only after months of effort, starts to feel like love.|Group the words into ideas. Stress however, because the argument turns there.
5|A city forgets in small ways. A bookshop becomes a bubble tea stall; a playground is fenced off, then flattened. None of these losses makes the news. Yet one morning we look up and realise that the place we grew up in now exists only in conversation.|Let each example land. Pause before the last thought, and do not rush it.`);
  const talk = L.parse(`
0|What do you like to do with your family? Tell me about one time.|Who was there?;What did you do?;How did you feel?
0|Tell me about your favourite place to play.|Where is it?;What can you do there?;Who do you go with?
1|Do you think children should help with housework? Why?|What do you do at home?;Who does it help?;What can children learn from it?
1|Tell me about a time you helped someone.|What was the problem?;What did you do?;How did the person react?
2|Some people never return their trays at food centres. What do you think about this?|How does it affect others?;Have you seen this?;What could change their minds?
2|Would you rather read a book or watch the film of it? Why?|What does each one do better?;An example you know;When might you change your mind?
3|A new worker at your job keeps making mistakes. What would you do?|How might they feel?;What could you show them?;When would you tell the manager?
3|Is it better to pay with cash or by phone? Why?|What is easier?;What can go wrong?;Who may find it difficult?
4|Should schools start later in the morning?|Effects on sleep and learning;Effects on parents and transport;A fair compromise
4|Has social media made friendship better or worse?|A benefit with an example;A harm with an example;What matters more than the app
5|How far should a community go to preserve old buildings?|What is lost when they go;Who pays, and who benefits;When change is justified
5|Is it ever right to break a rule?|A case where the rule causes harm;What happens if everyone decides for themselves;Where you draw the line`);
  const o = { read, talk, starters: ['I think … because …', 'For example, last year I …', 'It made me feel …', 'Some people may say … but …'], tips: [
    ['Reading aloud', 'Group words into ideas, not single words. Pause at commas and stop at full stops.'], ['Word endings', 'Say the last sounds clearly: asked, months, desks.'],
    ['Conversation: P-E-E', 'Give your Point, Explain why, then share an Example from your own life.'], ['Stuck?', 'Say "That is an interesting question" and describe something you have seen. Do not stay silent.']] };
  TT.oralEn = o;
  TT.tools.oral = {
    name: 'Oral practice', subject: 'English', level: 'P1–Sec 4', levels: true, words: 'speaking reading aloud stimulus conversation pronunciation spoken interaction g1 g2 g3',
    blurb: 'Read a passage aloud, hear it read back, then answer a conversation question against the clock.',
    mount: el => L.oral(el, 'or', o)
  };
  TT.qmakers.oral = { make: lv => { const x = TT.pick(L.pool(talk, lv)); return { q: 'Discuss with a partner, then write your main ideas:\n' + x.q, a: 'Ideas to cover: ' + x.a.split(';').join('; ') }; } };
})(globalThis.TT = globalThis.TT || {});
