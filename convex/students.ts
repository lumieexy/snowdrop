// Student accounts: created and managed by a tutor. Students sign in with a username and password their tutor set.
import { query, mutation, internalMutation, internalQuery } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import { requireRole } from "./lib";

const USERNAME = /^[a-z0-9_]{3,20}$/;
const SESSION_DAYS = 30;
const MAX_TRIES = 10;
const TRY_WINDOW_MS = 15 * 60_000;

// Tutor: their students (no password hashes).
export const listMyStudents = query({
  args: {},
  handler: async (ctx) => {
    const me = await requireRole(ctx, ["tutor", "owner"]);
    const rows = await ctx.db.query("students").withIndex("by_tutor", (q) => q.eq("tutorId", me._id)).collect();
    return rows.map((s) => ({ id: s._id, username: s.username, displayName: s.displayName }));
  },
});

// Called from studentAuth.ts before any password is hashed: a caller who may not add students gets no hash work done.
export const checkTutor = internalQuery({
  args: {},
  handler: async (ctx) => {
    await requireRole(ctx, ["tutor", "owner"]);
    return true;
  },
});
// Called from studentAuth.ts after the password is hashed. Checks the caller is a tutor.
export const insertStudent = internalMutation({
  args: { username: v.string(), displayName: v.string(), passwordHash: v.string() },
  handler: async (ctx, args) => {
    const tutor = await requireRole(ctx, ["tutor", "owner"]);
    if (!USERNAME.test(args.username)) throw new ConvexError("Usernames use 3–20 lowercase letters, numbers or _");
    const taken = await ctx.db.query("students").withIndex("by_username", (q) => q.eq("username", args.username)).unique();
    if (taken) throw new ConvexError("That username is taken");
    return await ctx.db.insert("students", { tutorId: tutor._id, username: args.username, displayName: args.displayName.trim().slice(0, 60) || args.username, passwordHash: args.passwordHash });
  },
});

// Tutor's own student only.
export const setStudentPasswordHash = internalMutation({
  args: { studentId: v.id("students"), passwordHash: v.string() },
  handler: async (ctx, args) => {
    const me = await requireRole(ctx, ["tutor", "owner"]);
    const s = await ctx.db.get(args.studentId);
    if (!s || s.tutorId !== me._id) throw new ConvexError("Not your student");
    await ctx.db.patch(s._id, { passwordHash: args.passwordHash, tries: undefined, triesSince: undefined });
    for (const row of await ctx.db.query("studentSessions").withIndex("by_student", (q) => q.eq("studentId", s._id)).collect()) await ctx.db.delete(row._id);
  },
});

// Counts a sign-in try before the password is checked, so guesses sent at the same time all count.
// Returns null for an unknown student, or one with too many tries in the last 15 minutes.
export const startSignIn = internalMutation({
  args: { username: v.string() },
  handler: async (ctx, args) => {
    const s = await ctx.db.query("students").withIndex("by_username", (q) => q.eq("username", args.username)).unique();
    if (!s) return null;
    const open = s.triesSince !== undefined && s.triesSince > Date.now() - TRY_WINDOW_MS;
    const tries = open ? s.tries ?? 0 : 0;
    if (tries >= MAX_TRIES) return null;
    await ctx.db.patch(s._id, { tries: tries + 1, triesSince: open ? s.triesSince : Date.now() });
    return { _id: s._id, passwordHash: s.passwordHash };
  },
});

export const createSession = internalMutation({
  args: { studentId: v.id("students"), token: v.string() },
  handler: async (ctx, args) => {
    await ctx.db.insert("studentSessions", { studentId: args.studentId, token: args.token, expiresAt: Date.now() + SESSION_DAYS * 86400000 });
    await ctx.db.patch(args.studentId, { tries: undefined, triesSince: undefined });
  },
});

// Tutor: remove one of their students with everything kept about them: sessions, homework and answers.
export const deleteStudent = mutation({
  args: { id: v.id("students") },
  handler: async (ctx, args) => {
    const me = await requireRole(ctx, ["tutor", "owner"]);
    const s = await ctx.db.get(args.id);
    if (!s || s.tutorId !== me._id) throw new ConvexError("Not your student");
    for (const row of await ctx.db.query("studentSessions").withIndex("by_student", (q) => q.eq("studentId", s._id)).collect()) await ctx.db.delete(row._id);
    for (const a of await ctx.db.query("assignments").withIndex("by_student", (q) => q.eq("studentId", s._id)).collect()) {
      for (const sub of await ctx.db.query("submissions").withIndex("by_assignment", (q) => q.eq("assignmentId", a._id)).collect()) await ctx.db.delete(sub._id);
      await ctx.db.delete(a._id);
      // "Practise your mistakes" sets are made from this student's answers, so they go too unless another student has them.
      const set = await ctx.db.get(a.quizId);
      if (set?.settings?.source === "mistakes" && set.settings.studentId === s._id && !(await ctx.db.query("assignments").withIndex("by_quiz", (q) => q.eq("quizId", set._id)).first())) await ctx.db.delete(set._id);
    }
    await ctx.db.delete(s._id);
  },
});

// Student: who is signed in on this device, from their session token.
export const studentMe = query({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    const sess = await ctx.db.query("studentSessions").withIndex("by_token", (q) => q.eq("token", args.token)).unique();
    if (!sess || sess.expiresAt < Date.now()) return null;
    const s = await ctx.db.get(sess.studentId);
    return s ? { username: s.username, displayName: s.displayName } : null;
  },
});

export const studentSignOut = mutation({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    const sess = await ctx.db.query("studentSessions").withIndex("by_token", (q) => q.eq("token", args.token)).unique();
    if (sess) await ctx.db.delete(sess._id);
  },
});
