// The same Store on SQLite, for checks and the local test server only. The live site uses tidb.ts.
import { DatabaseSync } from "node:sqlite";
import { INDEXES_SQL, TABLES_SQL, type Sql } from "./db";
import type { Store } from "./run";

export function sqliteStore(ready = true): Store & { sql: Sql } {
  const db = new DatabaseSync(":memory:");
  const text = (s: string) => s.replace(/VARBINARY\(\d+\)|LONGTEXT/g, "TEXT").replace(" FOR UPDATE", "");
  const sql: Sql = async (s, params = []) => db.prepare(text(s)).all(...(params as any[])) as any;
  if (ready) {
    for (const s of [...TABLES_SQL, ...INDEXES_SQL]) db.exec(text(s));
    db.exec("INSERT INTO `_locks` VALUES ('main', 0), ('visits', 0)");
  }
  let line: Promise<unknown> = Promise.resolve(); // one connection, so one at a time
  const run = <T>(f: (sql: Sql) => Promise<T>) => {
    const done = line.then(async () => {
      db.exec("BEGIN");
      try { const out = await f(sql); db.exec("COMMIT"); return out; } catch (e) { db.exec("ROLLBACK"); throw e; }
    });
    line = done.catch(() => {});
    return done;
  };
  return { sql, read: run, write: (_, f) => run(f) };
}
