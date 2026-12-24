import { hidden } from "./ask";
import { readSite, sendLessons } from "./content";
import { tidbStore } from "./tidb";
const [dir, go] = process.argv.slice(2);
const store = tidbStore(process.env.TIDB_URL ?? (await hidden(new URL("address.txt", import.meta.url))));
try {
  const site = readSite(dir);
  console.log(go === "go" ? "sent" : "would send", await sendLessons(store, site, go === "go"));
  if (go === "go") console.log("left to send after checking again", await sendLessons(store, site, false));
} catch (e: any) { console.log("Stopped:", e?.code ?? "", e?.message); process.exitCode = 1; }
finally { await store.end(); }
