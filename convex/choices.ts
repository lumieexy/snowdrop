// Picks four tap-choice answers for a lesson question. Pure, so it can be tested with plain node.

// A seeded random generator, so the same seed always gives the same quiz.
export function rng(seed: number): () => number {
  let a = Math.floor(Math.abs(seed % 1) * 2 ** 31) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(xs: T[], rand: () => number): T[] {
  const out = xs.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Wrong numbers near the right one. Returns null if fewer than 3 distinct wrong answers exist.
function numericWrong(answer: string, rand: () => number): string[] | null {
  const n = Number(answer), dp = (answer.split(".")[1] ?? "").length;
  const cands = new Set<string>();
  for (const s of [1, 2, 3, 5, 10, 0.5, 0.1, 100]) {
    for (const x of [n + s, n - s]) if (x >= 0 || n < 0) cands.add(x.toFixed(dp));
  }
  if (n !== 0) { cands.add((n * 2).toFixed(dp)); cands.add((n / 2).toFixed(dp)); }
  const wrong = [...cands].filter((c) => c !== answer && Number(c) !== n);
  return wrong.length >= 3 ? shuffle(wrong, rand).slice(0, 3) : null;
}

// Wrong words taken from other answers in the same course. Returns null if there are not 3 of them.
function textWrong(answer: string, pool: string[], rand: () => number): string[] | null {
  const seen = new Set([answer.toLowerCase()]);
  const wrong: string[] = [];
  for (const p of shuffle(pool, rand)) {
    const k = p.toLowerCase();
    if (seen.has(k)) continue;
    seen.add(k);
    wrong.push(p);
    if (wrong.length === 3) return wrong;
  }
  return null;
}

// Returns the four choices and which one is correct, or null if the question cannot get four sensible choices.
export function makeChoices(answer: string, pool: string[], rand: () => number): { answers: string[]; correct: number } | null {
  const a = answer.trim();
  const numeric = /^\d+(\.\d+)?$/.test(a);
  const wrong = numeric ? numericWrong(a, rand) : textWrong(a, pool, rand);
  if (!wrong) return null;
  const answers = shuffle([a, ...wrong], rand);
  return { answers, correct: answers.indexOf(a) };
}

// A question written as multiple choice: four lines "A. ..." to "D. ..." at the end. Null for any other question.
export function optionsOf(q: string): { q: string; answers: string[] } | null {
  const m = q.match(/^([\s\S]+)\nA\. (.+)\nB\. (.+)\nC\. (.+)\nD\. (.+)$/);
  return m ? { q: m[1], answers: m.slice(2, 6) } : null;
}

// Its answer is such as "B. Voltmeter". Null unless the question has options and the answer is one of them.
export function ownChoices(q: string, answer: string): { q: string; answers: string[]; correct: number } | null {
  const o = optionsOf(q);
  if (!o) return null;
  const correct = o.answers.findIndex((x, i) => `${"ABCD"[i]}. ${x}` === answer.trim());
  return correct < 0 ? null : { ...o, correct };
}

// Looser than ownChoices, for games: also reads "(A) cup  (B) hat  (C) pen" and "A 踢" lists of three or four.
// "bad" means the question lists choices that could not be read, so made-up ones must not be added under it.
export function readChoices(q: string, answer: string): { q: string; answers: string[]; correct: number } | "bad" | null {
  const own = ownChoices(q, answer);
  if (own) return own;
  const half = (s: string) => s.replace(/（([A-D])）/g, "($1)"); // Chinese brackets, same length
  q = half(q); answer = half(answer);
  const at = q.search(/\n\(?A[.)\s]/);
  if (at < 0) return /\([AB]\) /.test(q) ? "bad" : null;
  const parts = q.slice(at).split(/(?:^|\s)\(?[A-D](?:\)|\.|(?=[\s　]))[\s　]*/).slice(1).map((s) => s.trim());
  const letters = (q.slice(at).match(/(?:^|\s)\(?[A-D](?:\)|\.|(?=[\s　]))/g) ?? []).map((s) => s.replace(/[^A-D]/g, "")).join("");
  if (!["ABC", "ABCD"].includes(letters) || parts.some((p) => !p || p.includes("\n"))) return "bad";
  const a = answer.trim(), m = a.match(/^\(?([A-D])(?:[).:]|\s|　|$)/);
  const correct = m ? "ABCD".indexOf(m[1]) : parts.findIndex((p) => p.toLowerCase() === a.toLowerCase());
  return correct >= 0 && correct < parts.length ? { q: q.slice(0, at), answers: parts, correct } : "bad";
}

// The one marking rule, used by the server and the app. A multiple-choice answer also takes the letter, "B.", "(b)" or the text alone.
export function answerMatches(given: string | undefined, q: string, answer: string): boolean {
  const norm = (s: string) => String(s ?? "").trim().replace(/\s+/g, " ").toLowerCase();
  const g = norm(given ?? ""), a = norm(answer);
  const own = ownChoices(String(q ?? ""), String(answer ?? ""));
  if (!own) return g === a;
  const letter = "abcd"[own.correct];
  return g === a || [letter, letter + ".", "(" + letter + ")", norm(own.answers[own.correct])].includes(g);
}

// The text of every question in homework a student still has to hand in. Public games must not show its answer.
// shortcut: reads every set and hand-in on each call; add an "open" index once there are thousands of them.
export async function openHomework(ctx: any): Promise<Set<string>> {
  const given = await ctx.db.query("assignments").collect();
  if (!given.length) return new Set();
  const handedIn = new Set((await ctx.db.query("submissions").collect()).map((s: any) => s.assignmentId));
  const sets = new Set<any>(given.filter((a: any) => !handedIn.has(a._id)).map((a: any) => a.quizId));
  const out = new Set<string>();
  for (const id of sets) for (const q of (await ctx.db.get(id))?.questions ?? []) out.add(String(q.q));
  return out;
}
