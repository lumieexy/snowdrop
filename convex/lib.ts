// Shared access checks. Every function calls one of these before it reads or writes.
import { ConvexError } from "convex/values";
import { QueryCtx, MutationCtx } from "./_generated/server";
import { Doc, Id } from "./_generated/dataModel";

// The signed-in tutor, put on ctx by server/http.ts from the session cookie.
export const getAuthUserId = async (ctx: object) => (ctx as { userId: Id<"users"> | null }).userId;

// Plain letters only, so a lookalike letter or a hidden character cannot copy another tutor's name.
export const ACCOUNT_NAME = /^[A-Za-z0-9_]{3,20}$/;
// Two accounts may not show the same name, whatever the capitals.
export async function nameTaken(ctx: QueryCtx | MutationCtx, name: string, mine?: Id<"users">): Promise<boolean> {
  const same = name.toLowerCase();
  return (await ctx.db.query("users").collect()).some((u) => u._id !== mine && u.displayName?.toLowerCase() === same);
}

export async function currentUser(ctx: QueryCtx | MutationCtx): Promise<Doc<"users"> | null> {
  const userId = await getAuthUserId(ctx);
  if (!userId) return null;
  return await ctx.db.get(userId);
}

export async function requireRole(
  ctx: QueryCtx | MutationCtx,
  roles: Array<"owner" | "tutor" | "student">,
): Promise<Doc<"users">> {
  const user = await currentUser(ctx);
  if (!user || !roles.includes(user.role)) throw new ConvexError("Not allowed");
  return user;
}
