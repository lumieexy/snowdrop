(TT => {
  const L = TT.lang;
  const words = `
0 apple:a fruit|happy:feeling glad|school:where you learn|water:you drink it|friend:someone you like|little:not big|because:gives a reason|mother:a parent|jump:to leap|green:a colour|house:a home|seven:one more than six
1 beautiful:very pretty|different:not the same|library:a place with books|tomorrow:the day after today|favourite:liked the most|enough:as much as needed|neighbour:lives next door|thought:an idea|careful:taking care|weather:rain or sunshine|believe:to think it is true|surprise:something you did not expect
2 necessary:needed|separate:to keep apart|definitely:without doubt|environment:the world around us|embarrass:to make someone feel awkward|rhythm:a steady beat|government:it runs a country|exaggerate:to make it sound bigger|mischievous:naughty in a playful way|conscience:your sense of right and wrong|occasion:a special time|queue:a line of people
3 receipt:proof you paid|appointment:a set time to meet|address:where someone lives|uniform:clothes for work or school|customer:someone who buys|manager:person in charge|interview:a meeting for a job|medicine:it treats illness|equipment:tools you need|salary:pay for work|schedule:a plan of times|certificate:proof you passed
4 accommodate:to make room for|privilege:a special right|perseverance:not giving up|controversial:causing argument|acquire:to obtain|maintenance:keeping in good condition|pronunciation:how a word is said|occurrence:something that happens|persuasive:able to convince|consequence:a result|reference:a mention or source|achievement:something done well
5 conscientious:careful and hard-working|bureaucracy:a system of many officials|entrepreneur:someone who starts a business|simultaneously:at the same time|hypocrisy:saying one thing, doing another|idiosyncrasy:an unusual personal habit|acknowledgement:recognising something|surveillance:close watching|inadvertently:without meaning to|unprecedented:never happened before|ubiquitous:found everywhere|juxtaposition:placing side by side to compare`
    .trim().split('\n').flatMap(l => { const b = +l.trim()[0]; return l.trim().slice(2).split('|').map(x => { const [w, hint] = x.split(':'); return { b, w, hint }; }); });
  TT.spellWords = words;
  // Hide letters from the middle of the word: more of them at each level. The first letter always stays.
  TT.spellGaps = (w, level) => { const at = TT.shuffle([...w].map((_, i) => i).slice(1)).slice(0, Math.max(1, Math.round((w.length - 1) * [0, .3, .5, .75][level]))); return [...w].map((c, i) => at.includes(i) ? '_' : c).join(' '); };
  TT.tools.spelling = {
    name: 'Spelling coach', subject: 'English', level: 'P1–Sec 4', levels: true, words: 'spelling dictation listening words list g1 g2 g3',
    blurb: 'Hear a word, spell it, see which letters went wrong, and practise only the ones you missed. Use your own list too.',
    mount: el => L.dictation(el, 'sp', { words })
  };
  TT.qmakers.spelling = { make: lv => { const x = TT.pick(L.pool(words, lv)); return { q: `Complete the word that means "${x.hint}":  ${TT.spellGaps(x.w, lv)}`, a: x.w }; } };
})(globalThis.TT = globalThis.TT || {});
