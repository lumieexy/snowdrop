// Questions for the Games page: lesson questions with four tap choices, by topic. Open to everyone, like quiz battle.
import { query } from "./_generated/server";
import { v } from "convex/values";
import { makeChoices, openHomework, readChoices, rng } from "./choices";

type Row = { topicId?: string; data: any; source: string };
const LEVEL: Record<string, number> = { easy: 0, medium: 1, hard: 2 };

// Can this lesson question be played by tapping? Long, two-part and drawing questions cannot.
export function playable(r: Row): boolean {
  const q = r.data?.q, a = r.data?.answer;
  if (r.source !== "lesson" || typeof q !== "string" || typeof a !== "string" || !a.trim()) return false;
  const own = readChoices(q, a);
  if (own) return own !== "bad";
  // A whole sentence or a model answer is easy to tell from other answers, so it is not asked.
  return a.trim().length <= 40 && !/[（(。;；]|\.$/.test(a.trim()) && q.length <= 420 && !/\([a-e]\)|\([ivx]+\)/.test(q + a) && !/\b(draw|sketch|plot|describe|explain|suggest|state two|give two|name two|list)\b/i.test(q);
}

// Wrong answers for a written one. A number keeps its unit: "34 cm" gets "39 cm", never "0.5 kg".
export function choicesFor(answer: string, pool: string[], rand: () => number) {
  const a = answer.trim(), m = a.match(/^(\$|−|-)?(\d+(?:\.\d+)?)(\s?[^\d\s=/^,.:;][^\d=/^,.:;]{0,11})?$/);
  if (!m || (!m[1] && !m[3])) return makeChoices(a, pool, rand);
  const made = makeChoices(m[2], [], rand);
  return made && { answers: made.answers.map((x) => (m[1] ?? "") + x + (m[3] ?? "")), correct: made.correct };
}

// Other answers that look like this one: words with words, numbers with numbers, about as long.
const near = (a: string, pool: string[]) => pool.filter((p) => /\d/.test(p) === /\d/.test(a) && p.length <= a.length * 2.5 + 3 && p.length * 2.5 + 3 >= a.length);
// Of those, the ones with the same signs, so a fraction is never listed with "$160". Numbers with no sign match only each other.
const shape = (s: string) => [...new Set(s.replace(/[\d\s.,−-]/g, "").replace(/\p{L}+/gu, "a"))].sort().join("");
export const alike = (a: string, pool: string[]) => near(a, pool).filter((p) => shape(p) === shape(a));

// The marking steps as one short reason. Multiple choice holds "D. 12.54\nWhy: ...".
export function reason(data: any): string {
  const lines = (Array.isArray(data.steps) ? data.steps : []).map((s: any) => String(Array.isArray(s) ? s[0] : s));
  const all = lines.join("\n"), why = all.match(/\nWhy: ([\s\S]+)$/);
  return (why ? why[1] : lines.join("; ")).slice(0, 700);
}

const rowsOf = (ctx: any, courseKey: string) => ctx.db.query("questions").withIndex("by_course", (q: any) => q.eq("courseKey", courseKey)).collect();

export const courses = query({
  args: {},
  handler: async (ctx) => (await ctx.db.query("courses").collect()).map((c) => ({ key: c.key, name: c.group, level: c.level })),
});

export const topics = query({
  args: { courseKey: v.string() },
  handler: async (ctx, { courseKey }) => {
    const n = new Map<string, number>(), open = await openHomework(ctx);
    for (const r of await rowsOf(ctx, courseKey)) if (playable(r) && !open.has(r.data.q)) n.set(r.topicId, (n.get(r.topicId) ?? 0) + 1);
    const rows = await ctx.db.query("topics").withIndex("by_course", (q) => q.eq("courseKey", courseKey)).collect();
    return rows.sort((a, b) => a.order - b.order).map((t) => ({ id: t.topicId, title: t.title, n: n.get(t.topicId) ?? 0 })).filter((t) => t.n >= 3);
  },
});

export const pack = query({
  args: { courseKey: v.string(), topicId: v.optional(v.string()), diff: v.optional(v.string()), count: v.number(), seed: v.number() },
  handler: async (ctx, args) => {
    const rand = rng(args.seed), all = ((await rowsOf(ctx, args.courseKey)) as Row[]).filter(playable);
    const open = await openHomework(ctx), free = all.filter((r) => !open.has(r.data.q));
    const inTopic = args.topicId ? free.filter((r) => r.topicId === args.topicId) : free;
    const just = args.diff ? inTopic.filter((r) => r.data.diff === args.diff) : inTopic;
    // Too few at this level: the other levels of the same topic follow.
    const mix = (xs: Row[]) => xs.map((r) => ({ r, n: rand() })).sort((a, b) => a.n - b.n).map((x) => x.r);
    const order = [...mix(just), ...(just.length < 8 ? mix(inTopic.filter((r) => !just.includes(r))) : [])];
    const written = all.filter((r) => !readChoices(r.data.q, r.data.answer));
    const answersOf = (rows: Row[]) => rows.map((r) => String(r.data.answer).trim());
    const course = answersOf(written), want = Number.isFinite(args.count) ? Math.max(1, Math.min(30, Math.floor(args.count))) : 10;
    const out: any[] = [];
    for (const r of order) {
      if (out.length >= want) break;
      const q = String(r.data.q), a = String(r.data.answer);
      const topic = answersOf(written.filter((x) => x.topicId === r.topicId));
      let made = readChoices(q, a) as Exclude<ReturnType<typeof readChoices>, "bad">;
      for (const pool of [alike(a, topic), alike(a, course), near(a, topic), near(a, course)]) made ??= choicesFor(a, pool, rand);
      if (made) out.push({ q, ...made, why: reason(r.data), svg: r.data.svg, diff: LEVEL[r.data.diff] ?? 1, topic: r.topicId });
    }
    return out;
  },
});
