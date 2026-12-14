// Server-only: fix a word or number in an imported lesson without replacing rows, so question ids that
// assignments point to stay the same. Run from the Convex CLI (`npx convex run --prod contentSync:setPath ...`).
import { internalMutation } from "./_generated/server";
import { v } from "convex/values";

export const setPath = internalMutation({
  args: {
    kind: v.union(v.literal("topic"), v.literal("question")),
    courseKey: v.string(),
    topicId: v.string(),
    oldQ: v.optional(v.string()), // a question row is found by its current question text
    path: v.array(v.union(v.string(), v.number())),
    value: v.any(),
  },
  handler: async (ctx, a) => {
    let doc;
    if (a.kind === "topic") {
      const rows = await ctx.db.query("topics").withIndex("by_course", (q) => q.eq("courseKey", a.courseKey)).collect();
      const hit = rows.filter((r) => r.topicId === a.topicId);
      if (hit.length !== 1) throw new Error(`topic ${a.topicId}: found ${hit.length}`);
      doc = hit[0];
    } else {
      const rows = await ctx.db.query("questions").withIndex("by_course", (q) => q.eq("courseKey", a.courseKey)).collect();
      const hit = rows.filter((r) => r.topicId === a.topicId && r.source === "lesson" && r.data?.q === a.oldQ);
      if (hit.length !== 1) throw new Error(`question in ${a.topicId}: found ${hit.length}`);
      doc = hit[0];
    }
    const data = structuredClone(doc.data);
    let o = data;
    for (const k of a.path.slice(0, -1)) {
      if (o[k] === undefined) throw new Error("bad path " + a.path.join("."));
      o = o[k];
    }
    o[a.path[a.path.length - 1]] = a.value;
    await ctx.db.patch(doc._id, { data });
    return doc._id;
  },
});
