// Shared access checks. Every function calls one of these before it reads or writes.
import { ConvexError } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import { QueryCtx, MutationCtx } from "./_generated/server";
import { Doc } from "./_generated/dataModel";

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
