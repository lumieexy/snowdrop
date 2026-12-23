// Sets built from the lesson topics a tutor has been shared. The tutor chooses a total, or per-topic counts and difficulty.
import { query, mutation } from "./_generated/server";
import type { MutationCtx } from "./_generated/server";
import type { Doc } from "./_generated/dataModel";
import { v, ConvexError } from "convex/values";
import { requireRole } from "./lib";

const DIFFS = ["easy", "medium", "hard", "real"] as const;

// Courses this tutor was shared, as a set of keys. The owner has every course.
export async function grantedKeys(ctx: MutationCtx | import("./_generated/server").QueryCtx, me: { _id: any; role: string }): Promise<Set<string>> {
  if (me.role === "owner") return new Set((await ctx.db.query("courses").collect()).map((c) => c.key));
  const rows = await ctx.db.query("courseAccess").withIndex("by_tutor", (q) => q.eq("tutorId", me._id)).collect();
  return new Set(rows.map((r) => r.courseKey));
}

// A lesson question as a set question. Topic and difficulty are kept so weak topics can be found later.
// Its drawing (if any) is kept too, so "the graph above" can be answered; questions without one have no svg field.
export function lessonToSetQuestion(q: Doc<"questions">) {
  const d = q.data as any;
  const steps: unknown[] = Array.isArray(d.steps) ? d.steps : [];
  const svg = typeof d.svg === "string" && d.svg.startsWith("<svg") ? { svg: d.svg } : {};
  return {
    q: String(d.q ?? ""), answer: String(d.answer ?? ""), marks: Math.max(1, Number(d.marks) || 1),
    working: steps.map((s) => (Array.isArray(s) ? String(s[0]) : String(s))).join(" "),
    courseKey: q.courseKey, topicId: q.topicId, diff: q.diff, ...svg,
  };
}

// Tutor: each topic of one shared course, with how many lesson questions exist for it in each difficulty.
// One course at a time: every course at once reads too many questions for one query.
export const topicBank = query({
  args: { only: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const me = await requireRole(ctx, ["tutor", "owner"]);
    if (!args.only) return []; // an old page without a course gets an empty list, not an error
    const keys = await grantedKeys(ctx, me);
    const out = [];
    for (const courseKey of keys) {
      if (courseKey !== args.only) continue;
      const course = await ctx.db.query("courses").withIndex("by_key", (q) => q.eq("key", courseKey)).unique();
      if (!course) continue;
      const topics = await ctx.db.query("topics").withIndex("by_course", (q) => q.eq("courseKey", courseKey)).collect();
      const qs = await ctx.db.query("questions").withIndex("by_course", (q) => q.eq("courseKey", courseKey)).collect();
      topics.sort((a, b) => a.order - b.order);
      for (const t of topics) {
        const counts: Record<string, number> = { any: 0, easy: 0, medium: 0, hard: 0, real: 0 };
        for (const q of qs) {
          if (q.source !== "lesson" || q.topicId !== t.topicId) continue;
          counts.any++;
          if (q.diff in counts) counts[q.diff]++;
        }
        out.push({ courseKey, subject: course.subject, level: course.level, topicId: t.topicId, title: t.title, counts });
      }
    }
    return out;
  },
});

// Tutor: make a set from chosen topics. Without advanced settings, `total` is split evenly across the topics.
// With them, each row gives its own count and difficulty ("any" for all levels).
export const buildTopicSet = mutation({
  args: {
    title: v.string(),
    kind: v.union(v.literal("quiz"), v.literal("worksheet"), v.literal("test"), v.literal("homework")),
    total: v.number(),
    advanced: v.boolean(),
    rows: v.array(v.object({ courseKey: v.string(), topicId: v.string(), count: v.number(), diff: v.string() })),
  },
  handler: async (ctx, args) => {
    const me = await requireRole(ctx, ["tutor", "owner"]);
    if (!args.rows.length) throw new ConvexError("Pick at least one topic");
    const keys = await grantedKeys(ctx, me);
    const rows = args.rows.map((r, i) => {
      if (!keys.has(r.courseKey)) throw new ConvexError("That topic was not shared with you");
      if (r.diff !== "any" && !DIFFS.includes(r.diff as (typeof DIFFS)[number])) throw new ConvexError("Unknown difficulty");
      const even = Math.floor(args.total / args.rows.length) + (i < args.total % args.rows.length ? 1 : 0);
      const count = args.advanced ? Math.round(r.count) : even;
      if (!Number.isFinite(count) || count < 0 || count > 40) throw new ConvexError("Each topic needs 0 to 40 questions");
      return { ...r, count };
    });
    const total = rows.reduce((n, r) => n + r.count, 0);
    if (total < 1 || total > 100) throw new ConvexError("A set needs 1 to 100 questions");

    const picked: ReturnType<typeof lessonToSetQuestion>[] = [];
    const shortfall: string[] = [];
    const courseKeys = new Set(rows.filter((r) => r.count > 0).map((r) => r.courseKey));
    if (courseKeys.size > 8) throw new ConvexError("A set can use up to 8 courses. Pick topics from fewer courses.");
    const pools = new Map<string, Doc<"questions">[]>(); // each course is read once, however many topics come from it
    for (const r of rows) {
      if (r.count === 0) continue;
      if (!pools.has(r.courseKey)) pools.set(r.courseKey, await ctx.db.query("questions").withIndex("by_course", (q) => q.eq("courseKey", r.courseKey)).collect());
      const pool = pools.get(r.courseKey)!;
      const usable = pool.filter((q) => q.source === "lesson" && q.topicId === r.topicId && (r.diff === "any" || q.diff === r.diff) && typeof (q.data as any)?.answer === "string");
      for (let i = usable.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [usable[i], usable[j]] = [usable[j], usable[i]]; }
      const chosen = usable.slice(0, r.count);
      if (chosen.length < r.count) shortfall.push(`${r.topicId}: asked for ${r.count}, only ${chosen.length} ${r.diff === "any" ? "" : r.diff + " "}questions exist`);
      for (const q of chosen) picked.push(lessonToSetQuestion(q));
    }
    if (!picked.length) throw new ConvexError("No questions match those settings");
    for (let i = picked.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [picked[i], picked[j]] = [picked[j], picked[i]]; }
    const id = await ctx.db.insert("quizzes", {
      tutorId: me._id,
      title: args.title.trim().slice(0, 100) || "Topic set",
      kind: args.kind,
      settings: { source: "topics", rows },
      questions: picked,
    });
    return { id, count: picked.length, shortfall };
  },
});
