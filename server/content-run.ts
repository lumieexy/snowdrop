import { hidden } from "./ask";
import { readSite, sendLessons } from "./content";
import { tidbStore } from "./tidb";
const [dir, go] = process.argv.slice(2);
const address = new URL(process.env.TIDB_URL ?? (await hidden(new URL("address.txt", import.meta.url))));
address.pathname = "/snowdrop"; address.search = ""; // address.txt opens on TiDB's own database
const store = tidbStore(address.href);
try {
  const site = readSite(dir);
  console.log(go === "go" ? "sent" : "would send", await sendLessons(store, site, go === "go"));
  if (go === "go") console.log("left to send after checking again", await sendLessons(store, site, false));
} catch (e: any) { console.log("Stopped:", e?.code ?? "", e?.message); process.exitCode = e?.errno === 1045 ? 3 : 1; } // 3: TiDB did not take the password
finally { await store.end(); }
