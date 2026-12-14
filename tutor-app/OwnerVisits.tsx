// Owner tab: how often each page of the public site was opened. Counts only; nothing about who visited.
import { useState } from "react";
import { useQuery } from "convex/react";
import { makeFunctionReference } from "convex/server";

type Days = 7 | 30 | 90;
type Summary = { total: number; pages: { page: string; total: number }[]; days: { day: string; total: number }[] };
// Typed by hand so this builds before `convex deploy` regenerates _generated/api; same as api.visits.summary.
const summaryRef = makeFunctionReference<"query", { days: Days }, Summary>("visits:summary");

const BAR = "#9FE3C4";
const label = (page: string) => (page === "home" ? "Home page" : page);
const short = (day: string) => new Date(day + "T00:00:00").toLocaleDateString("en-SG", { day: "numeric", month: "short" });

export default function OwnerVisits() {
  const [days, setDays] = useState<Days>(30);
  const data = useQuery(summaryRef, { days });
  const top = data?.pages.slice(0, 20) ?? [];
  const pageMax = Math.max(1, ...top.map((p) => p.total));
  const busiest = Math.max(0, ...(data?.days ?? []).map((d) => d.total));
  const dayMax = Math.max(1, busiest);
  return (
    <section>
      <h2>Visits</h2>
      <p>
        Show the last{" "}
        {([7, 30, 90] as Days[]).map((d) => (
          <button key={d} type="button" aria-pressed={days === d} onClick={() => setDays(d)} style={{ marginRight: 6, fontWeight: days === d ? 700 : 400 }}>
            {d} days
          </button>
        ))}
      </p>
      {data === undefined ? <p>Loading…</p> : (
        <>
          <p>
            <b>{data.total.toLocaleString("en-SG")}</b> visit{data.total === 1 ? "" : "s"} in the last {days} days. Each page counts once per browser tab, with no cookies and nothing about the visitor.
          </p>
          <h3>Visits per day</h3>
          <div role="img" aria-label={`Visits per day over the last ${days} days`} style={{ display: "flex", alignItems: "flex-end", gap: days > 30 ? 1 : 3, height: 120, borderBottom: "1px solid currentColor", opacity: 0.9 }}>
            {data.days.map((d) => (
              <div key={d.day} title={`${short(d.day)}: ${d.total}`} style={{ flex: 1, height: `${(d.total / dayMax) * 100}%`, minHeight: d.total ? 2 : 0, background: BAR, borderRadius: "2px 2px 0 0" }} />
            ))}
          </div>
          <p style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85em", marginTop: 4 }}>
            <span>{short(data.days[0].day)}</span><span>Busiest day: {busiest}</span><span>{short(data.days[data.days.length - 1].day)}</span>
          </p>
          <h3>Most opened pages</h3>
          {top.length === 0 ? <p>No visits yet.</p> : (
            <ol style={{ listStyle: "none", padding: 0 }}>
              {top.map((p) => (
                <li key={p.page} style={{ display: "grid", gridTemplateColumns: "minmax(8em, 14em) 1fr 4em", gap: 8, alignItems: "center", margin: "4px 0" }}>
                  <span>{label(p.page)}</span>
                  <span style={{ height: 12, width: `${(p.total / pageMax) * 100}%`, minWidth: 2, background: BAR, borderRadius: 3 }} />
                  <span style={{ textAlign: "right" }}>{p.total.toLocaleString("en-SG")}</span>
                </li>
              ))}
            </ol>
          )}
        </>
      )}
    </section>
  );
}
