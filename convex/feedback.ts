// Feedback from visitors, students and tutors. Anyone can send; only the owner can read or delete.
import { mutation, query } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import { currentUser, requireRole } from "./lib";

const PER_MINUTE = 20; // shortcut: one site-wide cap against spam floods; add per-visitor limits if abuse appears.

export const send = mutation({
  args: { rating: v.number(), message: v.string(), name: v.string(), page: v.string() },
  handler: async (ctx, args) => {
    const rating = Math.round(args.rating);
    const message = args.message.trim().slice(0, 2000);
    if (!Number.isFinite(rating) || rating < 1 || rating > 5) throw new ConvexError("Choose a rating from 1 to 5");
    if (!message) throw new ConvexError("Write a short message");
    const recent = await ctx.db.query("feedback").order("desc").take(PER_MINUTE);
    if (recent.length === PER_MINUTE && recent[PER_MINUTE - 1]._creationTime > Date.now() - 60_000) throw new ConvexError("Lots of feedback just now. Please try again in a minute.");
    const me = await currentUser(ctx);
    await ctx.db.insert("feedback", {
      rating, message,
      name: args.name.trim().slice(0, 80),
      page: args.page.slice(0, 120),
      role: me ? me.role : "visitor",
    });
  },
});

export const list = query({
  args: {},
  handler: async (ctx) => {
    await requireRole(ctx, ["owner"]);
    return await ctx.db.query("feedback").order("desc").take(500);
  },
});

export const remove = mutation({
  args: { id: v.id("feedback") },
  handler: async (ctx, args) => {
    await requireRole(ctx, ["owner"]);
    await ctx.db.delete(args.id);
  },
});
