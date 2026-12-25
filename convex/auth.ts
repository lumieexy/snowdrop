// Tutor sign-in: email and password. The browser keeps a random token in a cookie that page scripts cannot read; only its hash is saved.
import { createHash, randomBytes } from "node:crypto";
import { hashPassword, verifyPassword } from "password-hash-wasm/argon2id";
import { verifyPassword as verifyScrypt } from "password-hash-wasm/scrypt";
import { DEFAULT_MIN_PASSWORD_LENGTH } from "@convex-dev/auth/methods/username-password";
// The same rules as before the move, so every old email and password still fits. The package does not export them.
import { normalizePassword, validateNewPassword, validatePasswordInputFormat } from "../node_modules/@convex-dev/auth/dist/components/password/validation.js";
import { isTooLong, normalizeUsername, validateUsernameFormat } from "../node_modules/@convex-dev/auth/dist/components/username/validation.js";
import { action, internalMutation, internalQuery } from "./_generated/server";
import { internal } from "./_generated/api";
import type { MutationCtx } from "./_generated/server";
import { ConvexError, v } from "convex/values";
import { ACCOUNT_NAME, getAuthUserId, nameTaken, requireRole } from "./lib";
import type { Doc, Id } from "./_generated/dataModel";

export const SESSION_MS = 30 * 86_400_000;
export const sessionKey = (token: string) => createHash("sha256").update(token).digest("hex");
// 5 tries, then one more each minute.
const TRIES = 5;
const TRY_MS = 60_000;
type Signed = { status: "complete" } | { status: "error"; error: string };
type Browser = { setSession(token: string | null): void; session: string | null };
const matches = (password: string, saved: string) => saved.startsWith("$scrypt$")
  ? verifyScrypt(password.normalize("NFKC"), saved)
  : verifyPassword(normalizePassword(password), saved);
export const checkNew = (password: string) => {
  const problem = validateNewPassword(password, DEFAULT_MIN_PASSWORD_LENGTH);
  if (problem) throw new ConvexError(problem.error === "PASSWORD_TOO_COMMON" ? "That password is too common. Try another one." : `Passwords need ${DEFAULT_MIN_PASSWORD_LENGTH} to 100 characters, with no space at the start or end.`);
};
export const hash = (password: string) => hashPassword(normalizePassword(password));

export const signInWithUsernamePassword = action({
  args: { username: v.string(), password: v.string() },
  handler: async (ctx, { username, password }): Promise<Signed> => {
    const wrong: Signed = { status: "error", error: "WRONG" };
    if (isTooLong(username) || validatePasswordInputFormat(password, DEFAULT_MIN_PASSWORD_LENGTH) !== null) return wrong;
    const login = await ctx.runMutation(internal.auth.startSignIn, { nameKey: normalizeUsername(username) });
    if (!login) return wrong;
    if (!(await matches(password, login.passwordHash))) return wrong;
    const token = randomBytes(32).toString("hex");
    await ctx.runMutation(internal.auth.createSession, { userId: login.userId, token: sessionKey(token) });
    (ctx as unknown as Browser).setSession(token);
    return { status: "complete" };
  },
});

export const signUpWithUsernamePassword = action({
  args: { username: v.string(), password: v.string(), accountName: v.string() }, // username is the email; accountName is what others see
  handler: async (ctx, { username, password, accountName }): Promise<Signed> => {
    if (!ACCOUNT_NAME.test(accountName)) return { status: "error", error: "NAME_FORMAT" };
    const problem = validateUsernameFormat(username) ?? validateNewPassword(password, DEFAULT_MIN_PASSWORD_LENGTH);
    if (problem) return { status: "error", error: problem.error };
    const passwordHash = await hash(password);
    const userId = await ctx.runMutation(internal.auth.createLogin, { username, nameKey: normalizeUsername(username), passwordHash, accountName });
    if (userId === "NAME_TAKEN" || userId === "USERNAME_TAKEN") return { status: "error", error: userId };
    const token = randomBytes(32).toString("hex");
    await ctx.runMutation(internal.auth.createSession, { userId, token: sessionKey(token) });
    (ctx as unknown as Browser).setSession(token);
    return { status: "complete" };
  },
});

export const signOut = action({
  args: {},
  handler: async (ctx) => {
    const { session, setSession } = ctx as unknown as Browser;
    if (session) await ctx.runMutation(internal.auth.endSession, { token: session });
    setSession(null);
  },
});

