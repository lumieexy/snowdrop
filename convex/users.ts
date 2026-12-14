import { internalMutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";

// Called once when an account is first created. Role is set later: owner by hand, tutors by the owner.
export const createUser = internalMutation({
  args: {
    method: v.object({
      name: v.literal("usernamePassword"),
      profile: v.object({}),
    }),
  },
  returns: v.id("users"),
  handler: async (ctx) => {
    return await ctx.db.insert("users", { role: "tutor" });
  },
});

// The signed-in user's role, or null when signed out. Used by the tutor room to pick what to show.
export const me = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;
    const user = await ctx.db.get(userId);
    return user ? { role: user.role } : null;
  },
});

// Server-only: change a user's role. Internal, so the website cannot call it; run it from the Convex CLI or dashboard.
export const setRole = internalMutation({
  args: { userId: v.id("users"), role: v.union(v.literal("owner"), v.literal("tutor")) },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.userId, { role: args.role });
  },
});
