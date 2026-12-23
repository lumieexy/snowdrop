"use node";
// Password hashing for student accounts (scrypt). Actions only: mutations cannot use node:crypto.
import { action } from "./_generated/server";
import { internal } from "./_generated/api";
import { v, ConvexError } from "convex/values";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

const hashPassword = (password: string) => {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${scryptSync(password, salt, 32).toString("hex")}`;
};
const checkPassword = (password: string, stored: string) => {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const got = scryptSync(password, salt, 32);
  const want = Buffer.from(hash, "hex");
  return want.length === got.length && timingSafeEqual(got, want);
};
const checkNewPassword = (password: string) => {
  if (password.length < 8 || password.length > 100) throw new ConvexError("Passwords need 8 to 100 characters");
};

// The same message for every failure, so it does not reveal which usernames exist.
const WRONG = "Wrong username or password. After 10 wrong tries, wait 15 minutes.";

// Tutor: add a student with a username and the password they will use.
export const createStudent = action({
  args: { username: v.string(), displayName: v.string(), password: v.string() },
  handler: async (ctx, args): Promise<string> => {
    await ctx.runQuery(internal.students.checkTutor, {});
    checkNewPassword(args.password);
    return await ctx.runMutation(internal.students.insertStudent, {
      username: args.username.trim().toLowerCase(),
      displayName: args.displayName,
      passwordHash: hashPassword(args.password),
    });
  },
});

// Tutor: give one of their students a new password (signs them out everywhere).
export const resetStudentPassword = action({
  args: { studentId: v.id("students"), password: v.string() },
  handler: async (ctx, args) => {
    await ctx.runQuery(internal.students.checkTutor, {});
    checkNewPassword(args.password);
    await ctx.runMutation(internal.students.setStudentPasswordHash, { studentId: args.studentId, passwordHash: hashPassword(args.password) });
  },
});

// Student: sign in with username and password. Returns a session token to keep in the browser.
export const studentSignIn = action({
  args: { username: v.string(), password: v.string() },
  handler: async (ctx, args): Promise<string> => {
    if (args.password.length > 100) throw new ConvexError(WRONG);
    const s = await ctx.runMutation(internal.students.startSignIn, { username: args.username.trim().toLowerCase() });
    if (!s || !checkPassword(args.password, s.passwordHash)) throw new ConvexError(WRONG);
    const token = randomBytes(32).toString("hex");
    await ctx.runMutation(internal.students.createSession, { studentId: s._id, token });
    return token;
  },
});
