// How the room talks to the site's own address (/api/fn): the same hooks the pages used with Convex.
// Answers do not arrive by themselves. They are asked for again after every change, and on coming back to the page.
import { createElement, Fragment, useCallback, useState, useSyncExternalStore, type ReactNode } from "react";
import { getFunctionName } from "convex/server";
import { ConvexError } from "convex/values";
import type * as Convex from "convex/react";

type Result = { value?: unknown; tag?: string; same?: true; later?: true; says?: string; failed?: true };
type Call = { name: string; args: unknown; had?: string };

// ---- who is signed in. The sign-in itself is in a cookie scripts cannot read; this note only says there is one,
// so visitors who never signed in ask the server nothing. "out": signed out with no internet, still to be told to the server.
const NOTE = "snow-tutor";
const note = { get: () => { try { return localStorage.getItem(NOTE); } catch { return null; } }, set: (v: string | null) => { try { if (v) localStorage.setItem(NOTE, v); else localStorage.removeItem(NOTE); } catch { /* private browsing */ } } };
let auth = { isLoading: note.get() === "in", isAuthenticated: false };
const authSubs = new Set<() => void>();
const setAuth = (isAuthenticated: boolean) => {
  if (!auth.isLoading && auth.isAuthenticated === isAuthenticated) return;
  auth = { isLoading: false, isAuthenticated };
  authSubs.forEach((f) => f());
};

async function post(calls: Call[]): Promise<Result[]> {
  const mine = note.get();
  const r = await fetch("/api/fn", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ calls }) });
  if (!r.ok) throw new Error("Server Error " + r.status);
  const body = (await r.json()) as { signedIn: boolean; results: Result[] };
  // The server ended this sign-in (30 days, or signed out in another tab).
  if (mine === "in" && note.get() === "in" && !body.signedIn) { note.set(null); setAuth(false); }
  return body.results;
}
const open = (r: Result) => {
  if ("says" in r) throw new ConvexError(r.says as string);
  if (r.failed) throw new Error("Server Error");
  return r.value;
};
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

// ---- queries: one entry for each question on screen, asked together in one request
type Entry = { name: string; args: unknown; subs: Set<() => void>; now: { value?: unknown; error?: unknown }; tag?: string; asked: number };
const entries = new Map<string, Entry>();
let asks = 0;
async function ask(list: Entry[], tries = 0): Promise<void> {
  if (!list.length) return;
  const n = ++asks;
  for (const e of list) e.asked = n;
  let results: Result[];
  try { results = await post(list.map((e) => ({ name: e.name, args: e.args, had: e.tag }))); }
  catch {
    // No internet: keep what is on screen, and keep trying for what has nothing yet.
    void wait(Math.min(30_000, 1500 * 2 ** tries)).then(() => ask(list.filter((e) => e.subs.size && e.asked === n && !("value" in e.now)), tries + 1));
    return;
  }
  const again: Entry[] = [];
  list.forEach((e, i) => {
    const r = results[i];
    if (e.asked !== n || r.same) return; // a newer question is on its way, or nothing changed
    if (r.later) { again.push(e); return; }
    try { e.now = { value: open(r) }; e.tag = r.tag; } catch (error) { e.now = { error }; e.tag = undefined; }
    e.subs.forEach((f) => f());
  });
  await ask(again);
}
let queue: Entry[] = [];
const askSoon = (e: Entry) => {
  if (!queue.length) setTimeout(() => { const list = queue; queue = []; void ask(list.filter((x) => x.subs.size)); });
  queue.push(e);
};
let refreshed = Date.now();
const refresh = () => { refreshed = Date.now(); return ask([...entries.values()].filter((e) => e.subs.size)); };
if (typeof document !== "undefined") {
  const back = () => { if (document.visibilityState === "visible" && Date.now() - refreshed > 10_000) void refresh(); };
  document.addEventListener("visibilitychange", back);
  addEventListener("focus", back);
  addEventListener("online", () => void refresh());
  // Signed in or out in another tab.
  addEventListener("storage", (e) => { if (e.key === NOTE) setAuth(e.newValue === "in"); });
}

