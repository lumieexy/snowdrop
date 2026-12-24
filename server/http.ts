// The website's two addresses: POST /api/fn runs functions, POST /api/hit counts a page visit.
import { createHash } from "node:crypto";
import { call, BadCall, ConvexError, type Store, type Who } from "./run";
import { makeDb } from "./db";
import { sessionKey, SESSION_MS } from "../convex/auth";

const COOKIE = "__Host-snow";
const MAX_BODY = 1_500_000; // letters; the largest save is a topic's drawings
const MAX_REPLY = 4_000_000; // Netlify stops at 6 MB
const reply = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(body === null ? null : JSON.stringify(body), { status, headers: { "Cache-Control": "no-store", ...(body === null ? {} : { "Content-Type": "application/json" }), ...headers } });

export async function handle(req: Request, store: Store): Promise<Response> {
  const url = new URL(req.url);
  if (req.method !== "POST") return reply({ error: "POST only" }, 405);
  // Only this site's own pages: another site must not act with a tutor's cookie.
  const origin = req.headers.get("origin");
  if (origin && new URL(origin === "null" ? "http://null.invalid" : origin).host !== (req.headers.get("host") ?? url.host)) return reply({ error: "Not allowed" }, 403);
  const nobody: Who = { userId: null, session: null, setSession() {} };

  if (url.pathname === "/api/hit") {
    const page = (await req.text()).trim();
    if (!/^[a-z0-9-]{1,40}$/.test(page)) return reply({ error: "bad page" }, 400);
    await call(store, "visits:hit", { page }, nobody, true);
    return reply(null, 204);
  }

  if (!req.headers.get("content-type")?.startsWith("application/json")) return reply({ error: "JSON only" }, 415);
  const text = await req.text();
  if (text.length > MAX_BODY) return reply({ error: "Too big" }, 413);
  let calls: { name: string; args: unknown; had?: string }[];
  try { calls = JSON.parse(text).calls; } catch { return reply({ error: "Bad JSON" }, 400); }
  if (!Array.isArray(calls) || calls.length > 30 || calls.some((c) => typeof c?.name !== "string")) return reply({ error: "Bad calls" }, 400);

  const headers: Record<string, string> = {};
  const token = req.headers.get("cookie")?.split(/;\s*/).find((c) => c.startsWith(COOKIE + "="))?.slice(COOKIE.length + 1);
  const who: Who = {
    ...nobody,
    setSession(t) {
      headers["Set-Cookie"] = `${COOKIE}=${t ?? ""}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${t ? SESSION_MS / 1000 : 0}`;
      signedIn = t !== null;
    },
  };
  if (token) {
    const session = sessionKey(token);
    const row = await store.read((sql) => makeDb(sql).query("tutorSessions").withIndex("by_token", (q: any) => q.eq("token", session)).unique());
    if (row && row.expiresAt > Date.now()) { who.userId = row.userId; who.session = session; }
  }
  let signedIn = who.userId !== null;

  const results: unknown[] = [];
  let size = 0;
  for (const c of calls) {
    if (size > MAX_REPLY) { results.push({ later: true }); continue; } // the page asks for these again
    try {
      const value = await call(store, c.name, c.args ?? {}, who);
      const json = JSON.stringify(value), tag = createHash("sha1").update(json).digest("base64");
      // The page already has this answer: do not send it again.
      if (c.had === tag) results.push({ same: true });
      else if (size && size + json.length > MAX_REPLY) results.push({ later: true });
      else { size += json.length; results.push({ value, tag }); }
    } catch (e) {
      if (e instanceof ConvexError) results.push({ says: e.data });
      else {
        // Never the arguments: they can hold a password.
        console.error(c.name.slice(0, 60), e instanceof BadCall ? "refused: " + e.message : e);
        results.push({ failed: true });
      }
    }
  }
  return reply({ signedIn, results }, 200, headers);
}
