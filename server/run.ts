// Runs the functions in convex/ on TiDB: which ones the website may call, argument checks, and one transaction for each change.
import { getFunctionName } from "convex/server";
import { ConvexError } from "convex/values";
import * as assignments from "../convex/assignments";
import * as auth from "../convex/auth";
import * as contentSync from "../convex/contentSync";
import * as feedback from "../convex/feedback";
import * as flashcards from "../convex/flashcards";
import * as games from "../convex/games";
import * as lessons from "../convex/lessons";
import * as plans from "../convex/plans";
import * as quiz from "../convex/quiz";
import * as studentAuth from "../convex/studentAuth";
import * as students from "../convex/students";
import * as topicSets from "../convex/topicSets";
import * as users from "../convex/users";
import * as visits from "../convex/visits";
import { makeDb, tableOf, type Sql } from "./db";

const MODULES: Record<string, Record<string, any>> = { assignments, auth, contentSync, feedback, flashcards, games, lessons, plans, quiz, studentAuth, students, topicSets, users, visits };

export type Store = {
  read<T>(f: (sql: Sql) => Promise<T>): Promise<T>;
  // One change at a time for each lock name, so a check followed by a write can never race another one (what Convex promised).
  write<T>(lock: string, f: (sql: Sql) => Promise<T>): Promise<T>;
};
// setSession: a new sign-in token for the browser's cookie, or null to clear it.
export type Who = { userId: string | null; session: string | null; setSession(token: string | null): void };

export class BadCall extends Error {}

type Check = { type: string; value?: any; tableName?: string; keys?: any; values?: any };
async function check(sql: Sql, c: Check, x: unknown, at: string): Promise<void> {
  const bad = (): never => { throw new BadCall(`${at}: not a valid ${c.type}`); };
  switch (c.type) {
    case "any": return x === undefined ? bad() : undefined;
    case "null": return x === null ? undefined : bad();
    case "string": case "boolean": return typeof x === c.type ? undefined : bad();
    case "number": return typeof x === "number" && Number.isFinite(x) ? undefined : bad();
    case "literal": return x === c.value ? undefined : bad();
    case "id": return typeof x === "string" && (await tableOf(sql, x)) === c.tableName ? undefined : bad();
    case "array":
      if (!Array.isArray(x)) return bad();
      for (let i = 0; i < x.length; i++) await check(sql, c.value, x[i], `${at}[${i}]`);
      return;
    case "union":
      for (const one of c.value as Check[]) {
        try { return await check(sql, one, x, at); } catch (e) { if (!(e instanceof BadCall)) throw e; }
      }
      return bad();
    case "object": {
      if (typeof x !== "object" || x === null || Array.isArray(x)) return bad();
      for (const k of Object.keys(x)) if (!Object.hasOwn(c.value, k)) throw new BadCall(`${at}.${k}: not expected`);
      for (const [k, f] of Object.entries<any>(c.value)) {
        const val = (x as any)[k];
        if (val === undefined) { if (!f.optional) throw new BadCall(`${at}.${k}: missing`); } else await check(sql, f.fieldType, val, `${at}.${k}`);
      }
      return;
    }
    default: throw new Error("no check for " + c.type);
  }
}

export async function call(store: Store, name: string, args: unknown, who: Who, inside = false): Promise<any> {
  const [m, f] = name.split(":");
  const fn = Object.hasOwn(MODULES, m) && f && Object.hasOwn(MODULES[m], f) ? MODULES[m][f] : undefined;
  if (!fn?._handler || (!inside && !fn.isPublic)) throw new BadCall("no function " + name);
  const shape = JSON.parse(fn.exportArgs());
  const go = async (sql: Sql, ctx: object) => {
    await check(sql, shape, args, "args");
    return (await fn._handler({ ...ctx, ...who }, args)) ?? null;
  };
  if (fn.isAction) {
    await store.read((sql) => check(sql, shape, args, "args"));
    const nested = (ref: any, a: unknown) => call(store, getFunctionName(ref), a, who, true);
    return (await fn._handler({ ...who, runQuery: nested, runMutation: nested }, args)) ?? null;
  }
  if (fn.isMutation) return store.write(m === "visits" ? "visits" : "main", (sql) => go(sql, { db: makeDb(sql) }));
  return store.read((sql) => go(sql, { db: makeDb(sql) }));
}

export { ConvexError };
