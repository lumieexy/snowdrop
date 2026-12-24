// Lesson access and question banks. The owner grants tutors access to courses; tutors manage their own questions.
import { query, mutation, QueryCtx, MutationCtx } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import { Doc, Id } from "./_generated/dataModel";
import { requireRole, currentUser, ACCOUNT_NAME, nameTaken } from "./lib";
import { questionProblem } from "./limits";
import { buildShare, canOpenLesson, cleanSlides, DAY_MS, LINK_MS, LINKS_PER_DAY, linkState, newToken, toolNamesFor } from "./shareRules";
import { topicSlides, type Slide } from "../tutor-app/slideDeck";
import { cleanDrawings, drawingsProblem } from "./shareRules";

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

// Tutor: the courses the owner has granted to this tutor. Course details only: topics are read one course at a time by courseTitles.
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
      out.push({ key: course.key, level: course.level, subject: course.subject, group: course.group, topicCount: course.topicCount });
    }
    return out;
  },
});
// A course's topics in order: id, title and the part and sub headings. One course per call, so a query stays small.
const topicRows = (rows: { topicId: string; title: string; data: any }[], courseKey: string) =>
  rows.map((t) => ({ id: t.topicId, title: t.title, part: typeof t.data?.part === "string" ? t.data.part.trim() : "", sub: typeof t.data?.sub === "string" ? t.data.sub.trim() : "", courseKey }));
export const courseTitles = query({
  args: { courseKey: v.string() },
  handler: async (ctx, args) => {
    const me = await requireRole(ctx, ["tutor", "owner"]);
    if (me.role !== "owner") {
      const grant = await ctx.db.query("courseAccess").withIndex("by_tutor", (q) => q.eq("tutorId", me._id)).collect();
      if (!grant.some((g) => g.courseKey === args.courseKey)) throw new ConvexError("That course was not shared with you");
    }
    const topics = await ctx.db.query("topics").withIndex("by_course", (q) => q.eq("courseKey", args.courseKey)).collect();
    topics.sort((x, y) => x.order - y.order);
    return topicRows(topics, args.courseKey);
  },
});
// Tutor: one shared topic's goals and key words, read when the tutor starts a plan from it.
export const topicInfo = query({
  args: { courseKey: v.string(), topicId: v.string() },
  handler: async (ctx, args) => {
    const me = await requireRole(ctx, ["tutor", "owner"]);
    if (me.role !== "owner") {
      const grant = await ctx.db.query("courseAccess").withIndex("by_tutor", (q) => q.eq("tutorId", me._id)).collect();
      if (!grant.some((g) => g.courseKey === args.courseKey)) throw new ConvexError("That course was not shared with you");
    }
    const t = await ctx.db.query("topics").withIndex("by_course", (q) => q.eq("courseKey", args.courseKey)).collect();
    const row = t.find((x) => x.topicId === args.topicId);
    return row ? { title: row.title, data: row.data } : null;
  },
});
// Tutor: add a question to their own bank.
export const addQuestion = mutation({
  args: { diff: v.string(), data: v.any() },
  handler: async (ctx, args) => {
    const me = await requireRole(ctx, ["tutor", "owner"]);
    const problem = questionProblem(args.diff, args.data);
    if (problem) throw new ConvexError(problem);
    return await ctx.db.insert("questions", { source: "tutor", tutorId: me._id, diff: args.diff, data: args.data });
  },
});

// Tutor: delete one of their own questions at any time.
export const deleteQuestion = mutation({
  args: { id: v.id("questions") },
  handler: async (ctx, args) => {
    const me = await requireRole(ctx, ["tutor", "owner"]);
    const q = await ctx.db.get(args.id);
    if (!q || q.source !== "tutor" || q.tutorId !== me._id) throw new ConvexError("Not allowed");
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
    if (!me) throw new ConvexError("Not signed in");
    const name = args.name.trim();
    if (!ACCOUNT_NAME.test(name)) throw new ConvexError("Usernames use 3 to 20 letters, numbers or _.");
    if (await nameTaken(ctx, name, me._id)) throw new ConvexError("That name is taken");
    await ctx.db.patch(me._id, { displayName: name });
  },
});

