// Anonymous page counts for the public site: one number per page per day, nothing about the visitor.
import { internalMutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requireRole } from "./lib";

// YYYY-MM-DD in Singapore time (UTC+8, no daylight saving).
const sgDay = (t: number) => new Date(t + 8 * 3600_000).toISOString().slice(0, 10);

// Anyone can call /hit, so a bot may not write without end: past these limits a visit is not counted.
const MAX_PER_PAGE = 5000; // a day
const MAX_PAGES = 400; // different pages a day; the site has about 150

export const hit = internalMutation({
  args: { page: v.string() },
  handler: async (ctx, { page }) => {
    const day = sgDay(Date.now());
    const row = await ctx.db.query("visits").withIndex("by_day_page", (q) => q.eq("day", day).eq("page", page)).unique();
    if (row) {
      if (row.n < MAX_PER_PAGE) await ctx.db.patch(row._id, { n: row.n + 1 });
      return;
    }
    const today = await ctx.db.query("visits").withIndex("by_day_page", (q) => q.eq("day", day)).take(MAX_PAGES);
    if (today.length < MAX_PAGES) await ctx.db.insert("visits", { day, page, n: 1 });
  },
});

// Owner only: visits per page and per day over the last 7, 30 or 90 days (today included).
export const summary = query({
  args: { days: v.union(v.literal(7), v.literal(30), v.literal(90)) },
  handler: async (ctx, { days }) => {
    await requireRole(ctx, ["owner"]);
    const now = Date.now();
    const dayList = Array.from({ length: days }, (_, i) => sgDay(now - (days - 1 - i) * 86_400_000));
    // shortcut: reads every row in range (days x pages, ~15k at 90 days x 150 pages); add daily totals rows if it nears Convex's read limit.
    const rows = await ctx.db.query("visits").withIndex("by_day_page", (q) => q.gte("day", dayList[0])).collect();
    const byPage = new Map<string, number>();
    const byDay = new Map<string, number>(dayList.map((d) => [d, 0]));
    for (const r of rows) {
      byPage.set(r.page, (byPage.get(r.page) ?? 0) + r.n);
      byDay.set(r.day, (byDay.get(r.day) ?? 0) + r.n);
    }
    return {
      total: rows.reduce((s, r) => s + r.n, 0),
      pages: [...byPage].map(([page, total]) => ({ page, total })).sort((a, b) => b.total - a.total),
      days: dayList.map((day) => ({ day, total: byDay.get(day) ?? 0 })),
    };
  },
});
