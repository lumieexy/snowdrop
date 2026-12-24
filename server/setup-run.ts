// First-time set-up, run by the owner through a pop-up box: makes the database, copies the data in, and gives the site its own login.
//   node dist-api/setup.mjs <folder of the unzipped Convex export> <folder linked to the Netlify site>
// The site's login can only read and change rows in this one database. Its password is made here, goes straight to Netlify and is never shown,
// so the owner can reset the main TiDB password at any time without stopping the site.
import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { hidden } from "./ask";
import { importTables, readExport } from "./import";
import { tidbStore } from "./tidb";

const DB = "snowdrop";
const [dir, siteDir] = process.argv.slice(2);
const tables = readExport(dir);
const main = new URL(await hidden(new URL("address.txt", import.meta.url)));
const at = (db: string, user = main.username, password = main.password) => { const u = new URL(main); u.pathname = "/" + db; u.search = ""; u.username = user; u.password = password; return u.href; };
const root = tidbStore(at("sys"));
let store: ReturnType<typeof tidbStore> | undefined, live: ReturnType<typeof tidbStore> | undefined;
try {
  await root.plain(`CREATE DATABASE IF NOT EXISTS ${DB}`);
  store = tidbStore(at(DB));
  await importTables(store.sql, tables, console.log);
  const user = decodeURIComponent(main.username).split(".")[0] + ".site", password = randomBytes(24).toString("hex");
  await root.plain(`DROP USER IF EXISTS '${user}'@'%'`);
  await root.plain(`CREATE USER '${user}'@'%' IDENTIFIED BY '${password}'`);
  await root.plain(`GRANT SELECT, INSERT, UPDATE, DELETE ON ${DB}.* TO '${user}'@'%'`);
  const url = at(DB, user, password);
  live = tidbStore(url);
  console.log("the site's own login works:", (await live.read((sql) => sql("SELECT COUNT(*) AS n FROM `topics`")))[0].n, "topics");
  const refused = await live.plain("DROP TABLE topics_nothing").then(() => false, (e) => /denied/i.test(e.message));
  console.log("it cannot remove tables:", refused);
  // The CLI prints the value it saved, so its output is not shown.
  const r = spawnSync(`npx.cmd --yes netlify-cli env:set TIDB_URL "${url}" --context production deploy-preview branch-deploy --scope functions --secret --force`, { cwd: siteDir, shell: true, encoding: "utf8", timeout: 120_000 });
  if (r.status !== 0) { console.log("Netlify did not save it:", (r.stderr + r.stdout).split(url).join("***").split(password).join("***").slice(-400)); process.exitCode = 1; }
  else console.log("Netlify has the address. All done.");
} catch (e: any) { console.log("Stopped:", e?.code ?? "", e?.message); process.exitCode = 1; }
finally { await Promise.all([root.end(), store?.end(), live?.end()]); }
