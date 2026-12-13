// A tutor's lesson plans. Each plan belongs to one tutor and no one else can open it.
import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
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
      objectives: fields.objectives.map((o) => o.trim()).filter(Boolean).slice(0, 20),
      steps: fields.steps.slice(0, 30).map((s) => ({ minutes: Math.max(0, Math.round(s.minutes) || 0), activity: s.activity.slice(0, 500), materials: s.materials.slice(0, 300) })),
      exitCheck: fields.exitCheck.slice(0, 1000),
      notes: fields.notes.slice(0, 3000),
    };
    if (id) {
      const row = await ctx.db.get(id);
      if (!row || row.tutorId !== me._id) throw new Error("Not your plan");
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
    if (!row || row.tutorId !== me._id) throw new Error("Not your plan");
    await ctx.db.delete(args.id);
  },
});
