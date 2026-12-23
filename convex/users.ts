import { components } from "./_generated/api";
import { internalMutation, query } from "./_generated/server";
import type { QueryCtx } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { ConvexError, v } from "convex/values";
// Called once when an account is first created. Role is set later: owner by hand, tutors by the owner.
export const createUser = internalMutation({
  args: {
    method: v.object({
      name: v.literal("usernamePassword"),
      profile: v.object({}),
    }),
  },
  returns: v.id("users"),
  handler: async (ctx) => {
    return await ctx.db.insert("users", { role: "tutor" });
  },
});
// The signed-in user's role, or null when signed out. Used by the tutor room to pick what to show.
export const me = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;
    const user = await ctx.db.get(userId);
    return user ? { role: user.role } : null;
  },
});
// Server-only: change a user's role. Internal, so the website cannot call it; run it from the Convex CLI or dashboard.
export const setRole = internalMutation({
  args: { userId: v.id("users"), role: v.union(v.literal("owner"), v.literal("tutor")) },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.userId, { role: args.role });
  },
});
async function requireOwner(ctx: QueryCtx) {
  const me = await getAuthUserId(ctx);
  const owner = me ? await ctx.db.get(me) : null;
  if (!owner || owner.role !== "owner") throw new ConvexError("Not allowed");
}
// Owner: everyone who has signed up, newest first. Light: a tutor's counts are read one at a time by accountDetail.
export const listAccounts = query({
  args: {},
  handler: async (ctx) => {
    await requireOwner(ctx);
    const users = await ctx.db.query("users").collect();
    const out = [];
    for (const u of users) {
      out.push({
        id: u._id,
        username: await ctx.runQuery(components.authUsername.public.getUsername, { userId: u._id }),
        displayName: u.displayName ?? null,
        role: u.role,
        joined: u._creationTime,
      });
    }
    return out.sort((a, b) => b.joined - a.joined);
  },
});
// Owner: one tutor's counts, students and last activity, read when the owner opens that tutor.
export const accountDetail = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    await requireOwner(ctx);
    const u = await ctx.db.get(args.userId);
    if (!u) return null;
    const by = <T extends "students" | "quizzes" | "assignments" | "lessonPlans">(t: T) =>
      ctx.db.query(t).withIndex("by_tutor", (q: any) => q.eq("tutorId", u._id)).collect();
    const [students, sets, given, plans, questions] = await Promise.all([
      by("students"), by("quizzes"), by("assignments"), by("lessonPlans"),
      ctx.db.query("questions").withIndex("by_tutor", (q) => q.eq("tutorId", u._id)).collect(),
    ]);
    let done = 0;
    for (const a of given) if (await ctx.db.query("submissions").withIndex("by_assignment", (q) => q.eq("assignmentId", a._id)).first()) done++;
    const lastMade = Math.max(u._creationTime, ...[...students, ...sets, ...given, ...plans, ...questions].map((r) => r._creationTime));
    return {
      id: u._id,
      lastMade,
      plans: plans.length,
      questions: questions.length,
      sets: sets.length,
      homeworkGiven: given.length,
      homeworkDone: done,
      students: students.map((s) => ({ username: s.username, displayName: s.displayName, joined: s._creationTime })),
    };
  },
});
