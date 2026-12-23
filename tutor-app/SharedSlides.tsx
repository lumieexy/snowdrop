// A read-only copy of a tutor's slides, opened from a link (#share/<token>). No sign-in. The server cleans the copy;
// this page only shows it. noindex keeps search engines from listing it.
import { useEffect, useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { Presenter } from "./Slides";
import type { Slide } from "./slideDeck";
import type { Stroke } from "./slideDraw";
// The slide styles as text, injected below. A normal import would move home-room.css out of home.css, which the toolkit page needs.
import homeCss from "./home-room.css?inline";

const MAX_TIMER = 2147483647; // the longest wait a timer accepts (about 24 days)

export function SharedSlides({ token }: { token: string }) {
  const view = useQuery(api.lessons.viewLink, { token });
  const [closed, setClosed] = useState(false);
  // The slide styles are in home-room.css, which only the toolkit page loads. This page loads them when it opens,
  // so the room's own styles and the toolkit page's file stay as they were. Until then it shows "Loading…".
  const [styled, setStyled] = useState(false);
  useEffect(() => {
    const el = document.createElement("style");
    el.textContent = homeCss;
    document.head.append(el);
    setStyled(true);
    return () => el.remove();
  }, []);
  // Queries are cached, so the server's answer can be older than the link's end. The page compares with the clock itself,
  // and a page left open is re-checked when the end time comes.
  const [now, setNow] = useState(Date.now);
  const expiresAt = view && !view.ended ? view.expiresAt : undefined;
  useEffect(() => {
    if (expiresAt === undefined) return;
    const t = setTimeout(() => setNow(Date.now()), Math.min(Math.max(expiresAt - Date.now(), 0), MAX_TIMER));
    return () => clearTimeout(t);
  }, [expiresAt]);
  useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex";
    document.head.append(meta);
    return () => meta.remove();
  }, []);
  if (!styled || view === undefined) return <p className="sd-shared-msg">Loading…</p>;
  if (view === null) return <p className="sd-shared-msg">This link is not valid.</p>;
  if (view.ended || (expiresAt !== undefined && now >= expiresAt)) return <p className="sd-shared-msg">This link has ended. Ask your tutor for a new one.</p>;
  // Close leaves a message on the page, not a blank screen. The page has no other place to go without a sign-in.
  if (closed) return <p className="sd-shared-msg">You can close this page now.</p>;
  document.title = view.title;
  return (
    <Presenter
      slides={view.slides as Slide[]}
      readOnly
      initialDrawings={view.drawings as { n: number; strokes: Stroke[] }[]}
      onClose={() => setClosed(true)}
    />
  );
}
