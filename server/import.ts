// Copies the site's data from a Convex export into an empty database, then reads every row back and compares it.
// Run by setup-run.ts.
// It prints only counts, never the data.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { INDEXES, INDEXES_SQL, insertSql, makeDb, rowParams, TABLES_SQL, type Sql } from "./db";
import { normalizeUsername } from "../node_modules/@convex-dev/auth/dist/components/username/validation.js";

type Tables = Record<string, Record<string, any>[]>;

export function readExport(dir: string): Tables {
  const rows = (path: string) => readFileSync(path, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
  const tables: Tables = {};
  const extra: string[] = [];
  for (const name of readdirSync(dir)) {
    const file = join(dir, name, "documents.jsonl");
    if (name.startsWith("_") || !existsSync(file)) continue;
    const list = rows(file);
    if (Object.hasOwn(INDEXES, name)) tables[name] = list;
    else if (list.length) extra.push(name);
  }
  if (extra.length) throw new Error("The export has tables this site does not know: " + extra.join(", "));
  const part = (component: string, table: string) => {
    const file = join(dir, "_components", component, table, "documents.jsonl");
    if (!existsSync(file)) throw new Error(`The export has no ${component}/${table}: tutors could not sign in`);
    return rows(file);
  };
  const names = new Map(part("authUsername", "usernames").map((u) => [u.userId, u]));
  const users = new Set((tables.users ?? []).map((u) => u._id));
  tables.logins = part("authPassword", "passwords").filter((p) => users.has(p.userId)).map((p) => {
    const u = names.get(p.userId);
    if (!u) throw new Error("A password has no email beside it");
    return { _id: "logins_" + p._id, _creationTime: p._creationTime, userId: p.userId, username: u.username, nameKey: normalizeUsername(u.username), passwordHash: p.passwordHashPHC };
  });
  if (tables.logins.length !== users.size) throw new Error(`${users.size} accounts but ${tables.logins.length} passwords`);
  return tables;
}

// Key order does not matter; everything else must be the same.
export const plain = (x: any): any => Array.isArray(x) ? x.map(plain) : x && typeof x === "object" ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, plain(x[k])])) : x;

export async function importTables(sql: Sql, tables: Tables, say: (s: string) => void = () => {}): Promise<void> {
  for (const s of TABLES_SQL) await sql(s);
  for (const t of Object.keys(INDEXES)) {
    if ((await sql(`SELECT \`_id\` FROM \`${t}\` LIMIT 1`)).length) throw new Error(`${t} already has rows: import only into an empty database`);
  }
  try {
    for (const [t, rows] of Object.entries(tables)) {
      for (let i = 0; i < rows.length;) {
        const batch: any[] = [];
        for (let size = 0; i < rows.length && batch.length < 100 && size < 1_000_000; i++) { batch.push(rows[i]); size += JSON.stringify(rows[i]).length; }
        await sql(insertSql(t, batch.length), batch.flatMap((r) => rowParams(t, r)));
        const old = batch.filter((r) => !r._id.startsWith(t + "_"));
        if (old.length) await sql("INSERT INTO `_ids` (`_id`, `t`) VALUES " + old.map(() => "(?, ?)").join(", "), old.flatMap((r) => [r._id, t]));
      }
      const back = new Map<string, any>();
      for (const r of await makeDb(sql).query(t).collect()) back.set(r._id, r);
      const wrong = rows.filter((r) => JSON.stringify(plain(back.get(r._id))) !== JSON.stringify(plain(r))).length;
      if (wrong || back.size !== rows.length) throw new Error(`${t}: ${rows.length} rows sent, ${back.size} saved, ${wrong} different`);
      say(`${t}: ${rows.length} rows, all the same`);
    }
    // After the rows: making them first slows the copy. A repeated username or email stops here.
    for (const s of INDEXES_SQL) await sql(s);
    if (!(await sql("SELECT `name` FROM `_locks` LIMIT 1")).length) await sql("INSERT INTO `_locks` (`name`, `n`) VALUES ('main', 0), ('visits', 0)");
  } catch (e) {
    // The tables were empty a moment ago, so only this copy is in them: clear it, and it can be run again.
    for (const t of [...Object.keys(INDEXES), "_ids", "_locks"]) await sql(`DROP TABLE IF EXISTS \`${t}\``).catch(() => {});
    throw e;
  }
}