const NOTHING: Entry["now"] = {};
export const useQuery = ((ref: any, args: any = {}) => {
  const name = getFunctionName(ref), key = args === "skip" ? "" : name + JSON.stringify(args);
  const subscribe = useCallback((f: () => void) => {
    if (!key) return () => {};
    let e = entries.get(key);
    if (!e) { e = { name, args, subs: new Set(), now: {}, asked: 0 }; entries.set(key, e); }
    e.subs.add(f);
    if (!e.asked) { e.asked = -1; askSoon(e); }
    const mine = e;
    return () => {
      mine.subs.delete(f);
      // Forget it once nothing shows it, so opening it again never starts from an old answer.
      setTimeout(() => { if (!mine.subs.size && entries.get(key) === mine) entries.delete(key); });
    };
  }, [key]);
  const now = useSyncExternalStore(subscribe, () => entries.get(key)?.now ?? NOTHING);
  if ("error" in now) throw now.error;
  return now.value;
}) as typeof Convex.useQuery;

// ---- changes: one after another, in the order they were pressed. What is on screen is up to date before the button hears back.
let line: Promise<unknown> = Promise.resolve();
const change = (name: string, args: unknown) => {
  const done = line.then(async () => {
    const value = open((await post([{ name, args }]))[0]);
    await refresh();
    return value;
  });
  line = done.catch(() => {});
  return done;
};
const useChange = (ref: any) => { const name = getFunctionName(ref); return useCallback((args: any = {}) => change(name, args), [name]); };
export const useMutation = useChange as unknown as typeof Convex.useMutation;
export const useAction = useChange as unknown as typeof Convex.useAction;

const client = {
  async query(ref: any, args: any = {}) {
    const call = { name: getFunctionName(ref), args };
    return open((await post([call]))[0]);
  },
} as Pick<Convex.ConvexReactClient, "query">;
export const useConvex = () => client;

// ---- tutor sign-in
if (note.get() === "in") {
  const start = (tries = 0): void => { post([]).then(() => { if (note.get() === "in") setAuth(true); }, () => wait(Math.min(30_000, 1500 * 2 ** tries)).then(() => start(tries + 1))); };
  start();
} else if (note.get() === "out") void post([{ name: "auth:signOut", args: {} }]).then(() => { if (note.get() === "out") note.set(null); }, () => {});

export const useConvexAuth = () => useSyncExternalStore((f) => { authSubs.add(f); return () => { authSubs.delete(f); }; }, () => auth);
export const Authenticated = ({ children }: { children: ReactNode }) => (useConvexAuth().isAuthenticated ? createElement(Fragment, null, children) : null);
export const Unauthenticated = ({ children }: { children: ReactNode }) => { const a = useConvexAuth(); return a.isLoading || a.isAuthenticated ? null : createElement(Fragment, null, children); };
const signOut = async () => {
  note.set("out"); // this device first, so signing out works with no internet
  setAuth(false);
  await post([{ name: "auth:signOut", args: {} }]).then(() => { if (note.get() === "out") note.set(null); }, () => {});
};
export const useAuthActions = () => ({ signOut });

const useEnter = <A extends object>(name: string) => {
  const [pending, setPending] = useState(false);
  const run = useCallback(async (args: A) => {
    setPending(true);
    try {
      const result = open((await post([{ name, args }]))[0]) as { status: "complete" | "error"; error?: string };
      if (result.status === "complete") { note.set("in"); setAuth(true); }
      return result;
    } catch { return { status: "error" as const, error: undefined }; }
    finally { setPending(false); }
  }, [name]);
  return { run, pending };
};
export const useSignIn = () => { const { run, pending } = useEnter<{ username: string; password: string }>("auth:signInWithUsernamePassword"); return { signIn: run, pending }; };
export const useSignUp = () => { const { run, pending } = useEnter<{ username: string; password: string; accountName: string }>("auth:signUpWithUsernamePassword"); return { signUp: run, pending }; };
