// Homework, worksheets and tests: a tutor builds a set from their question bank, assigns it to students,
// and reviews what they send back. Students use their own session token, not a tutor login.
import { query, mutation } from "./_generated/server";
import type { QueryCtx, MutationCtx } from "./_generated/server";
import type { Doc, Id } from "./_generated/dataModel";
import { v } from "convex/values";
import { requireRole } from "./lib";

async function studentFromToken(ctx: QueryCtx | MutationCtx, token: string): Promise<Doc<"students"> | null> {
  const sess = await ctx.db.query("studentSessions").withIndex("by_token", (q) => q.eq("token", token)).unique();
  if (!sess || sess.expiresAt < Date.now()) return null;
  return await ctx.db.get(sess.studentId);
}

// Answers match when they are the same text, ignoring case and spaces at the ends.
const same = (a: unknown, b: unknown) => String(a ?? "").trim().toLowerCase() === String(b ?? "").trim().toLowerCase();

type SetQuestion = { q: string; answer: string; marks: number; working: string };

// Tutor: a set built from their own question bank. Questions are copied in, so later bank edits do not change it.
export const createSet = mutation({
  args: { title: v.string(), kind: v.union(v.literal("quiz"), v.literal("worksheet"), v.literal("test"), v.literal("homework")), questionIds: v.array(v.id("questions")) },
  handler: async (ctx, args) => {
    const me = await requireRole(ctx, ["tutor", "owner"]);
    const qs: SetQuestion[] = [];
    for (const id of args.questionIds) {
      const row = await ctx.db.get(id);
      if (!row || row.source !== "tutor" || row.tutorId !== me._id) throw new Error("Not your question");
      const d = row.data as Partial<SetQuestion>;
      qs.push({ q: String(d.q ?? ""), answer: String(d.answer ?? ""), marks: Math.max(1, Number(d.marks) || 1), working: String(d.working ?? "") });
    }
    if (!qs.length) throw new Error("Pick at least one question");
    return await ctx.db.insert("quizzes", { tutorId: me._id, title: args.title.trim().slice(0, 100) || "Untitled set", kind: args.kind, settings: {}, questions: qs });
  },
});

export const listSets = query({
  args: {},
  handler: async (ctx) => {
    const me = await requireRole(ctx, ["tutor", "owner"]);
    const sets = await ctx.db.query("quizzes").withIndex("by_tutor", (q) => q.eq("tutorId", me._id)).collect();
    return sets.map((s) => ({ id: s._id, title: s.title, kind: s.kind, questions: (s.questions as SetQuestion[]).map((x) => ({ q: x.q, marks: x.marks })) }));
  },
});

export const deleteSet = mutation({
  args: { quizId: v.id("quizzes") },
  handler: async (ctx, args) => {
    const me = await requireRole(ctx, ["tutor", "owner"]);
    const set = await ctx.db.get(args.quizId);
    if (!set || set.tutorId !== me._id) throw new Error("Not your set");
    const assigned = await ctx.db.query("assignments").withIndex("by_quiz", (q) => q.eq("quizId", args.quizId)).collect();
    for (const a of assigned) {
      for (const sub of await ctx.db.query("submissions").withIndex("by_assignment", (q) => q.eq("assignmentId", a._id)).collect()) await ctx.db.delete(sub._id);
      await ctx.db.delete(a._id);
    }
    await ctx.db.delete(set._id);
  },
});

// Tutor: send a set to some of their students.
export const assign = mutation({
  args: { quizId: v.id("quizzes"), studentIds: v.array(v.id("students")), dueAt: v.optional(v.number()), reveal: v.union(v.literal("instant"), v.literal("after_review")) },
  handler: async (ctx, args) => {
    const me = await requireRole(ctx, ["tutor", "owner"]);
    const set = await ctx.db.get(args.quizId);
    if (!set || set.tutorId !== me._id) throw new Error("Not your set");
    const existing = await ctx.db.query("assignments").withIndex("by_quiz", (q) => q.eq("quizId", args.quizId)).collect();
    let added = 0;
    for (const studentId of args.studentIds) {
      const s = await ctx.db.get(studentId);
      if (!s || s.tutorId !== me._id) throw new Error("Not your student");
      if (existing.some((a) => a.studentId === studentId)) continue;
      await ctx.db.insert("assignments", { quizId: set._id, tutorId: me._id, studentId, dueAt: args.dueAt, reveal: args.reveal });
      added++;
    }
    return added;
  },
});

