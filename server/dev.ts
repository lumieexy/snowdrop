// Local test server: the built site plus the real functions, on SQLite. Never used by the live site.
//   node dist-api/dev.mjs <site folder> <data.json> [port]
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { makeDb } from "./db";
import { handle } from "./http";
import { importTables } from "./import";
import { sqliteStore } from "./sqlite";

const [dir, data, port = "8790"] = process.argv.slice(2);
const store = sqliteStore(false);
await importTables(store.sql, JSON.parse(readFileSync(data, "utf8")));
const TYPES: Record<string, string> = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json", ".png": "image/png", ".woff2": "font/woff2" };
createServer(async (q, r) => {
  try {
    const url = new URL(q.url!, `http://${q.headers.host}`);
    if (url.pathname === "/api/_rows") { r.end(JSON.stringify(await store.read((sql) => makeDb(sql).query(url.searchParams.get("t")!).collect()))); return; } // so a test can see what was saved
    if (url.pathname.startsWith("/api/")) {
      const parts: Buffer[] = [];
      for await (const p of q) parts.push(p as Buffer);
      const res = await handle(new Request(url, { method: q.method, headers: q.headers as any, ...(q.method === "POST" ? { body: Buffer.concat(parts) } : {}) }), store);
      r.writeHead(res.status, Object.fromEntries(res.headers)).end(Buffer.from(await res.arrayBuffer()));
      return;
    }
    let p = join(dir, normalize(decodeURIComponent(url.pathname)));
    if (!extname(p)) p = join(p, "index.html");
    const body = await readFile(p);
    r.writeHead(200, { "Content-Type": TYPES[extname(p)] ?? "application/octet-stream" }).end(body);
  } catch (e: any) { r.writeHead(e?.code === "ENOENT" ? 404 : 500).end(); if (e?.code !== "ENOENT") console.error(e); }
}).listen(+port, "127.0.0.1", () => console.log("ready on http://localhost:" + port));
