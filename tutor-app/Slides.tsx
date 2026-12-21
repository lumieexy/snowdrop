// Teacher slides: a full-screen presenter and a PowerPoint download for any lesson topic or lesson plan.
// The deck is built by slideDeck.ts from data the signed-in user's queries already returned; nothing leaves the browser.
import { Fragment, ReactNode, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Slide, runs, cleanSvg } from "./slideDeck";

// Site markup (**bold**, *italic*, ^{sup}, _{sub}) as React elements: text only, never HTML.
export function Fmt({ s }: { s?: string }) {
  if (!s) return null;
  return <>{runs(s).map((r, i) => {
    let n: ReactNode = r.text;
    if (r.sup) n = <sup>{n}</sup>;
    if (r.sub) n = <sub>{n}</sub>;
    if (r.i) n = <i>{n}</i>;
    if (r.b) n = <b>{n}</b>;
    return <Fragment key={i}>{n}</Fragment>;
  })}</>;
}

// Opening a tab can end full screen; keep the presenter (as a window-filling overlay) when that happens.
let toolOpening = false;
const openTool = (id: string) => { toolOpening = true; window.open("/#t/" + encodeURIComponent(id), "_blank", "noopener"); setTimeout(() => { toolOpening = false; }, 1500); };

const LETTERS = ["A", "B", "C", "D"];
type ToolGlobal = { tools?: Record<string, { name: string; mount: (el: HTMLElement) => void }>; motion?: (el: HTMLElement) => void };
const toolGlobal = () => (window as unknown as { TT?: ToolGlobal }).TT;

// A tool running inside a tool slide. Removing it on leaving the slide stops the tool (tools stop when they are off the page).
function ToolHost({ id }: { id: string }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = host.current;
    const TT = toolGlobal();
    const tool = TT?.tools?.[id];
    if (!el || !tool) return;
    const box = document.createElement("div");
    box.className = "sd-toolbox";
    el.append(box);
    tool.mount(box);
    TT?.motion?.(box);
    return () => { el.replaceChildren(); };
  }, [id]);
  return <div className="sd-keep sd-toolhost" ref={host} />;
}

// Four answer buttons. Once one is tapped the answers lock; right and wrong are shown by words and a mark, not colour alone.
function Choices({ s, chosen, onChoose }: { s: Slide; chosen?: number; onChoose: (i: number) => void }) {
  const done = chosen !== undefined;
  const right = s.correct ?? -1;
  return (
    <div className="sd-keep sd-choices-wrap">
      <div className="sd-choices">
        {(s.choices ?? []).map((c, i) => {
          const state = !done ? "" : i === right ? " sd-right" : chosen === i ? " sd-wrong" : " sd-other";
          const mark = !done ? "" : i === right ? "✓ Right answer" : chosen === i ? "✗ Your answer" : "";
          return (
            <button key={i} type="button" className={"sd-choice" + state} disabled={done} onClick={() => onChoose(i)}>
              <b>{LETTERS[i]}</b> <span><Fmt s={c} /></span>{mark ? <em>{mark}</em> : null}
            </button>
          );
        })}
      </div>
      <p className="sd-status" role="status">{done ? (chosen === right ? "Right." : "Not quite. The right answer is " + LETTERS[right] + ".") : ""}</p>
    </div>
  );
}

// True when the event came from inside a tool or an answer. Uses the event's path, because a tool may already have replaced the element that was pressed.
const inKeep = (e: Event) => e.composedPath().some((n) => n instanceof Element && n.classList.contains("sd-keep"));

