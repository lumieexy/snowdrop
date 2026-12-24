// The connection to TiDB. TIDB_URL is set in Netlify by the owner: mysql://user:password@host:4000/database
import mysql from "mysql2/promise";
import type { Sql } from "./db";
import type { Store } from "./run";

const LOST = new Set(["PROTOCOL_CONNECTION_LOST", "ECONNRESET", "EPIPE", "ETIMEDOUT", "ECONNREFUSED"]);
const CLASH = new Set([1205, 1213, 8002, 8022, 9007]); // lock wait, deadlock, write conflict: TiDB undid the change
const MISSING_LOCK = "The _locks rows are missing: run the import first";

export function tidbStore(uri: string): Store & { end(): Promise<void>; sql: Sql; plain(s: string): Promise<unknown> } {
  const pool = mysql.createPool({
    uri, connectionLimit: 4, maxIdle: 1, idleTimeout: 60_000, enableKeepAlive: true, connectTimeout: 10_000,
    ssl: { minVersion: "TLSv1.2", rejectUnauthorized: true, verifyIdentity: true } as any,
  });
  const run = async <T>(start: (sql: Sql, plain: (s: string) => Promise<unknown>) => Promise<void>, f: (sql: Sql) => Promise<T>): Promise<T> => {
    for (let go = 1; ; go++) {
      let conn: mysql.PoolConnection | undefined, committing = false;
      try {
        conn = await pool.getConnection();
        const c = conn;
        const sql: Sql = async (text, params = []) => (await c.execute(text, params as any))[0] as any;
        await start(sql, (s) => c.query(s));
        const out = await f(sql);
        committing = true;
        await c.query("COMMIT");
        c.release();
        return out;
      } catch (e: any) {
        // A connection that failed is thrown away, which also undoes its unfinished change.
        const lost = LOST.has(e?.code) || e?.fatal === true, clash = CLASH.has(e?.errno);
        if (conn) { if (lost) conn.destroy(); else await conn.query("ROLLBACK").then(() => conn!.release(), () => conn!.destroy()); }
        // Lost while saving: it may have been saved, so doing it again could save it twice.
        if (go >= 4 || !(clash || (lost && !committing))) throw e;
        await new Promise((r) => setTimeout(r, 40 * go * (1 + Math.random())));
      }
    }
  };
  return {
    read: (f) => run(async (_, plain) => { await plain("START TRANSACTION"); }, f),
    write: (lock, f) => run(async (sql, plain) => {
      // A stopped function must not keep the lock.
      await plain("SET SESSION innodb_lock_wait_timeout = 10, tidb_idle_transaction_timeout = 15");
      // READ COMMITTED: after waiting for the lock, reads see what the one before saved.
      await plain("SET TRANSACTION ISOLATION LEVEL READ COMMITTED");
      await plain("BEGIN PESSIMISTIC");
      if (!(await sql("SELECT `n` FROM `_locks` WHERE `name` = ? FOR UPDATE", [lock])).length) throw new Error(MISSING_LOCK);
    }, f),
    sql: async (text, params = []) => (await pool.execute(text, params as any))[0] as any,
    plain: (s) => pool.query(s),
    end: () => pool.end(),
  };
}