// A tutor or the owner changes their own password. Every other device is signed out.
export const changeMyPassword = action({
  args: { current: v.string(), password: v.string() },
  handler: async (ctx, { current, password }) => {
    checkNew(password); // before the current one, so a new password that is too short uses up no try
    const login = await ctx.runMutation(internal.auth.startChange, {});
    if (current.length > 200 || !login || !(await matches(current, login.passwordHash))) throw new ConvexError("Your current password is not right. After 5 wrong tries, wait a few minutes.");
    await ctx.runMutation(internal.auth.setPassword, { userId: login.userId, passwordHash: await hash(password), keep: (ctx as unknown as Browser).session ?? undefined });
  },
});

// Owner: give a tutor who forgot theirs a new password. The tutor is signed out everywhere.
export const resetTutorPassword = action({
  args: { userId: v.id("users"), password: v.string() },
  handler: async (ctx, { userId, password }) => {
    await ctx.runQuery(internal.auth.checkReset, { userId });
    checkNew(password);
    await ctx.runMutation(internal.auth.setPassword, { userId, passwordHash: await hash(password) });
  },
});
export const checkReset = internalQuery({
  args: { userId: v.id("users") },
  handler: async (ctx, { userId }) => {
    await requireRole(ctx, ["owner"]);
    if ((await ctx.db.get(userId))?.role !== "tutor") throw new ConvexError("Not allowed");
  },
});

export const setPassword = internalMutation({
  args: { userId: v.id("users"), passwordHash: v.string(), keep: v.optional(v.string()) },
  handler: async (ctx, { userId, passwordHash, keep }) => {
    const login = await ctx.db.query("logins").withIndex("by_user", (q) => q.eq("userId", userId)).unique();
    if (!login) throw new ConvexError("Not found");
    await ctx.db.patch(login._id, { passwordHash, triesLeft: TRIES });
    for (const s of await ctx.db.query("tutorSessions").withIndex("by_user", (q) => q.eq("userId", userId)).collect()) {
      if (s.token !== keep) await ctx.db.delete(s._id);
    }
  },
});

// Counts the try before the password is checked, so guesses sent at the same time all count.
async function countTry(ctx: MutationCtx, login: Doc<"logins"> | null) {
  if (!login) return null;
  const left = Math.min(TRIES, (login.triesLeft ?? TRIES) + (Date.now() - (login.triedAt ?? 0)) / TRY_MS);
  if (left < 1) return null;
  await ctx.db.patch(login._id, { triesLeft: left - 1, triedAt: Date.now() });
  return { userId: login.userId, passwordHash: login.passwordHash };
}
export const startSignIn = internalMutation({
  args: { nameKey: v.string() },
  handler: async (ctx, { nameKey }) => countTry(ctx, await ctx.db.query("logins").withIndex("by_name", (q) => q.eq("nameKey", nameKey)).unique()),
});
export const startChange = internalMutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    return userId ? countTry(ctx, await ctx.db.query("logins").withIndex("by_user", (q) => q.eq("userId", userId)).unique()) : null;
  },
});

// A new account is always a tutor; only the owner's own tools change a role.
export const createLogin = internalMutation({
  args: { username: v.string(), nameKey: v.string(), passwordHash: v.string(), accountName: v.string() },
  handler: async (ctx, { accountName, ...args }): Promise<Id<"users"> | "NAME_TAKEN" | "USERNAME_TAKEN"> => {
    if (await ctx.db.query("logins").withIndex("by_name", (q) => q.eq("nameKey", args.nameKey)).unique()) return "USERNAME_TAKEN";
    if (await nameTaken(ctx, accountName)) return "NAME_TAKEN";
    const userId = await ctx.db.insert("users", { role: "tutor", displayName: accountName });
    await ctx.db.insert("logins", { userId, ...args });
    return userId;
  },
});

export const createSession = internalMutation({
  args: { userId: v.id("users"), token: v.string() },
  handler: async (ctx, { userId, token }) => {
    for (const s of await ctx.db.query("tutorSessions").withIndex("by_user", (q) => q.eq("userId", userId)).collect()) {
      if (s.expiresAt < Date.now()) await ctx.db.delete(s._id);
    }
    await ctx.db.insert("tutorSessions", { userId, token, expiresAt: Date.now() + SESSION_MS });
  },
});

export const endSession = internalMutation({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const s = await ctx.db.query("tutorSessions").withIndex("by_token", (q) => q.eq("token", token)).unique();
    if (s) await ctx.db.delete(s._id);
  },
});