// One slide, drawn at any size: every length is in container units of the 16:9 box.
function SlideFace({ s, n, total, revealed, thumb, chosen, onChoose, score }: { s: Slide; n: number; total: number; revealed: boolean; thumb?: boolean; chosen?: number; onChoose?: (i: number) => void; score?: { correct: number; total: number; again: () => void } }) {
  const big = s.kind === "title" || s.kind === "hook";
  const hasTool = !!(s.tool && toolGlobal()?.tools?.[s.tool]);
  return (
    <div className={"sd-slide sd-" + s.kind}>
      {big ? null : <header className="sd-band"><h2><Fmt s={s.title} /></h2>{s.sub ? <span className="sd-sub"><Fmt s={s.sub} /></span> : null}</header>}
      <div className={"sd-body" + (s.svg ? " sd-two" : "")}>
        <div className="sd-text">
          {s.kind === "title" ? <><h1><Fmt s={s.title} /></h1>{s.sub ? <p className="sd-lead"><Fmt s={s.sub} /></p> : null}</> : null}
          {s.kind === "hook" ? <><span className="sd-kicker"><Fmt s={s.title} /></span><p className="sd-hook"><Fmt s={s.body} /></p></> : null}
          {!big && s.question ? <p className="sd-q"><Fmt s={s.question} /></p> : null}
          {!big && s.body ? <p><Fmt s={s.body} /></p> : null}
          {s.bullets?.length ? (s.kind === "solution" ? <ol>{s.bullets.map((b, i) => <li key={i}><Fmt s={b} /></li>)}</ol> : <ul>{s.bullets.map((b, i) => <li key={i}><Fmt s={b} /></li>)}</ul>) : null}
          {s.kind === "answer" || s.kind === "solution" ? (s.answer ? <p className="sd-ans"><b>Answer:</b> <Fmt s={s.answer} /></p> : null) : null}
          {s.kind === "answer" && s.answers?.length ? <ul className="sd-marks">{s.answers.map((b, i) => <li key={i}><Fmt s={b} /></li>)}</ul> : null}
          {s.kind === "question" && s.answer ? (revealed ? <p className="sd-ans"><b>Answer:</b> <Fmt s={s.answer} /></p> : <p className="sd-hidden">Answer hidden</p>) : null}
          {s.tool && !thumb ? <button type="button" className="sd-open" onClick={(e) => { e.stopPropagation(); openTool(s.tool!); }}>Open tool ↗</button> : null}
          {s.choices && thumb ? <ol className="sd-thumb-choices">{s.choices.map((c, i) => <li key={i}><Fmt s={c} /></li>)}</ol> : null}
          {s.choices && !thumb && onChoose ? <Choices s={s} chosen={chosen} onChoose={onChoose} /> : null}
          {s.kind === "score" && score && !thumb ? <div className="sd-keep sd-score"><p className="sd-bigscore">{score.correct} correct out of {score.total}</p><button type="button" className="sd-open" onClick={score.again}>Try again</button></div> : null}
        </div>
        {s.kind === "tool" && hasTool && !thumb ? <ToolHost id={s.tool!} /> : s.svg ? <div className="sd-pic" dangerouslySetInnerHTML={{ __html: cleanSvg(s.svg) }} /> : null}
      </div>
      <img className="sd-logo" src="/favicon.svg" alt="" />
      <span className="sd-num">{n} / {total}</span>
    </div>
  );
}

type FsDoc = Document & { webkitFullscreenElement?: Element | null; webkitExitFullscreen?: () => void };
type FsEl = HTMLElement & { webkitRequestFullscreen?: () => void };
const fsEl = () => document.fullscreenElement ?? (document as FsDoc).webkitFullscreenElement ?? null;

