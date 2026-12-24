// ctx.db for TiDB (MySQL): the same calls the handlers in convex/ use. Each row is its JSON text plus the columns its indexes need.
// The same SQL runs on SQLite in checks/tidb.js.
import { randomBytes } from "node:crypto";
import schema from "../convex/schema";

export type Sql = (text: string, params?: unknown[]) => Promise<Record<string, any>[]>;
type Doc = Record<string, any>;

// table -> index name -> its fields
export const INDEXES: Record<string, Record<string, string[]>> = {};
for (const [t, def] of Object.entries((schema as any).tables)) {
  INDEXES[t] = Object.fromEntries((def as any)[" indexes"]().map((i: any) => [i.indexDescriptor, i.fields]));
}
const columns = (t: string) => [...new Set(Object.values(INDEXES[t]).flat())];
// Rows that must never exist twice. Handlers check first; the database has the last word.
const UNIQUE: Record<string, string[]> = {
  students: ["by_username"], studentSessions: ["by_token"], sharedLinks: ["by_token"], courses: ["by_key"],
  slideDrawings: ["by_tutor_key"], visits: ["by_day_page"], logins: ["by_user", "by_name"], tutorSessions: ["by_token"],
};

// VARBINARY, so text compares byte by byte (capitals and spaces at the end count), as in Convex.
export const TABLES_SQL: string[] = [
  "CREATE TABLE IF NOT EXISTS `_locks` (`name` VARBINARY(32) PRIMARY KEY, `n` BIGINT NOT NULL)",
  // Ids brought over from Convex do not name their table; this does. New ids start with it.
  "CREATE TABLE IF NOT EXISTS `_ids` (`_id` VARBINARY(64) PRIMARY KEY, `t` VARBINARY(32) NOT NULL)",
  ...Object.keys(INDEXES).map((t) => "CREATE TABLE IF NOT EXISTS `" + t + "` (`_id` VARBINARY(64) PRIMARY KEY, `_creationTime` DOUBLE NOT NULL, "
    + columns(t).map((c) => "`" + c + "` VARBINARY(255), ").join("") + "`doc` LONGTEXT NOT NULL)"),
];
export const INDEXES_SQL: string[] = Object.entries(INDEXES).flatMap(([t, ix]) => Object.entries(ix).map(([name, fields]) => {
  const unique = UNIQUE[t]?.includes(name);
  const cols = [...fields, ...(unique ? [] : ["_creationTime"])].map((f) => "`" + f + "`").join(", ");
  return `CREATE ${unique ? "UNIQUE " : ""}INDEX \`${t}_${name}\` ON \`${t}\` (${cols})`;
}));

const known = new Map<string, string>(); // an id never changes table
export async function tableOf(sql: Sql, id: unknown): Promise<string | null> {
  if (typeof id !== "string" || !id || id.length > 64) return null;
  const head = id.split("_")[0];
  if (id.includes("_") && Object.hasOwn(INDEXES, head)) return head;
  const hit = known.get(id) ?? (await sql("SELECT `t` FROM `_ids` WHERE `_id` = ?", [id]))[0]?.t;
  if (hit === undefined) return null;
  if (known.size > 50_000) known.clear();
  known.set(id, String(hit));
  return String(hit);
}

let last = 0; // rows made in the same millisecond keep their order
const now = () => (last = Math.max(Date.now(), last + 0.001));

export function rowParams(t: string, doc: Doc): unknown[] {
  const { _id, _creationTime, ...rest } = doc;
  const text = JSON.stringify(rest);
  if (text.length > 1_048_576) throw new Error(`${t}: row too big`); // the size Convex allowed, so nothing outgrows a way back
  return [_id, _creationTime, ...columns(t).map((c) => {
    if (typeof rest[c] === "string" && Buffer.byteLength(rest[c]) > 255) throw new Error(`${t}.${c}: too long`);
    return rest[c] ?? null;
  }), text];
}
export const insertSql = (t: string, rows = 1) => {
  const cols = ["_id", "_creationTime", ...columns(t), "doc"];
  return `INSERT INTO \`${t}\` (${cols.map((c) => "`" + c + "`").join(", ")}) VALUES ` + Array(rows).fill(`(${cols.map(() => "?").join(", ")})`).join(", ");
};
const read = (r: Doc): Doc => ({ ...JSON.parse(String(r.doc)), _id: String(r._id), _creationTime: Number(r._creationTime) });

