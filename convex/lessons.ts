// Lesson access and question banks. The owner grants tutors access to courses; tutors manage their own questions.
import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { requireRole, currentUser } from "./lib";

// Owner: every tutor, for the sharing list.
export const listTutors = query({
  args: {},
  handler: async (ctx) => {
    await requireRole(ctx, ["owner"]);
    const users = await ctx.db.query("users").collect();
    return users
      .filter((u) => u.role === "tutor")
      .map((u) => ({ id: u._id, displayName: u.displayName ?? null }));
  },
});

// Owner: every course, with the tutors who can see it.
export const listCoursesForOwner = query({
  args: {},
  handler: async (ctx) => {
    await requireRole(ctx, ["owner"]);
    const courses = await ctx.db.query("courses").collect();
    const access = await ctx.db.query("courseAccess").collect();
    return courses.map((c) => ({
      key: c.key,
      level: c.level,
      subject: c.subject,
      group: c.group,
      topicCount: c.topicCount,
      tutorIds: access.filter((a) => a.courseKey === c.key).map((a) => a.tutorId),
    }));
  },
});

// Owner: grant or remove one tutor's access to one course.
export const setCourseAccess = mutation({
  args: { courseKey: v.string(), tutorId: v.id("users"), granted: v.boolean() },
  handler: async (ctx, args) => {
    await requireRole(ctx, ["owner"]);
    const rows = await ctx.db
      .query("courseAccess")
      .withIndex("by_course", (q) => q.eq("courseKey", args.courseKey))
      .collect();
    const row = rows.find((r) => r.tutorId === args.tutorId);
    if (args.granted && !row) {
      await ctx.db.insert("courseAccess", { courseKey: args.courseKey, tutorId: args.tutorId });
    } else if (!args.granted && row) {
      await ctx.db.delete(row._id);
    }
  },
});

// Tutor: the courses the owner has granted to this tutor, with their topics.
export const listMyCourses = query({
  args: {},
  handler: async (ctx) => {
    const me = await currentUser(ctx);
    if (!me || me.role !== "tutor") return [];
    const grants = await ctx.db
      .query("courseAccess")
      .withIndex("by_tutor", (q) => q.eq("tutorId", me._id))
      .collect();
    const out = [];
    for (const g of grants) {
      const course = await ctx.db.query("courses").withIndex("by_key", (q) => q.eq("key", g.courseKey)).unique();
      if (!course) continue;
      const topics = await ctx.db.query("topics").withIndex("by_course", (q) => q.eq("courseKey", g.courseKey)).collect();
      topics.sort((a, b) => a.order - b.order);
      out.push({
        key: course.key,
        level: course.level,
        subject: course.subject,
        group: course.group,
        topics: topics.map((t) => ({ id: t.topicId, title: t.title, data: t.data })),
      });
    }
    return out;
  },
});

// Tutor: add a question to their own bank.
export const addQuestion = mutation({
  args: { diff: v.string(), data: v.any() },
  handler: async (ctx, args) => {
    const me = await requireRole(ctx, ["tutor", "owner"]);
    return await ctx.db.insert("questions", { source: "tutor", tutorId: me._id, diff: args.diff, data: args.data });
  },
});

// Tutor: delete one of their own questions at any time.
export const deleteQuestion = mutation({
  args: { id: v.id("questions") },
  handler: async (ctx, args) => {
    const me = await requireRole(ctx, ["tutor", "owner"]);
    const q = await ctx.db.get(args.id);
    if (!q || q.source !== "tutor" || q.tutorId !== me._id) throw new Error("Not allowed");
    await ctx.db.delete(args.id);
  },
});

// Tutor: their own questions.
export const listMyQuestions = query({
  args: {},
  handler: async (ctx) => {
    const me = await currentUser(ctx);
    if (!me || me.role === "student") return [];
    return await ctx.db.query("questions").withIndex("by_tutor", (q) => q.eq("tutorId", me._id)).collect();
  },
});

// Any signed-in user: set the name shown in the owner's sharing list.
export const setDisplayName = mutation({
  args: { name: v.string() },
  handler: async (ctx, args) => {
    const me = await currentUser(ctx);
    if (!me) throw new Error("Not signed in");
    await ctx.db.patch(me._id, { displayName: args.name.trim().slice(0, 60) });
  },
});

// Owner: one course's topics (learn cards, examples, tutor notes), for the pre-made lesson plans tab.
export const courseTopics = query({
  args: { courseKey: v.string() },
  handler: async (ctx, args) => {
    await requireRole(ctx, ["owner"]);
    const topics = await ctx.db.query("topics").withIndex("by_course", (q) => q.eq("courseKey", args.courseKey)).collect();
    topics.sort((a, b) => a.order - b.order);
    return topics.map((t) => ({ id: t.topicId, title: t.title, data: t.data }));
  },
});
