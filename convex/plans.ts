// A tutor's lesson plans. Each plan belongs to one tutor and no one else can open it.
import { query, mutation } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import { requireRole } from "./lib";

const planFields = {
  title: v.string(),
  subject: v.string(),
  level: v.string(),
  minutes: v.number(),
  objectives: v.array(v.string()),
  steps: v.array(v.object({ minutes: v.number(), activity: v.string(), materials: v.string() })),
  exitCheck: v.string(),
  notes: v.string(),
  keyWords: v.optional(v.array(v.object({ term: v.string(), meaning: v.string() }))),
};

export const listMyPlans = query({
  args: {},
  handler: async (ctx) => {
    const me = await requireRole(ctx, ["tutor"]);
    const rows = await ctx.db.query("lessonPlans").withIndex("by_tutor", (q) => q.eq("tutorId", me._id)).collect();
    return rows.sort((a, b) => b._creationTime - a._creationTime);
  },
});

// Create a plan (no id) or replace one of the tutor's plans (with id).
export const savePlan = mutation({
  args: { id: v.optional(v.id("lessonPlans")), ...planFields },
  handler: async (ctx, args) => {
    const me = await requireRole(ctx, ["tutor"]);
    const { id, ...fields } = args;
    const clean = {
      ...fields,
      title: fields.title.trim().slice(0, 120) || "Untitled plan",
      minutes: Math.max(5, Math.min(300, Math.round(fields.minutes) || 60)),
      objectives: fields.objectives.map((o) => o.trim().slice(0, 300)).filter(Boolean).slice(0, 20),
      steps: fields.steps.slice(0, 30).map((s) => ({ minutes: Math.max(0, Math.round(s.minutes) || 0), activity: s.activity.slice(0, 500), materials: s.materials.slice(0, 300) })),
      exitCheck: fields.exitCheck.slice(0, 1000),
      notes: fields.notes.slice(0, 3000),
      keyWords: (fields.keyWords ?? []).slice(0, 60).map((k) => ({ term: k.term.trim().slice(0, 80), meaning: k.meaning.trim().slice(0, 300) })).filter((k) => k.term),
      updatedAt: Date.now(),
    };
    if (id) {
      const row = await ctx.db.get(id);
      if (!row || row.tutorId !== me._id) throw new ConvexError("Not your plan");
      await ctx.db.patch(id, clean);
      return id;
    }
    return await ctx.db.insert("lessonPlans", { tutorId: me._id, ...clean });
  },
});

export const deletePlan = mutation({
  args: { id: v.id("lessonPlans") },
  handler: async (ctx, args) => {
    const me = await requireRole(ctx, ["tutor"]);
    const row = await ctx.db.get(args.id);
    if (!row || row.tutorId !== me._id) throw new ConvexError("Not your plan");
    for (const g of await ctx.db.query("planAccess").withIndex("by_plan", (q) => q.eq("planId", args.id)).collect()) await ctx.db.delete(g._id);
    await ctx.db.delete(args.id);
  },
});

// Owner: every plan from every tutor, with the tutors the owner has allowed to see it.
export const listAllPlans = query({
  args: {},
  handler: async (ctx) => {
    await requireRole(ctx, ["owner"]);
    const plans = await ctx.db.query("lessonPlans").collect();
    const out = [];
    for (const p of plans) {
      const author = await ctx.db.get(p.tutorId);
      const grants = await ctx.db.query("planAccess").withIndex("by_plan", (q) => q.eq("planId", p._id)).collect();
      out.push({ id: p._id, title: p.title, subject: p.subject, level: p.level, minutes: p.minutes, authorName: author?.displayName ?? null, tutorIds: grants.map((g) => g.tutorId) });
    }
    return out;
  },
});

// Owner: allow or stop one tutor seeing one plan.
export const setPlanAccess = mutation({
  args: { planId: v.id("lessonPlans"), tutorId: v.id("users"), granted: v.boolean() },
  handler: async (ctx, args) => {
    await requireRole(ctx, ["owner"]);
    const rows = await ctx.db.query("planAccess").withIndex("by_plan", (q) => q.eq("planId", args.planId)).collect();
    const row = rows.find((r) => r.tutorId === args.tutorId);
    if (args.granted && !row) await ctx.db.insert("planAccess", { planId: args.planId, tutorId: args.tutorId });
    if (!args.granted && row) await ctx.db.delete(row._id);
  },
});

// Tutor: lesson plans the owner has shared with them (read only).
export const listSharedPlans = query({
  args: {},
  handler: async (ctx) => {
    const me = await requireRole(ctx, ["tutor"]);
    const grants = await ctx.db.query("planAccess").withIndex("by_tutor", (q) => q.eq("tutorId", me._id)).collect();
    const out = [];
    for (const g of grants) {
      const p = await ctx.db.get(g.planId);
      if (p) out.push({ id: p._id, title: p.title, subject: p.subject, level: p.level, minutes: p.minutes, objectives: p.objectives, steps: p.steps, exitCheck: p.exitCheck, notes: p.notes });
    }
    return out;
  },
});