export function Presenter({ slides, onClose }: { slides: Slide[]; onClose: () => void }) {
  const [i, setI] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [grid, setGrid] = useState(false);
  const [notes, setNotes] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const touch = useRef<number | null>(null);
  const close = useRef(onClose);
  close.current = onClose;
  const s = slides[i];
  const canReveal = s.kind === "question" && !!s.answer && !revealed;
  const go = (n: number) => { setI(Math.max(0, Math.min(slides.length - 1, n))); setRevealed(false); };
  const next = () => (canReveal ? setRevealed(true) : go(i + 1));
  const prev = () => go(i - 1);
  // Multiple choice: the first tap on an answer counts; answers stay when going back; Try again clears them.
  const [picked, setPicked] = useState<Record<number, number>>({});
  const choose = (n: number, c: number) => setPicked((p) => (p[n] === undefined ? { ...p, [n]: c } : p));
  const mcqIdx = slides.flatMap((x, n) => (x.choices ? [n] : []));
  const score = { correct: mcqIdx.filter((n) => picked[n] !== undefined && picked[n] === slides[n].correct).length, total: mcqIdx.length, again: () => { setPicked({}); go(mcqIdx[0] ?? 0); } };

  // Full screen when the browser allows it; otherwise the fixed overlay already fills the window (iPad).
  useEffect(() => {
    const el = root.current as FsEl | null;
    const req = (el?.requestFullscreen ?? el?.webkitRequestFullscreen) as ((this: HTMLElement) => unknown) | undefined;
    let was = false;
    const change = () => { if (fsEl()) was = true; else if (was && !toolOpening) close.current(); }; // Esc in real full screen never reaches keydown.
    document.addEventListener("fullscreenchange", change);
    document.addEventListener("webkitfullscreenchange", change);
    el?.focus(); // so Space and arrows never press the button that opened the slides
    try { if (req && el) void Promise.resolve(req.call(el)).catch(() => {}); } catch { /* stay as a window-filling overlay */ }
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("fullscreenchange", change);
      document.removeEventListener("webkitfullscreenchange", change);
      document.body.style.overflow = overflow;
      if (fsEl()) try { (document.exitFullscreen ?? (document as FsDoc).webkitExitFullscreen)?.call(document); } catch { /* already out */ }
    };
  }, []);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const k = e.key;
      if (k === "Escape") { e.preventDefault(); if (grid) setGrid(false); else onClose(); return; }
      if (grid) return;
      if (inKeep(e)) return; // keys in a tool or an answer do not turn the slide
      if (k === "ArrowRight" || k === "PageDown" || k === " " || k === "ArrowDown") { e.preventDefault(); next(); }
      else if (k === "ArrowLeft" || k === "PageUp" || k === "ArrowUp") { e.preventDefault(); prev(); }
      else if (k === "Home") { e.preventDefault(); go(0); }
      else if (k === "End") { e.preventDefault(); go(slides.length - 1); }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });

  return createPortal(
    <div className="sd-pres" ref={root} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Slides"
      onTouchStart={(e) => { touch.current = inKeep(e.nativeEvent) ? null : (e.touches[0]?.clientX ?? null); }}
      onTouchEnd={(e) => {
        const x = touch.current; touch.current = null;
        const dx = x === null ? 0 : (e.changedTouches[0]?.clientX ?? x) - x;
        if (!grid && Math.abs(dx) > 50) { if (dx < 0) next(); else prev(); }
      }}>
      {grid ? (
        <div className="sd-grid">
          {slides.map((x, n) => (
            <button key={n} type="button" className={n === i ? "on" : ""} aria-label={"Slide " + (n + 1) + ": " + x.title} onClick={() => { go(n); setGrid(false); }}>
              <SlideFace s={x} n={n + 1} total={slides.length} revealed={false} thumb />
            </button>
          ))}
        </div>
      ) : (
        <div className="sd-stage" onClick={(e) => { if (!inKeep(e.nativeEvent)) next(); }}>
          <SlideFace s={s} n={i + 1} total={slides.length} revealed={revealed} chosen={picked[i]} onChoose={(c) => choose(i, c)} score={s.kind === "score" ? score : undefined} />
        </div>
      )}
      {notes && !grid ? <div className="sd-notes" aria-live="polite">{s.notes ? s.notes.split("\n").map((l, n) => <p key={n}><Fmt s={l} /></p>) : <p>No notes for this slide.</p>}</div> : null}
      <nav className="sd-bar">
        <button type="button" onClick={prev} disabled={i === 0 || grid} aria-label="Previous slide">‹</button>
        {canReveal && !grid ? <button type="button" className="sd-reveal" onClick={() => setRevealed(true)}>Reveal answer</button> : null}
        <button type="button" onClick={next} disabled={(i === slides.length - 1 && !canReveal) || grid} aria-label="Next slide">›</button>
        <span className="sd-gap" />
        <button type="button" aria-pressed={notes} onClick={() => setNotes(!notes)}>Notes</button>
        <button type="button" aria-pressed={grid} onClick={() => setGrid(!grid)}>All slides</button>
        <button type="button" onClick={onClose}>Close</button>
      </nav>
    </div>,
    document.body,
  );
}

