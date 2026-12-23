// Homework, worksheets and tests: a tutor builds a set from their question bank, assigns it to students,
// and reviews what they send back. Students use their own session token, not a tutor login.
import { query, mutation } from "./_generated/server";
import type { QueryCtx, MutationCtx } from "./_generated/server";
import type { Doc, Id } from "./_generated/dataModel";
import { v, ConvexError } from "convex/values";
import { requireRole } from "./lib";
import { grantedKeys, lessonToSetQuestion } from "./topicSets";
import { answerMatches, ownChoices } from "./choices";
import { answersProblem } from "./limits";

async function studentFromToken(ctx: QueryCtx | MutationCtx, token: string): Promise<Doc<"students"> | null> {
  const sess = await ctx.db.query("studentSessions").withIndex("by_token", (q) => q.eq("token", token)).unique();
  if (!sess || sess.expiresAt < Date.now()) return null;
  return await ctx.db.get(sess.studentId);
}

// Sets built from lessons also carry the question's course, topic and difficulty (older sets do not).
type SetQuestion = { q: string; answer: string; marks: number; working: string; courseKey?: string; topicId?: string; diff?: string; svg?: string };

// Tutor: a set built from their own question bank. Questions are copied in, so later bank edits do not change it.
export const createSet = mutation({
  args: { title: v.string(), kind: v.union(v.literal("quiz"), v.literal("worksheet"), v.literal("test"), v.literal("homework")), questionIds: v.array(v.id("questions")) },
  handler: async (ctx, args) => {
    const me = await requireRole(ctx, ["tutor", "owner"]);
    const qs: SetQuestion[] = [];
    for (const id of args.questionIds) {
      const row = await ctx.db.get(id);
      if (!row || row.source !== "tutor" || row.tutorId !== me._id) throw new ConvexError("Not your question");
      const d = row.data as Partial<SetQuestion>;
      qs.push({ q: String(d.q ?? ""), answer: String(d.answer ?? ""), marks: Math.max(1, Number(d.marks) || 1), working: String(d.working ?? "") });
    }
    if (!qs.length) throw new ConvexError("Pick at least one question");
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
    if (!set || set.tutorId !== me._id) throw new ConvexError("Not your set");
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
    if (!set || set.tutorId !== me._id) throw new ConvexError("Not your set");
    const existing = await ctx.db.query("assignments").withIndex("by_quiz", (q) => q.eq("quizId", args.quizId)).collect();
    let added = 0;
    for (const studentId of args.studentIds) {
      const s = await ctx.db.get(studentId);
      if (!s || s.tutorId !== me._id) throw new ConvexError("Not your student");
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
    if (!set || set.tutorId !== me._id) throw new ConvexError("Not your set");
    const assigned = await ctx.db.query("assignments").withIndex("by_quiz", (q) => q.eq("quizId", args.quizId)).collect();
    const out = [];
    for (const a of assigned) {
      const s = await ctx.db.get(a.studentId);
      const sub = await ctx.db.query("submissions").withIndex("by_assignment", (q) => q.eq("assignmentId", a._id)).unique();
      out.push({
        assignmentId: a._id,
        name: s?.displayName ?? "Student",
        username: s?.username ?? "",
        submission: sub ? { answers: sub.answers as string[], score: sub.score ?? 0, total: sub.total ?? 0, reviewed: sub.reviewed, feedback: sub.feedback ?? "", marks: sub.marks ?? null } : null,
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
    if (!a || a.tutorId !== me._id) throw new ConvexError("Not your assignment");
    const sub = await ctx.db.query("submissions").withIndex("by_assignment", (q) => q.eq("assignmentId", a._id)).unique();
    if (!sub) throw new ConvexError("Not submitted yet");
    const set = await ctx.db.get(a.quizId);
    const qs = (set?.questions ?? []) as SetQuestion[];
    const marks = qs.map((q, i) => Math.min(q.marks, Math.max(0, Math.round(Number(args.scores[i]) || 0))));
    const score = marks.reduce((n, m) => n + m, 0);
    const total = qs.reduce((n, q) => n + q.marks, 0);
    await ctx.db.patch(sub._id, { score, total, marks, reviewed: true, feedback: args.feedback.slice(0, 1000) });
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
        questions: qs.map((q, i) => {
          // Tap choices only when the stored answer is one of them, so a tap is always markable.
          const mc = ownChoices(q.q, q.answer);
          return {
            q: mc ? mc.q : q.q,
            choices: mc ? mc.answers : null,
            marks: q.marks,
            ...(typeof q.svg === "string" && q.svg.startsWith("<svg") ? { svg: q.svg } : {}),
            yourAnswer: sub ? String((sub.answers as string[])[i] ?? "") : null,
            correct: shown ? q.answer : null,
          };
        }),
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
    if (!me) throw new ConvexError("Sign in again");
    const a = await ctx.db.get(args.assignmentId);
    if (!a || a.studentId !== me._id) throw new ConvexError("Not your set");
    const existing = await ctx.db.query("submissions").withIndex("by_assignment", (q) => q.eq("assignmentId", a._id)).unique();
    if (existing) throw new ConvexError("You have already handed this in");
    const set = await ctx.db.get(a.quizId);
    const qs = (set?.questions ?? []) as SetQuestion[];
    const marks = qs.map((q, i) => (answerMatches(args.answers[i], q.q, q.answer) ? q.marks : 0));
    const score = marks.reduce((n, m) => n + m, 0);
    const total = qs.reduce((n, q) => n + q.marks, 0);
    const problem = answersProblem(args.answers, qs.length);
    if (problem) throw new ConvexError(problem);
    await ctx.db.insert("submissions", { assignmentId: a._id, answers: args.answers, score, total, marks, reviewed: false, submittedAt: Date.now() });
  },
});

// The student, if the caller may see them: their own tutor, or the owner.
async function studentFor(ctx: QueryCtx | MutationCtx, me: Doc<"users">, studentId: Id<"students">) {
  const s = await ctx.db.get(studentId);
  if (!s || (me.role !== "owner" && s.tutorId !== me._id)) throw new ConvexError("Not your student");
  return s;
}

// Every question a student has handed in, newest first, with whether they got it wrong.
// Old submissions have no per-question marks: a full reviewed score counts all as right, otherwise the answer is checked.
async function handedIn(ctx: QueryCtx | MutationCtx, studentId: Id<"students">) {
  const out: { q: SetQuestion; wrong: boolean; at: number }[] = [];
  const texts = new Set<string>(); // every question text the student was given, handed in or not
  for (const a of await ctx.db.query("assignments").withIndex("by_student", (q) => q.eq("studentId", studentId)).collect()) {
    const set = await ctx.db.get(a.quizId);
    if (!set) continue;
    const qs = set.questions as SetQuestion[];
    for (const q of qs) texts.add(q.q.trim().toLowerCase());
    const sub = await ctx.db.query("submissions").withIndex("by_assignment", (q) => q.eq("assignmentId", a._id)).unique();
    if (!sub) continue;
    const allRight = !sub.marks && sub.reviewed && (sub.score ?? 0) >= (sub.total ?? 0);
    qs.forEach((q, i) => {
      const wrong = sub.marks ? (sub.marks[i] ?? 0) < q.marks : !allRight && !answerMatches((sub.answers as string[])[i], q.q, q.answer);
      out.push({ q, wrong, at: sub.submittedAt });
    });
  }
  out.sort((x, y) => y.at - x.at);
  return { out, texts };
}

const topicKey = (q: SetQuestion) => (q.courseKey && q.topicId ? q.courseKey + "|" + q.topicId : "");

// Tutor or owner: which topics a student gets wrong, worst first.
export const weakTopics = query({
  args: { studentId: v.id("students") },
  handler: async (ctx, args) => {
    const me = await requireRole(ctx, ["tutor", "owner"]);
    await studentFor(ctx, me, args.studentId);
    const { out } = await handedIn(ctx, args.studentId);
    const byTopic = new Map<string, { courseKey?: string; topicId?: string; wrong: number; tried: number }>();
    for (const { q, wrong } of out) {
      const key = topicKey(q);
      const row = byTopic.get(key) ?? { courseKey: q.courseKey, topicId: q.topicId, wrong: 0, tried: 0 };
      row.tried++;
      if (wrong) row.wrong++;
      byTopic.set(key, row);
    }
    const titles = new Map<string, Map<string, string>>(); // courseKey -> topicId -> title
    const topics = [];
    for (const [key, r] of byTopic) {
      let title = "Other";
      if (key) {
        if (!titles.has(r.courseKey!)) {
          const rows = await ctx.db.query("topics").withIndex("by_course", (q) => q.eq("courseKey", r.courseKey!)).collect();
          titles.set(r.courseKey!, new Map(rows.map((t) => [t.topicId, t.title])));
        }
        title = titles.get(r.courseKey!)!.get(r.topicId!) ?? r.topicId!;
      }
      topics.push({ title, wrong: r.wrong, tried: r.tried });
    }
    topics.sort((a, b) => b.wrong - a.wrong || b.wrong / b.tried - a.wrong / a.tried);
    return { topics, wrongCount: out.filter((x) => x.wrong).length };
  },
});

// YYYY-MM-DD in Singapore time (UTC+8, no daylight saving).
const sgDay = (t: number) => new Date(t + 8 * 3600_000).toISOString().slice(0, 10);

// Tutor or owner: a new homework of the student's wrong questions plus a few fresh ones on the same topics.
// It belongs to the student's own tutor, so they can mark it in their sets.
export const practiseMistakes = mutation({
  args: { studentId: v.id("students"), fresh: v.number() },
  handler: async (ctx, args) => {
    const me = await requireRole(ctx, ["tutor", "owner"]);
    const s = await studentFor(ctx, me, args.studentId);
    if (!Number.isInteger(args.fresh) || args.fresh < 0 || args.fresh > 3) throw new ConvexError("Fresh questions must be 0 to 3");
    const { out, texts } = await handedIn(ctx, args.studentId);
    const picked: SetQuestion[] = [];
    const seen = new Set<string>(); // the newest attempt at each question decides, so a question since answered right is left out
    for (const { q, wrong } of out) {
      const t = q.q.trim().toLowerCase();
      if (seen.has(t)) continue;
      seen.add(t);
      if (!wrong) continue;
      picked.push(q);
      if (picked.length === 20) break;
    }
    if (!picked.length) throw new ConvexError("Nothing to practise yet: this student has no wrong answers in handed-in homework.");

    if (args.fresh > 0) {
      const keys = await grantedKeys(ctx, me);
      const diffs = new Map<string, Set<string>>(); // weak topic -> difficulties they got wrong
      for (const q of picked) {
        const key = topicKey(q);
        if (!key || !keys.has(q.courseKey!)) continue;
        if (!diffs.has(key)) diffs.set(key, new Set());
        if (q.diff) diffs.get(key)!.add(q.diff);
      }
      const pools = new Map<string, Doc<"questions">[]>();
      const extra: SetQuestion[] = [];
      for (const [key, wantDiffs] of diffs) {
        const [courseKey, topicId] = key.split("|");
        if (!pools.has(courseKey)) pools.set(courseKey, await ctx.db.query("questions").withIndex("by_course", (q) => q.eq("courseKey", courseKey)).collect());
        const usable = pools.get(courseKey)!.filter((q) => q.source === "lesson" && q.topicId === topicId && typeof (q.data as any)?.answer === "string" && !texts.has(String((q.data as any).q ?? "").trim().toLowerCase()));
        for (let i = usable.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [usable[i], usable[j]] = [usable[j], usable[i]]; }
        usable.sort((a, b) => Number(wantDiffs.has(b.diff)) - Number(wantDiffs.has(a.diff))); // same difficulty first
        for (const q of usable.slice(0, args.fresh)) {
          texts.add(String((q.data as any).q ?? "").trim().toLowerCase());
          extra.push(lessonToSetQuestion(q));
        }
      }
      picked.push(...extra);
    }

    const quizId = await ctx.db.insert("quizzes", { tutorId: s.tutorId, title: `Practise your mistakes (${sgDay(Date.now())})`, kind: "homework", settings: { source: "mistakes", studentId: s._id }, questions: picked });
    const assignmentId = await ctx.db.insert("assignments", { quizId, tutorId: s.tutorId, studentId: s._id, reveal: "instant" });
    return { count: picked.length, assignmentId };
  },
});
