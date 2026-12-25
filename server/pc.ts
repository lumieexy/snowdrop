// Two jobs for the owner's PC: a full copy of the live database, and a new password for an owner who is locked out.
// The copy is one file. dev.mjs and importTables read the same file, so a copy can be opened or put back.
import { mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { gunzipSync, gzipSync } from "node:zlib";
import { INDEXES, makeDb } from "./db";
import { importTables } from "./import";
import { checkNew, hash } from "../convex/auth";
import type { Store } from "./run";
import { sqliteStore } from "./sqlite";

const NAME = /^snowdrop-\d{4}-\d\d-\d\dT\d{6}\.json\.gz$/;
export const openBackup = (file: string): Record<string, any[]> => JSON.parse(gunzipSync(readFileSync(file)).toString());

export async function backup(store: Pick<Store, "read">, dir: string, keep = 14) {
  // One read, so every table is from the same moment.
  const tables = await store.read(async (sql) => {
    const out: Record<string, any[]> = {};
    for (const t of Object.keys(INDEXES)) out[t] = await makeDb(sql).query(t).collect();
    return out;
  });
  // Who is signed in now is not worth keeping: after a restore, people sign in again.
  tables.tutorSessions = []; tables.studentSessions = [];
  if (!tables.users.some((u) => u.role === "owner") || !tables.topics.length) throw new Error("The copy has no owner or no lessons, so it was not kept");
  mkdirSync(dir, { recursive: true });
  const name = `snowdrop-${new Date().toISOString().slice(0, 19).replace(/:/g, "")}.json.gz`, tmp = join(dir, name + ".tmp");
  try {
    writeFileSync(tmp, gzipSync(JSON.stringify(tables)));
    // It only counts once it has been opened again and put into an empty database, every row the same.
    await importTables(sqliteStore(false).sql, openBackup(tmp));
    renameSync(tmp, join(dir, name));
  } finally { rmSync(tmp, { force: true }); }
  const old = readdirSync(dir).filter((f) => NAME.test(f)).sort().slice(0, -keep);
  for (const f of old) rmSync(join(dir, f));
  return { name, rows: Object.fromEntries(Object.entries(tables).map(([t, r]) => [t, r.length])), removed: old.length };
}

// The same as "Change my password", for when nobody can sign in as the owner. Signed out everywhere.
export const newOwnerPassword = async (store: Pick<Store, "write">, password: string) => {
  checkNew(password);
  const passwordHash = await hash(password);
  return store.write("main", async (sql) => {
    const db = makeDb(sql), owners = (await db.query("users").collect()).filter((u: any) => u.role === "owner");
    if (owners.length !== 1) throw new Error(`${owners.length} owners found, expected 1; nothing was changed`);
    const by = (t: string) => db.query(t).withIndex("by_user", (q: any) => q.eq("userId", owners[0]._id));
    const login = await by("logins").unique();
    if (!login) throw new Error("The owner has no sign-in; nothing was changed");
    await db.patch(login._id, { passwordHash, triesLeft: 5 });
    for (const s of await by("tutorSessions").collect()) await db.delete(s._id);
    return login.username;
  });
};
