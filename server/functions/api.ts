import { handle } from "../http";
import { tidbStore } from "../tidb";

let store: ReturnType<typeof tidbStore> | undefined;
export default async (req: Request) => {
  try {
    if (!process.env.TIDB_URL) throw new Error("TIDB_URL is not set");
    return await handle(req, (store ??= tidbStore(process.env.TIDB_URL)));
  } catch (e: any) {
    console.error("api", e?.code ?? "", e?.message);
    return new Response('{"error":"Server Error"}', { status: 500, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
  }
};
export const config = { path: ["/api/fn", "/api/hit"], region: "sin" };
