// Student accounts: created and managed by a tutor. Students sign in with a username and password their tutor set.
import { query, mutation, internalMutation, internalQuery } from "./_generated/server";
import { v } from "convex/values";
import { requireRole } from "./lib";

const USERNAME = /^[a-z0-9_]{3,20}$/;
const SESSION_DAYS = 30;

// Tutor: their students (no password hashes).
export const listMyStudents = query({
  args: {},
  handler: async (ctx) => {
    const me = await requireRole(ctx, ["tutor", "owner"]);
    const rows = await ctx.db.query("students").withIndex("by_tutor", (q) => q.eq("tutorId", me._id)).collect();
    return rows.map((s) => ({ id: s._id, username: s.username, displayName: s.displayName }));
  },
});

// Called from studentAuth.ts after the password is hashed. Checks the caller is a tutor.
export const insertStudent = internalMutation({
  args: { username: v.string(), displayName: v.string(), passwordHash: v.string() },
  handler: async (ctx, args) => {
    const tutor = await requireRole(ctx, ["tutor", "owner"]);
    if (!USERNAME.test(args.username)) throw new Error("Usernames use 3–20 lowercase letters, numbers or _");
    const taken = await ctx.db.query("students").withIndex("by_username", (q) => q.eq("username", args.username)).unique();
    if (taken) throw new Error("That username is taken");
    return await ctx.db.insert("students", { tutorId: tutor._id, username: args.username, displayName: args.displayName.trim().slice(0, 60) || args.username, passwordHash: args.passwordHash });
  },
});

// Tutor's own student only.
export const setStudentPasswordHash = internalMutation({
  args: { studentId: v.id("students"), passwordHash: v.string() },
  handler: async (ctx, args) => {
    const me = await requireRole(ctx, ["tutor", "owner"]);
    const s = await ctx.db.get(args.studentId);
    if (!s || s.tutorId !== me._id) throw new Error("Not your student");
    await ctx.db.patch(s._id, { passwordHash: args.passwordHash });
    for (const row of await ctx.db.query("studentSessions").withIndex("by_student", (q) => q.eq("studentId", s._id)).collect()) await ctx.db.delete(row._id);
  },
});

export const getStudentByUsername = internalQuery({
  args: { username: v.string() },
  handler: async (ctx, args) => await ctx.db.query("students").withIndex("by_username", (q) => q.eq("username", args.username)).unique(),
});

export const createSession = internalMutation({
  args: { studentId: v.id("students"), token: v.string() },
  handler: async (ctx, args) => {
    await ctx.db.insert("studentSessions", { studentId: args.studentId, token: args.token, expiresAt: Date.now() + SESSION_DAYS * 86400000 });
  },
});

// Tutor: remove one of their students and their sessions.
export const deleteStudent = mutation({
  args: { id: v.id("students") },
  handler: async (ctx, args) => {
    const me = await requireRole(ctx, ["tutor", "owner"]);
    const s = await ctx.db.get(args.id);
    if (!s || s.tutorId !== me._id) throw new Error("Not your student");
    for (const row of await ctx.db.query("studentSessions").withIndex("by_student", (q) => q.eq("studentId", s._id)).collect()) await ctx.db.delete(row._id);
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
