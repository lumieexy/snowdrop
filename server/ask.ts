// Asks for the TiDB password without showing it. The rest of the address is in dist-api/address.txt (not in GitHub).
import { readFileSync } from "node:fs";
export const hidden = (file: string | URL) => new Promise<string>((done) => {
  process.stdout.write("\n\n   PASTE YOUR TIDB PASSWORD HERE, THEN PRESS ENTER\n   (nothing shows when you paste)\n\n   > ");
  let s = "";
  process.stdin.setRawMode?.(true);
  process.stdin.setEncoding("utf8").on("data", (d: string) => {
    for (const ch of d) {
      if (ch === "\u0003") process.exit(1);
      if (ch === "\r" || ch === "\n") {
        s = s.trim();
        if (!s) continue;
        process.stdin.setRawMode?.(false); process.stdin.pause();
        console.log("got it, checking...\n");
        if (s.startsWith("mysql://")) return done(s);
        const url = new URL(readFileSync(file, "utf8").trim());
        url.password = encodeURIComponent(s);
        return done(url.href);
      }
      s = ch === "\u007f" || ch === "\b" ? s.slice(0, -1) : s + ch;
    }
  });
});