// Owner: one course's topics (learn cards, examples, tutor notes), for the pre-made lesson plans tab.
export const courseTopics = query({
  args: { courseKey: v.string() },
  handler: async (ctx, args) => {
    await requireRole(ctx, ["owner"]);
    const topics = await ctx.db.query("topics").withIndex("by_course", (q) => q.eq("courseKey", args.courseKey)).collect();
    topics.sort((a, b) => a.order - b.order);
    return topics.map((t) => ({ id: t.topicId, title: t.title, data: t.data, part: typeof (t.data as any)?.part === "string" ? (t.data as any).part.trim() : "", sub: typeof (t.data as any)?.sub === "string" ? (t.data as any).sub.trim() : "", courseKey: args.courseKey }));
  },
});

// A lesson a tutor can save drawings on, or share: their own plan or one the owner shared with them, or a topic
// in a course shared with them. Returns the key the drawings are kept under.
async function lessonKeyFor(ctx: QueryCtx | MutationCtx, me: Doc<"users">, src: { kind: "plan"; planId: Id<"lessonPlans"> } | { kind: "topic"; courseKey: string; topicId: string }): Promise<string> {
  if (src.kind === "plan") {
    const plan = await ctx.db.get(src.planId);
    if (!plan) throw new ConvexError("That lesson plan is not there any more");
    const grants = await ctx.db.query("planAccess").withIndex("by_tutor", (q) => q.eq("tutorId", me._id)).collect();
    if (!canOpenLesson({ id: me._id, role: me.role }, { kind: "plan", tutorId: plan.tutorId, granted: grants.some((g) => g.planId === src.planId) })) throw new ConvexError("That lesson was not shared with you");
    return "plan:" + src.planId;
  }
  if (src.courseKey.length > 200 || src.topicId.length > 200) throw new ConvexError("That lesson is not there any more");
  const grants = await ctx.db.query("courseAccess").withIndex("by_tutor", (q) => q.eq("tutorId", me._id)).collect();
  if (!canOpenLesson({ id: me._id, role: me.role }, { kind: "topic", granted: grants.some((g) => g.courseKey === src.courseKey) })) throw new ConvexError("That course was not shared with you");
  return "topic:" + src.courseKey + ":" + src.topicId;
}
const lessonSource = v.union(
  v.object({ kind: v.literal("plan"), planId: v.id("lessonPlans") }),
  v.object({ kind: v.literal("topic"), courseKey: v.string(), topicId: v.string() }),
);
// The tutor's drawings for one lesson. Kept only when the tutor presses Save.
export const getDrawings = query({
  args: { source: lessonSource },
  handler: async (ctx, args) => {
    const me = await requireRole(ctx, ["tutor", "owner"]);
    const lessonKey = await lessonKeyFor(ctx, me, args.source);
    const row = await ctx.db.query("slideDrawings").withIndex("by_tutor_key", (q) => q.eq("tutorId", me._id).eq("lessonKey", lessonKey)).unique();
    return row ? row.slides : [];
  },
});
export const saveDrawings = mutation({
  args: { source: lessonSource, slides: v.any() },
  handler: async (ctx, args) => {
    const me = await requireRole(ctx, ["tutor", "owner"]);
    const problem = drawingsProblem(args.slides);
    if (problem) throw new ConvexError(problem);
    const lessonKey = await lessonKeyFor(ctx, me, args.source);
    const slides = cleanDrawings(args.slides);
    const row = await ctx.db.query("slideDrawings").withIndex("by_tutor_key", (q) => q.eq("tutorId", me._id).eq("lessonKey", lessonKey)).unique();
    if (row) await ctx.db.patch(row._id, { slides, updatedAt: Date.now() });
    else await ctx.db.insert("slideDrawings", { tutorId: me._id, lessonKey, slides, updatedAt: Date.now() });
    return { at: Date.now() };
  },
});
// A read-only copy of a topic. The browser sends only the topic, which slides to include, the drawings and the tool
// names. The server reads the topic and its course itself and builds the copy, so no text or picture from the page is shown.
export const createLink = mutation({
  args: {
    source: v.object({ kind: v.literal("topic"), courseKey: v.string(), topicId: v.string() }),
    include: v.optional(v.array(v.number())),
    drawings: v.any(),
    toolNames: v.optional(v.any()),
  },
  handler: async (ctx, args) => {
    const me = await requireRole(ctx, ["tutor", "owner"]);
    await lessonKeyFor(ctx, me, args.source);
    const now = Date.now();
    const recent = await ctx.db.query("sharedLinks").withIndex("by_tutor", (q) => q.eq("tutorId", me._id)).order("desc").take(LINKS_PER_DAY);
    if (recent.filter((r) => r.createdAt > now - DAY_MS).length >= LINKS_PER_DAY) throw new ConvexError("You have made " + LINKS_PER_DAY + " links today. Try again tomorrow.");
    const topic = (await ctx.db.query("topics").withIndex("by_course", (q) => q.eq("courseKey", args.source.courseKey)).collect()).find((t) => t.topicId === args.source.topicId);
    if (!topic) throw new ConvexError("That lesson is not there any more");
    const course = await ctx.db.query("courses").withIndex("by_key", (q) => q.eq("key", args.source.courseKey)).unique();
    const label = course ? course.subject + " · " + course.level : "";
    const data = topic.data && typeof topic.data === "object" ? (topic.data as Record<string, unknown>) : {};
    const toolIds = Array.isArray(data.tools) ? data.tools.map(String) : [];
    const names = toolNamesFor(args.toolNames, toolIds);
    let built: Slide[];
    try {
      built = topicSlides({ id: topic.topicId, title: topic.title, data: topic.data }, label, (id) => names[id] ?? id);
    } catch {
      throw new ConvexError("The slides could not be made. Try again.");
    }
    const shared = buildShare(built, args.include, args.drawings);
    if ("problem" in shared) throw new ConvexError(shared.problem);
    const title = String(topic.title ?? "").trim().slice(0, 200) || "Lesson";
    const token = newToken();
    await ctx.db.insert("sharedLinks", { tutorId: me._id, token, title, slides: shared.slides, drawings: shared.drawings, createdAt: now, expiresAt: now + LINK_MS });
    return { token, expiresAt: now + LINK_MS };
  },
});
// The tutor's own links, newest first. The token is shown only to the tutor who made it.
export const listMyLinks = query({
  args: {},
  handler: async (ctx) => {
    const me = await requireRole(ctx, ["tutor", "owner"]);
    const rows = await ctx.db.query("sharedLinks").withIndex("by_tutor", (q) => q.eq("tutorId", me._id)).order("desc").take(50);
    const now = Date.now();
    return rows.map((r) => ({ token: r.token, title: r.title, createdAt: r.createdAt, expiresAt: r.expiresAt, ended: linkState(r, now) === "ended" }));
  },
});
export const endLink = mutation({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    const me = await requireRole(ctx, ["tutor", "owner"]);
    const row = await ctx.db.query("sharedLinks").withIndex("by_token", (q) => q.eq("token", args.token)).unique();
    if (!row || row.tutorId !== me._id) throw new ConvexError("Not your link");
    if (row.endedAt === undefined) await ctx.db.patch(row._id, { endedAt: Date.now() });
    return true;
  },
});
// Anyone with the link (no sign-in). Only the stored copy is returned, cleaned again on the way out.
export const viewLink = query({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    if (args.token.length > 100) return null;
    const row = await ctx.db.query("sharedLinks").withIndex("by_token", (q) => q.eq("token", args.token)).unique();
    if (!row) return null;
    if (linkState(row, Date.now()) === "ended") return { ended: true as const };
    const cleaned = cleanSlides(row.slides);
    return { ended: false as const, title: row.title, expiresAt: row.expiresAt, slides: cleaned.slides ?? [], drawings: row.drawings };
  },
});
