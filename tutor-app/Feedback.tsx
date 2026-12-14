// Feedback: a button in the toolkit footer that anyone can use, and the owner's list of what was sent.
import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";

const FACES = ["Very poor", "Poor", "Okay", "Good", "Excellent"];
const pageName = () => {
  const m = window.location.hash.match(/^#t\/([\w-]+)/);
  const t = m && (window as unknown as { TT?: { tools?: Record<string, { name: string }> } }).TT?.tools?.[m[1]];
  return t ? "Tool: " + t.name : "Toolkit home";
};

export function FeedbackButton() {
  const send = useMutation(api.feedback.send);
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [message, setMessage] = useState("");
  const [name, setName] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  if (!open) return <button type="button" className="fb-open" onClick={() => { setOpen(true); setState("idle"); }}>Send feedback</button>;
  if (state === "sent") return (
    <div className="fb-card" role="status"><b>Thank you!</b> Your feedback was sent.{" "}
      <button type="button" onClick={() => { setOpen(false); setRating(0); setMessage(""); }}>Close</button></div>
  );
  return (
    <form className="fb-card" onSubmit={async (e) => {
      e.preventDefault(); setError(null);
      if (!rating) { setError("Choose a rating."); return; }
      setState("sending");
      try { await send({ rating, message, name, page: pageName() }); setState("sent"); }
      catch (err) { setState("idle"); setError(err instanceof Error ? err.message.replace(/^.*Uncaught Error:\s*/, "").split("\n")[0] : "Could not send."); }
    }}>
      <h3>How is Snowdrop Learning?</h3>
      <p className="fb-page">About: {pageName()}</p>
      <div className="fb-stars" role="radiogroup" aria-label="Rating">
        {FACES.map((f, i) => (
          <button key={f} type="button" role="radio" aria-checked={rating === i + 1} aria-label={f} title={f} onClick={() => setRating(i + 1)} className={rating > i ? "on" : ""}>★</button>
        ))}
        <span>{rating ? FACES[rating - 1] : ""}</span>
      </div>
      <label>What worked, what didn't, or what should we add?<textarea rows={4} maxLength={2000} value={message} onChange={(e) => setMessage(e.target.value)} required /></label>
      <label>Your name (optional)<input maxLength={80} value={name} onChange={(e) => setName(e.target.value)} /></label>
      <div className="fb-row">
        <button type="submit" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Send feedback"}</button>
        <button type="button" onClick={() => setOpen(false)}>Cancel</button>
      </div>
      {error ? <p role="alert">{error}</p> : null}
    </form>
  );
}

export function OwnerFeedback() {
  const rows = useQuery(api.feedback.list);
  const remove = useMutation(api.feedback.remove);
  if (rows === undefined) return <p>Loading…</p>;
  const avg = rows.length ? rows.reduce((n, r) => n + r.rating, 0) / rows.length : 0;
  return (
    <section>
      <h2>Feedback</h2>
      <p>{rows.length ? `${rows.length} message${rows.length === 1 ? "" : "s"} · average ${avg.toFixed(1)} of 5` : "No feedback yet. Visitors send it with the Send feedback button at the bottom of the toolkit page."}</p>
      <ul className="fb-list">
        {rows.map((r) => (
          <li key={r._id}>
            <div><b>{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</b> <small>{new Date(r._creationTime).toLocaleString()} · {r.role} · {r.page}{r.name ? " · " + r.name : ""}</small></div>
            <p>{r.message}</p>
            <button type="button" onClick={() => { if (confirm("Delete this feedback?")) void remove({ id: r._id }); }}>Delete</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