// ---- PowerPoint ----

// PowerPoint and Google Slides do not all show SVG, so lesson pictures go in as PNG.
function svgToPng(svg: string): Promise<{ data: string; w: number; h: number } | null> {
  return new Promise((done) => {
    const vb = svg.match(/viewBox\s*=\s*["']\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)/i);
    const w = vb ? Number(vb[1]) : 400, h = vb ? Number(vb[2]) : 300;
    // As an image, an SVG needs its namespace, and Firefox needs a size.
    let src = cleanSvg(svg);
    if (!/<svg[^>]*\sxmlns=/i.test(src)) src = src.replace(/<svg/i, '<svg xmlns="http://www.w3.org/2000/svg"');
    if (!/<svg[^>]*\swidth=/i.test(src)) src = src.replace(/<svg/i, '<svg width="' + w + '" height="' + h + '"');
    const url = URL.createObjectURL(new Blob([src], { type: "image/svg+xml" }));
    const img = new Image();
    img.onload = () => {
      const k = Math.max(1, 1200 / Math.max(w, h));
      const c = document.createElement("canvas");
      c.width = Math.round(w * k); c.height = Math.round(h * k);
      const g = c.getContext("2d");
      if (!g) { URL.revokeObjectURL(url); return done(null); }
      g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
      g.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      done({ data: c.toDataURL("image/png"), w, h });
    };
    img.onerror = () => { URL.revokeObjectURL(url); done(null); };
    img.src = url;
  });
}

type TextRun = { text: string; options?: Record<string, unknown> };
// One paragraph of site markup as pptxgenjs text runs. Paragraph options go on the first run only:
// pptxgenjs starts a new paragraph at every run that has `bullet`.
const para = (s: string, look: Record<string, unknown> = {}, paragraph: Record<string, unknown> = {}): TextRun[] => {
  const rs = runs(s);
  return rs.map((r, i) => ({ text: r.text, options: { ...look, ...(i ? {} : paragraph), bold: r.b || look.bold, italic: r.i, superscript: r.sup, subscript: r.sub, breakLine: i === rs.length - 1 } }));
};

const INK = "16181F", VIOLET = "5F3DC4", MUTED = "4B5163", SOFT = "F2F4F8", OK = "0B7A4B";
const HEAD = "Georgia", BODY = "Arial";

export async function downloadPptx(slides: Slide[], name: string) {
  const { default: PptxGenJS } = await import("pptxgenjs");
  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_16x9"; // 10 x 5.625 in
  pptx.title = name;
  for (const s of slides) {
    const sl = pptx.addSlide();
    sl.background = { color: "FFFFFF" };
    const big = s.kind === "title" || s.kind === "hook";
    sl.addShape("rect", { x: 0, y: 0, w: 10, h: 0.12, fill: { color: VIOLET }, line: { color: VIOLET } });
    if (s.kind === "title") {
      sl.addText(para(s.title), { x: 0.7, y: 1.5, w: 8.6, h: 1.6, fontFace: HEAD, fontSize: 40, color: INK, valign: "bottom" });
      if (s.sub) sl.addText(para(s.sub), { x: 0.7, y: 3.2, w: 8.6, h: 0.6, fontFace: BODY, fontSize: 18, color: VIOLET });
    } else if (s.kind === "hook") {
      sl.addText(para(s.title), { x: 0.7, y: 1.0, w: 8.6, h: 0.5, fontFace: BODY, fontSize: 14, bold: true, color: VIOLET });
      sl.addText(para(s.body ?? ""), { x: 0.7, y: 1.6, w: 8.6, h: 2.6, fontFace: HEAD, fontSize: 32, color: INK, valign: "top" });
    } else {
      sl.addShape("rect", { x: 0, y: 0.12, w: 10, h: 0.88, fill: { color: SOFT }, line: { color: SOFT } });
      sl.addText(para(s.title), { x: 0.5, y: 0.2, w: s.sub ? 7 : 9, h: 0.7, fontFace: HEAD, fontSize: 26, color: INK, valign: "middle" });
      if (s.sub) sl.addText(para(s.sub), { x: 7.5, y: 0.2, w: 2, h: 0.7, fontFace: BODY, fontSize: 14, color: VIOLET, align: "right", valign: "middle" });
    }
    if (!big) {
      const pic = s.svg ? await svgToPng(s.svg) : null;
      const tw = pic ? 5.2 : 9;
      const body: TextRun[] = [];
      if (s.question) body.push(...para(s.question, { fontSize: 22 }, { paraSpaceAfter: 10 }));
      (s.choices ?? []).forEach((c, k) => body.push(...para(LETTERS[k] + ". " + c, { fontSize: 20 }, { paraSpaceAfter: 4 })));
      if (s.kind === "score") body.push(...para("Score: ____ out of " + slides.filter((x) => x.choices).length, { fontSize: 24 }));
      if (s.body) body.push(...para(s.body, { fontSize: 20 }, { paraSpaceAfter: 10 }));
      for (const b of s.bullets ?? []) body.push(...para(b, { fontSize: 20 }, { bullet: s.kind === "solution" ? { type: "number" } : true, paraSpaceAfter: 6 }));
      if (s.answer && s.kind !== "question") body.push(...para("**Answer:** " + s.answer, { fontSize: 22, color: OK }, { paraSpaceBefore: 10 }));
      for (const b of s.kind === "answer" ? s.answers ?? [] : []) body.push(...para(b, { fontSize: 16, color: MUTED }, { bullet: true }));
      if (s.tool) body.push({ text: "Open the tool ↗", options: { fontSize: 22, color: VIOLET, hyperlink: { url: location.origin + "/#t/" + encodeURIComponent(s.tool) }, breakLine: true } });
      if (body.length) sl.addText(body, { x: 0.5, y: 1.2, w: tw, h: 3.8, fontFace: BODY, color: INK, valign: "top", fit: "shrink" });
      if (pic) { const k = Math.min(3.6 / pic.w, 3.8 / pic.h), w = pic.w * k, h = pic.h * k; sl.addImage({ data: pic.data, x: 5.9 + (3.6 - w) / 2, y: 1.2 + (3.8 - h) / 2, w, h }); }
    }
    sl.slideNumber = { x: 9.0, y: 5.15, w: 0.8, h: 0.35, fontFace: BODY, fontSize: 11, color: MUTED, align: "right" };
    sl.addText("Snowdrop Learning", { x: 0.4, y: 5.15, w: 3, h: 0.35, fontFace: BODY, fontSize: 10, color: MUTED });
    if (s.notes) sl.addNotes(s.notes);
  }
  await pptx.writeFile({ fileName: (name.replace(/[^\w\- ]+/g, "").trim() || "lesson") + ".pptx" });
}

// The two buttons on a topic or plan. The deck is built only when a button is pressed.
export function SlideButtons({ make, name }: { make: () => Slide[]; name: string }) {
  const [deck, setDeck] = useState<Slide[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <span className="sd-btns">
      <button type="button" onClick={() => setDeck(make())}>Slides</button>{" "}
      <button type="button" disabled={busy} onClick={async () => {
        setBusy(true); setError(null);
        try { await downloadPptx(make(), name); } catch { setError("Could not make the PowerPoint. Try again."); }
        setBusy(false);
      }}>{busy ? "Making PowerPoint…" : "Download PowerPoint"}</button>
      {error ? <span role="alert"> {error}</span> : null}
      {deck ? <Presenter slides={deck} onClose={() => setDeck(null)} /> : null}
    </span>
  );
}
