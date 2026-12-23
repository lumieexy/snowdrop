// Flashcard decks for signed-in tutors and the owner. Lesson cards follow the same access as the lessons.
import { query, QueryCtx } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import { Doc, Id } from "./_generated/dataModel";
import { requireRole } from "./lib";

const MAX_CARDS = 300;

async function grantedCourseKeys(ctx: QueryCtx, me: Doc<"users">): Promise<Set<string> | null> {
  if (me.role === "owner") return null; // null = every course
  const rows = await ctx.db.query("courseAccess").withIndex("by_tutor", (q) => q.eq("tutorId", me._id)).collect();
  return new Set(rows.map((r) => r.courseKey));
}

async function canSeePlan(ctx: QueryCtx, me: Doc<"users">, plan: Doc<"lessonPlans">) {
  if (me.role === "owner" || plan.tutorId === me._id) return true;
  const rows = await ctx.db.query("planAccess").withIndex("by_plan", (q) => q.eq("planId", plan._id)).collect();
  return rows.some((r) => r.tutorId === me._id);
}

const text = (x: unknown): string => (typeof x === "string" ? x : x == null ? "" : Array.isArray(x) ? x.map(text).join(", ") : String(x)).trim();

// What this user can make decks from.
export const sources = query({
  args: {},
  handler: async (ctx) => {
    const me = await requireRole(ctx, ["owner", "tutor"]);
    const keys = await grantedCourseKeys(ctx, me);
    const courses = (await ctx.db.query("courses").collect())
      .filter((c) => !keys || keys.has(c.key))
      .map((c) => ({ key: c.key, label: c.subject + " · " + c.level }));
    let plans: Doc<"lessonPlans">[];
    if (me.role === "owner") plans = await ctx.db.query("lessonPlans").take(200);
    else {
      plans = await ctx.db.query("lessonPlans").withIndex("by_tutor", (q) => q.eq("tutorId", me._id)).take(200);
      for (const g of await ctx.db.query("planAccess").withIndex("by_tutor", (q) => q.eq("tutorId", me._id)).collect()) {
        const p = await ctx.db.get(g.planId);
        if (p) plans.push(p);
      }
    }
    const bank = await ctx.db.query("questions").withIndex("by_tutor", (q) => q.eq("tutorId", me._id)).take(1000); // capped: the count shows 1000 when there are more
    return {
      courses,
      plans: plans.map((p) => ({ id: p._id, title: p.title, words: (p.keyWords ?? []).length })),
      bankCount: bank.length,
    };
  },
});

// A course's topics, for choosing which ones go in the deck.
export const courseTopicList = query({
  args: { courseKey: v.string() },
  handler: async (ctx, args) => {
    const me = await requireRole(ctx, ["owner", "tutor"]);
    const keys = await grantedCourseKeys(ctx, me);
    if (keys && !keys.has(args.courseKey)) throw new ConvexError("Not allowed");
    const topics = await ctx.db.query("topics").withIndex("by_course", (q) => q.eq("courseKey", args.courseKey)).collect();
    return topics.sort((a, b) => a.order - b.order).map((t) => ({ id: t.topicId, title: t.title }));
  },
});

// The cards: front and back text, with a small tag (topic or difficulty).
export const deck = query({
  args: {
    source: v.union(v.literal("course"), v.literal("plan"), v.literal("bank")),
    courseKey: v.optional(v.string()),
    topicIds: v.optional(v.array(v.string())),
    kind: v.optional(v.union(v.literal("words"), v.literal("questions"))),
    planId: v.optional(v.id("lessonPlans")),
  },
  handler: async (ctx, args) => {
    const me = await requireRole(ctx, ["owner", "tutor"]);
    const cards: { front: string; back: string; tag: string }[] = [];
    if (args.source === "course") {
      if (!args.courseKey) throw new ConvexError("Choose a course");
      const keys = await grantedCourseKeys(ctx, me);
      if (keys && !keys.has(args.courseKey)) throw new ConvexError("Not allowed");
      const want = args.topicIds && args.topicIds.length ? new Set(args.topicIds) : null;
      const topics = (await ctx.db.query("topics").withIndex("by_course", (q) => q.eq("courseKey", args.courseKey!)).collect())
        .filter((t) => !want || want.has(t.topicId))
        .sort((a, b) => a.order - b.order);
      if (args.kind === "questions") {
        const titles = new Map(topics.map((t) => [t.topicId, t.title]));
        const qs = await ctx.db.query("questions").withIndex("by_course", (q) => q.eq("courseKey", args.courseKey!)).collect();
        for (const q of qs) {
          if (q.source !== "lesson" || !titles.has(q.topicId ?? "")) continue;
          const front = text(q.data?.q), back = text(q.data?.answer);
          if (front && back) cards.push({ front, back, tag: (titles.get(q.topicId ?? "") ?? "") + " · " + q.diff });
        }
      } else {
        for (const t of topics) {
          for (const w of Array.isArray(t.data?.words) ? t.data.words : []) {
            const front = text(Array.isArray(w) ? w[0] : w?.term), back = text(Array.isArray(w) ? w[1] : w?.meaning);
            if (front && back) cards.push({ front, back, tag: t.title });
          }
        }
      }
    } else if (args.source === "plan") {
      if (!args.planId) throw new ConvexError("Choose a plan");
      const plan = await ctx.db.get(args.planId as Id<"lessonPlans">);
      if (!plan || !(await canSeePlan(ctx, me, plan))) throw new ConvexError("Not allowed");
      for (const k of plan.keyWords ?? []) cards.push({ front: k.term, back: k.meaning, tag: plan.title });
    } else {
      for (const q of await ctx.db.query("questions").withIndex("by_tutor", (x) => x.eq("tutorId", me._id)).collect()) {
        const front = text(q.data?.q), back = text(q.data?.answer);
        if (front && back) cards.push({ front, back, tag: "My question bank · " + q.diff });
      }
    }
    return cards.slice(0, MAX_CARDS);
  },
});