export function makeDb(sql: Sql) {
  const get = async (id: unknown) => {
    const t = await tableOf(sql, id);
    const row = t ? (await sql(`SELECT * FROM \`${t}\` WHERE \`_id\` = ?`, [id]))[0] : undefined;
    return row ? read(row) : null;
  };
  const write = async (id: string, change: (old: Doc) => Doc) => {
    const old = await get(id);
    if (!old) throw new Error("no such row: " + id);
    const t = (await tableOf(sql, id))!;
    const [, , ...values] = rowParams(t, { ...change(old), _id: id, _creationTime: old._creationTime });
    await sql(`UPDATE \`${t}\` SET ${[...columns(t), "doc"].map((c) => "`" + c + "` = ?").join(", ")} WHERE \`_id\` = ?`, [...values, id]);
  };
  const query = (t: string) => {
    if (!Object.hasOwn(INDEXES, t)) throw new Error("no table " + t);
    const where: string[] = [], params: unknown[] = [];
    let fields: string[] = [], dir = "ASC", keep: ((d: Doc) => boolean) | undefined;
    const run = async (limit?: number) => {
      const order = [...fields, "_creationTime", "_id"].map((f) => `\`${f}\` ${dir}`).join(", ");
      const rows = await sql(`SELECT * FROM \`${t}\`${where.length ? " WHERE " + where.join(" AND ") : ""} ORDER BY ${order}${limit === undefined ? "" : ` LIMIT ${Math.trunc(limit)}`}`, params);
      return rows.map(read);
    };
    const q = {
      withIndex(name: string, range?: (b: any) => unknown) {
        fields = INDEXES[t][name];
        if (!fields) throw new Error(`no index ${t}.${name}`);
        const add = (op: string) => (f: string, val: unknown) => {
          if (!fields.includes(f)) throw new Error(`${f} is not in ${t}.${name}`);
          if (val === undefined || val === null) where.push(`\`${f}\` IS NULL`);
          else { where.push(`\`${f}\` ${op} ?`); params.push(val); }
          return b;
        };
        const b = { eq: add("="), gt: add(">"), gte: add(">="), lt: add("<"), lte: add("<=") };
        range?.(b);
        return q;
      },
      order(d: "asc" | "desc") { dir = d === "desc" ? "DESC" : "ASC"; return q; },
      collect: () => run(),
      take: (n: number) => run(n),
      first: async () => (await run(1))[0] ?? null,
      unique: async () => {
        const rows = await run(2);
        if (rows.length > 1) throw new Error(`more than one row in ${t}`);
        return rows[0] ?? null;
      },
    };
    return q;
  };
  return {
    get, query,
    async insert(t: string, doc: Doc) {
      if (!Object.hasOwn(INDEXES, t)) throw new Error("no table " + t);
      const _id = `${t}_${randomBytes(16).toString("hex")}`;
      await sql(insertSql(t), rowParams(t, { ...doc, _id, _creationTime: now() }));
      return _id;
    },
    patch: (id: string, part: Doc) => write(id, (old) => ({ ...old, ...part })), // a key set to undefined drops out in JSON.stringify
    replace: (id: string, doc: Doc) => write(id, () => doc),
    async delete(id: string) {
      const t = await tableOf(sql, id);
      if (!t || !(await get(id))) throw new Error("no such row: " + id);
      await sql(`DELETE FROM \`${t}\` WHERE \`_id\` = ?`, [id]);
    },
  };
}
