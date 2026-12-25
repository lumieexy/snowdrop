// Run on the owner's PC through dist-api/backup.ps1 and owner-password.ps1.
//   node dist-api/pc.mjs backup <folder>       node dist-api/pc.mjs owner   (new password in SNOW_NEW)
import { hidden } from "./ask";
import { backup, newOwnerPassword } from "./pc";
import { tidbStore } from "./tidb";
const [what, dir] = process.argv.slice(2);
const address = new URL(await hidden(new URL("address.txt", import.meta.url)));
address.pathname = "/snowdrop"; address.search = "";
const store = tidbStore(address.href);
try {
  if (what === "backup") console.log("saved and checked", await backup(store, dir));
  else if (what === "owner") console.log("changed for", await newOwnerPassword(store, process.env.SNOW_NEW ?? ""));
  else throw new Error("backup or owner?");
} catch (e: any) { console.log("Stopped:", e?.code ?? "", e?.data ?? e?.message); process.exitCode = e?.errno === 1045 ? 3 : 1; } // 3: TiDB did not take the password
finally { await store.end(); }
