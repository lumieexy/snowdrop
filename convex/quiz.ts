// Public quiz battle: lesson questions with four tap choices. Tutor-written questions never appear here.
import { query } from "./_generated/server";
import { v } from "convex/values";
import { makeChoices, openHomework, readChoices, rng } from "./choices";

// The lesson courses that quiz battle can draw from.
export const courses = query({
  args: {},
  handler: async (ctx) => {
    const rows = await ctx.db.query("courses").collect();
    return rows.map((c) => ({ key: c.key, subject: c.subject, level: c.level }));
  },
});

// A quiz of `count` questions from one course (or a random course). `seed` keeps the result stable for a given call.
export const lessonQuiz = query({
  args: { courseKey: v.optional(v.string()), count: v.number(), seed: v.number() },
  handler: async (ctx, args) => {
    const rand = rng(args.seed);
    const all = await ctx.db.query("courses").collect();
    if (!all.length) return null;
    const course = all.find((c) => c.key === args.courseKey) ?? all[Math.floor(rand() * all.length)];
    const rows = await ctx.db
      .query("questions")
      .withIndex("by_course", (q) => q.eq("courseKey", course.key))
      .collect();
    const usable = rows.filter((r) => r.source === "lesson" && typeof r.data?.q === "string" && typeof r.data?.answer === "string" && r.data.answer.trim().length > 0 && r.data.answer.trim().length <= 60);
    // Wrong word answers come from the same topic first, then the rest of the course.
    const written = usable.filter((r) => !readChoices(String(r.data.q), String(r.data.answer)));
    const coursePool = written.map((r) => String(r.data.answer).trim());
    const topicPool = (t: string | undefined) => written.filter((r) => r.topicId === t).map((r) => String(r.data.answer).trim());
    const qs: { q: string; answers: string[]; correct: number; time: number }[] = [];
    const want = Number.isFinite(args.count) ? Math.max(1, Math.min(20, Math.floor(args.count))) : 10;
    const open = await openHomework(ctx);
    const order = usable.map((_, i) => i).filter((i) => !open.has(usable[i].data.q));
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    for (const i of order) {
      if (qs.length >= want) break;
      const r = usable[i];
      const own = readChoices(String(r.data.q), String(r.data.answer));
      if (own === "bad" || (own && own.answers.length !== 4)) continue;
      if (own) { qs.push({ ...own, time: 20 }); continue; }
      const made = makeChoices(String(r.data.answer), topicPool(r.topicId), rand) ?? makeChoices(String(r.data.answer), coursePool, rand);
      if (made) qs.push({ q: String(r.data.q), answers: made.answers, correct: made.correct, time: 20 });
    }
    return { title: `${course.subject} · ${course.level}`, qs };
  },
});