// Tutor: each student's answers and marks for one set.
export const results = query({
  args: { quizId: v.id("quizzes") },
  handler: async (ctx, args) => {
    const me = await requireRole(ctx, ["tutor", "owner"]);
    const set = await ctx.db.get(args.quizId);
    if (!set || set.tutorId !== me._id) throw new Error("Not your set");
    const assigned = await ctx.db.query("assignments").withIndex("by_quiz", (q) => q.eq("quizId", args.quizId)).collect();
    const out = [];
    for (const a of assigned) {
      const s = await ctx.db.get(a.studentId);
      const sub = await ctx.db.query("submissions").withIndex("by_assignment", (q) => q.eq("assignmentId", a._id)).unique();
      out.push({
        assignmentId: a._id,
        name: s?.displayName ?? "Student",
        username: s?.username ?? "",
        submission: sub ? { answers: sub.answers as string[], score: sub.score ?? 0, total: sub.total ?? 0, reviewed: sub.reviewed, feedback: sub.feedback ?? "" } : null,
      });
    }
    return { title: set.title, questions: (set.questions as SetQuestion[]), rows: out };
  },
});

// Tutor: mark a submission question by question, with feedback. Marks are capped at each question's worth.
export const review = mutation({
  args: { assignmentId: v.id("assignments"), scores: v.array(v.number()), feedback: v.string() },
  handler: async (ctx, args) => {
    const me = await requireRole(ctx, ["tutor", "owner"]);
    const a = await ctx.db.get(args.assignmentId);
    if (!a || a.tutorId !== me._id) throw new Error("Not your assignment");
    const sub = await ctx.db.query("submissions").withIndex("by_assignment", (q) => q.eq("assignmentId", a._id)).unique();
    if (!sub) throw new Error("Not submitted yet");
    const set = await ctx.db.get(a.quizId);
    const qs = (set?.questions ?? []) as SetQuestion[];
    let score = 0, total = 0;
    qs.forEach((q, i) => {
      total += q.marks;
      score += Math.min(q.marks, Math.max(0, Math.round(Number(args.scores[i]) || 0)));
    });
    await ctx.db.patch(sub._id, { score, total, reviewed: true, feedback: args.feedback.slice(0, 1000) });
  },
});

// Student: their sets. Answers and marks are only shown when the tutor's reveal setting allows it.
export const myAssignments = query({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    const me = await studentFromToken(ctx, args.token);
    if (!me) return [];
    const mine = await ctx.db.query("assignments").withIndex("by_student", (q) => q.eq("studentId", me._id)).collect();
    const out = [];
    for (const a of mine) {
      const set = await ctx.db.get(a.quizId);
      if (!set) continue;
      const qs = set.questions as SetQuestion[];
      const sub = await ctx.db.query("submissions").withIndex("by_assignment", (q) => q.eq("assignmentId", a._id)).unique();
      const shown = !!sub && (a.reveal === "instant" || sub.reviewed);
      out.push({
        assignmentId: a._id,
        title: set.title,
        kind: set.kind,
        dueAt: a.dueAt ?? null,
        reveal: a.reveal,
        status: !sub ? "todo" : sub.reviewed ? "marked" : "submitted",
        questions: qs.map((q, i) => ({
          q: q.q,
          marks: q.marks,
          yourAnswer: sub ? String((sub.answers as string[])[i] ?? "") : null,
          correct: shown ? q.answer : null,
        })),
        score: shown ? sub!.score ?? null : null,
        total: shown ? sub!.total ?? null : null,
        feedback: shown ? sub!.feedback ?? "" : null,
      });
    }
    return out;
  },
});

// Student: hand in answers. Each answer is marked automatically; the tutor can change the marks on review.
export const submit = mutation({
  args: { token: v.string(), assignmentId: v.id("assignments"), answers: v.array(v.string()) },
  handler: async (ctx, args) => {
    const me = await studentFromToken(ctx, args.token);
    if (!me) throw new Error("Sign in again");
    const a = await ctx.db.get(args.assignmentId);
    if (!a || a.studentId !== me._id) throw new Error("Not your set");
    const existing = await ctx.db.query("submissions").withIndex("by_assignment", (q) => q.eq("assignmentId", a._id)).unique();
    if (existing) throw new Error("You have already handed this in");
    const set = await ctx.db.get(a.quizId);
    const qs = (set?.questions ?? []) as SetQuestion[];
    let score = 0, total = 0;
    qs.forEach((q, i) => {
      total += q.marks;
      if (same(args.answers[i], q.answer)) score += q.marks;
    });
    await ctx.db.insert("submissions", { assignmentId: a._id, answers: args.answers.slice(0, qs.length).map((s) => s.slice(0, 500)), score, total, reviewed: false, submittedAt: Date.now() });
  },
});
