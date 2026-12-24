// Sends changed lessons to the live database. Rows keep their ids, because homework points to questions.
//   node dist-api/content.mjs <folder with courses/topics/questions.jsonl> [go]     without "go" it only says what would change
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { makeDb } from "./db";
import { plain } from "./import";
import type { Store } from "./run";

type Row = Record<string, any>;
const J = (x: unknown) => JSON.stringify(plain(x));
const COURSE = ["level", "subject", "group", "syllabus", "source", "note", "topicCount"];

export function readSite(dir: string) {
  const rows = (f: string): Row[] => readFileSync(join(dir, f + ".jsonl"), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
  return { courses: rows("courses"), topics: rows("topics") };
}

// Questions: the same one, then the same wording, then the same first line, then any that is left.
function pair(old: Row[], want: Row[]): { pairs: [Row, Row][]; add: Row[]; extra: Row[] } {
  let left = [...old];
  const need = [...want], pairs: [Row, Row][] = [];
  const stem = (q: Row) => String(q.q).split("\n")[0];
  for (const same of [(r: Row, q: Row) => J(r.data) === J(q), (r: Row, q: Row) => r.data.q === q.q, (r: Row, q: Row) => stem(r.data) === stem(q), () => true]) {
    left = left.filter((r) => {
      const i = need.findIndex((q) => same(r, q));
      if (i < 0) return true;
      pairs.push([r, need.splice(i, 1)[0]]);
      return false;
    });
  }
  return { pairs, add: need, extra: left };
}

export async function sendLessons(store: Store, site: { courses: Row[]; topics: Row[] }, go: boolean) {
  const count = { courses: 0, topics: 0, questions: 0, added: 0 };
  for (const c of site.courses) {
    const topics = site.topics.filter((t) => t.courseKey === c.key);
    if (!topics.length) throw new Error(c.key + ": no topics in the folder");
    // One course at a time, all or nothing.
    const work = async (sql: any) => {
      const db = makeDb(sql), by = (t: string) => db.query(t).withIndex("by_course", (q: any) => q.eq("courseKey", c.key)).collect();
      const row = await db.query("courses").withIndex("by_key", (q: any) => q.eq("key", c.key)).unique();
      const want = Object.fromEntries(COURSE.map((k) => [k, c[k]]));
      if (!row) { count.courses++; if (go) await db.insert("courses", { key: c.key, ...want }); }
      else if (COURSE.some((k) => J(row[k]) !== J(c[k]))) { count.courses++; if (go) await db.patch(row._id, want); }
      const oldT = await by("topics"), oldQ = (await by("questions")).filter((q) => q.source === "lesson");
      const gone = oldT.filter((o) => !topics.some((t) => t.topicId === o.topicId));
      if (gone.length) throw new Error(`${c.key}: ${gone.length} live topics are not in the folder (${gone[0].topicId}); nothing was changed`);
      for (const t of topics) {
        const hit = oldT.filter((o) => o.topicId === t.topicId);
        if (hit.length > 1) throw new Error(`${c.key} ${t.topicId}: found ${hit.length}`);
        const next = { order: t.order, title: t.title, data: t.data };
        if (!hit.length) { count.topics++; if (go) await db.insert("topics", { courseKey: c.key, topicId: t.topicId, ...next }); }
        else if (J({ order: hit[0].order, title: hit[0].title, data: hit[0].data }) !== J(next)) { count.topics++; if (go) await db.patch(hit[0]._id, next); }
        const { pairs, add, extra } = pair(oldQ.filter((q) => q.topicId === t.topicId), t.data.questions ?? []);
        if (extra.length) throw new Error(`${c.key} ${t.topicId}: ${extra.length} live questions are not in the folder; nothing was changed`);
        for (const [old, q] of pairs) if (J(old.data) !== J(q) || old.diff !== q.diff) { count.questions++; if (go) await db.patch(old._id, { data: q, diff: q.diff }); }
        for (const q of add) { count.added++; if (go) await db.insert("questions", { courseKey: c.key, topicId: t.topicId, source: "lesson", diff: q.diff, data: q }); }
      }
    };
    await (go ? store.write("main", work) : store.read(work));
  }
  return count;
}
