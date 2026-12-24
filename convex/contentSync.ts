// Server-only: fix a word or number in an imported lesson without replacing rows, so question ids that
// assignments point to stay the same. Run from the Convex CLI (`npx convex run --prod contentSync:setPath ...`).
import { internalMutation } from "./_generated/server";
import { v, ConvexError } from "convex/values";

export const setPath = internalMutation({
  args: {
    kind: v.union(v.literal("topic"), v.literal("question")),
    courseKey: v.string(),
    topicId: v.string(),
    oldQ: v.optional(v.string()), // a question row is found by its current question text
    id: v.optional(v.id("questions")), // or by its row id, for when two rows share a wording
    path: v.array(v.union(v.string(), v.number())),
    value: v.any(),
  },
  handler: async (ctx, a) => {
    let doc;
    if (a.kind === "topic") {
      const rows = await ctx.db.query("topics").withIndex("by_course", (q) => q.eq("courseKey", a.courseKey)).collect();
      const hit = rows.filter((r) => r.topicId === a.topicId);
      if (hit.length !== 1) throw new ConvexError(`topic ${a.topicId}: found ${hit.length}`);
      doc = hit[0];
    } else {
      const rows = await ctx.db.query("questions").withIndex("by_course", (q) => q.eq("courseKey", a.courseKey)).collect();
      const hit = rows.filter((r) => r.topicId === a.topicId && r.source === "lesson" && (a.id ? r._id === a.id : r.data?.q === a.oldQ));
      if (hit.length !== 1) throw new ConvexError(`question in ${a.topicId}: found ${hit.length}`);
      doc = hit[0];
    }
    const data = structuredClone(doc.data);
    let o = data;
    for (const k of a.path.slice(0, -1)) {
      if (o[k] === undefined) throw new ConvexError("bad path " + a.path.join("."));
      o = o[k];
    }
    o[a.path[a.path.length - 1]] = a.value;
    // Homework picks by the top-level diff, so a question's difficulty is set in both places.
    if (a.kind === "question" && a.path.length === 1 && a.path[0] === "diff") {
      if (!["easy", "medium", "hard"].includes(String(a.value))) throw new ConvexError(`difficulty must be easy, medium or hard, not "${a.value}"`);
      await ctx.db.patch(doc._id, { data, diff: String(a.value) });
      return doc._id;
    }
    await ctx.db.patch(doc._id, { data });
    return doc._id;
  },
});

// Server-only: recount the topics of one course and store the number on its courses row (shown beside the course name).
export const setTopicCount = internalMutation({
  args: { courseKey: v.string() },
  handler: async (ctx, a) => {
    const courses = await ctx.db.query("courses").withIndex("by_key", (q) => q.eq("key", a.courseKey)).collect();
    if (courses.length !== 1) throw new ConvexError(`course ${a.courseKey}: found ${courses.length}`);
    const topics = await ctx.db.query("topics").withIndex("by_course", (q) => q.eq("courseKey", a.courseKey)).collect();
    await ctx.db.patch(courses[0]._id, { topicCount: topics.length });
    return topics.length;
  },
});

// Server-only: rename one lesson topic (title and data.title), and nothing else. Run from the Convex CLI
// (`npx convex run --prod contentSync:setTitle ...`). oldTitle must match, so a second run cannot rename it twice.
export const setTitle = internalMutation({
  args: {
    courseKey: v.string(),
    topicId: v.string(),
    oldTitle: v.string(),
    title: v.string(),
    order: v.optional(v.number()), // the lesson's place in its course list; left alone when not given
  },
  handler: async (ctx, a) => {
    const rows = await ctx.db.query("topics").withIndex("by_course", (q) => q.eq("courseKey", a.courseKey)).collect();
    const hit = rows.filter((r) => r.topicId === a.topicId);
    if (hit.length !== 1) throw new ConvexError(`topic ${a.topicId}: found ${hit.length}`);
    const doc = hit[0];
    if (doc.title !== a.oldTitle) throw new ConvexError(`topic ${a.topicId}: title is "${doc.title}", not "${a.oldTitle}"`);
    const title = a.title.trim();
    if (!title) throw new ConvexError(`topic ${a.topicId}: the new title is blank`);
    const data = { ...structuredClone(doc.data ?? {}), title };
    if (a.order === undefined) {
      await ctx.db.patch(doc._id, { title, data });
    } else {
      if (!Number.isInteger(a.order) || a.order < 0) throw new ConvexError(`topic ${a.topicId}: order must be a whole number of 0 or more, not ${a.order}`);
      await ctx.db.patch(doc._id, { title, data, order: a.order });
    }
    return doc._id;
  },
});

// Server-only: change the shown names of one course. Its key stays, so lessons and homework still find it.
export const setCourse = internalMutation({
  args: { key: v.string(), level: v.string(), subject: v.string(), group: v.string(), syllabus: v.string() },
  handler: async (ctx, { key, ...names }) => {
    const courses = await ctx.db.query("courses").withIndex("by_key", (q) => q.eq("key", key)).collect();
    if (courses.length !== 1) throw new ConvexError(`course ${key}: found ${courses.length}`);
    await ctx.db.patch(courses[0]._id, names);
  },
});
