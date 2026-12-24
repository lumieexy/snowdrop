// Makes the slide PDF in the browser. Each slide is mounted in a fixed 16:9 stage with the presenter's own slide component
// (mountFace in Slides.tsx), then the browser's layout is measured and copied to a canvas. This file sets no layout:
// every size and position comes from the DOM, so the page matches the slide on screen.
import type { Slide } from "./slideDeck";
import { paintStrokes, Stroke } from "./slideDraw";
import { PAGE, PdfPage, STAGE, STROKE_REF_H, makePdf } from "./slidePdf";

export type Mount = (host: HTMLElement, s: Slide, n: number, total: number) => () => void;

type Glyph = { c: string; x: number };
type Line = { glyphs: Glyph[]; y: number; h: number };
type Op =
  | { k: "clip"; w: number; h: number }
  | { k: "fill"; x: number; y: number; w: number; h: number; r: number; color: string }
  | { k: "frame"; x: number; y: number; w: number; h: number; r: number; color: string; sw: number }
  | { k: "text"; lines: Line[]; font: string; color: string; ls: string }
  | { k: "mark"; t: string; x: number; y: number; h: number; font: string; color: string }
  | { k: "pic"; x: number; y: number; w: number; h: number; src: string };
type RoundCtx = CanvasRenderingContext2D & { letterSpacing?: string; roundRect?: (x: number, y: number, w: number, h: number, r: number) => void };

// Left out of the PDF: right-answer marks (a question is mounted unrevealed, so it has no answer text; a solution keeps its own), the "Answer hidden" line, the Open tool button, the score screen, and a choice's status.
const SKIP = ".sd-marks, .sd-hidden, .sd-open, .sd-score, .sd-status";
// Written into a picture's copy, so it draws the same without the page's stylesheet.
const COPY = ["fill", "stroke", "stroke-width", "stroke-dasharray", "stroke-linecap", "stroke-linejoin", "opacity", "font-family", "font-size", "font-weight", "marker-start", "marker-mid", "marker-end"];
const hasBg = (c: string) => c !== "transparent" && !/^rgba\(\s*0,\s*0,\s*0,\s*0\s*\)$/.test(c);

function svgSource(svg: SVGSVGElement, w: number, h: number): string {
  const copy = svg.cloneNode(true) as SVGSVGElement;
  const live: Element[] = [svg, ...Array.from(svg.querySelectorAll("*"))];
  const made: Element[] = [copy, ...Array.from(copy.querySelectorAll("*"))];
  live.forEach((el, i) => {
    const cs = getComputedStyle(el);
    for (const p of COPY) { const v = cs.getPropertyValue(p); if (v) made[i].setAttribute(p, v); }
  });
  copy.setAttribute("width", String(w));
  copy.setAttribute("height", String(h));
  copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(copy));
}

// Each character's own box, so the glyphs sit where the browser put them, and lines break where it did.
function textOps(node: Text, cs: CSSStyleDeclaration, o: DOMRect, ops: Op[]): void {
  const range = document.createRange();
  const lines: Line[] = [];
  let cur: Line | null = null;
  for (let i = 0; i < node.data.length; i++) {
    range.setStart(node, i);
    range.setEnd(node, i + 1);
    const rc = range.getClientRects()[0];
    if (!rc || rc.width === 0) continue;
    const g = { c: cs.textTransform === "uppercase" ? node.data[i].toUpperCase() : node.data[i], x: rc.left - o.left };
    if (cur && Math.abs(rc.top - o.top - cur.y) < cur.h / 2) cur.glyphs.push(g);
    else {
      if (cur) lines.push(cur);
      cur = { glyphs: [g], y: rc.top - o.top, h: rc.height };
    }
  }
  if (cur) lines.push(cur);
  if (lines.length) ops.push({ k: "text", lines, font: [cs.fontStyle, cs.fontWeight, cs.fontSize, cs.fontFamily].join(" "), color: cs.color, ls: cs.letterSpacing });
}

// Walks the laid-out slide: boxes first, then pictures and text, in document order (the order the slide paints in).
function walk(el: Element, o: DOMRect, ops: Op[]): void {
  if (el.matches(SKIP)) return;
  const cs = getComputedStyle(el);
  if (cs.display === "none" || cs.visibility === "hidden") return;
  const r = el.getBoundingClientRect();
  const x = r.left - o.left, y = r.top - o.top, w = r.width, h = r.height;
  if (w > 0 && h > 0) {
    const rad = parseFloat(cs.borderTopLeftRadius) || 0;
    if (hasBg(cs.backgroundColor)) ops.push({ k: "fill", x, y, w, h, r: rad, color: cs.backgroundColor });
    const bw = parseFloat(cs.borderTopWidth) || 0;
    if (bw > 0 && cs.borderTopStyle !== "none") ops.push({ k: "frame", x: x + bw / 2, y: y + bw / 2, w: w - bw, h: h - bw, r: Math.max(0, rad - bw / 2), color: cs.borderTopColor, sw: bw });
  }
  if (el instanceof SVGSVGElement) { ops.push({ k: "pic", x, y, w, h, src: svgSource(el, w, h) }); return; }
  if (el instanceof HTMLImageElement) { ops.push({ k: "pic", x, y, w, h, src: el.currentSrc || el.src }); return; }
  if (el.tagName === "LI") {
    // A list number or bullet sits just left of the item's first line.
    const list = el.parentElement;
    const n = Array.from(list?.children ?? []).filter((c) => c.tagName === "LI").indexOf(el) + 1;
    const first = document.createRange();
    first.selectNodeContents(el);
    const rc = first.getClientRects()[0];
    const mk = getComputedStyle(el, "::marker");
    if (rc) ops.push({ k: "mark", t: list?.tagName === "OL" ? n + "." : "•", x: rc.left - o.left, y: rc.top - o.top, h: rc.height, font: [cs.fontStyle, mk.fontWeight || cs.fontWeight, cs.fontSize, cs.fontFamily].join(" "), color: mk.color || cs.color });
  }
  for (const node of Array.from(el.childNodes)) {
    if (node.nodeType === Node.TEXT_NODE) textOps(node as Text, getComputedStyle(el), o, ops);
    else if (node instanceof Element) walk(node, o, ops);
  }
}

const pictures = new Map<string, Promise<HTMLImageElement | null>>();
function picture(src: string): Promise<HTMLImageElement | null> {
  let p = pictures.get(src);
  if (!p) {
    const img = new Image();
    img.src = src;
    p = img.decode().then(() => img, () => null);
    pictures.set(src, p);
  }
  return p;
}

function boxPath(c: RoundCtx, x: number, y: number, w: number, h: number, r: number): void {
  c.beginPath();
  if (r > 0 && c.roundRect) c.roundRect(x, y, w, h, r);
  else c.rect(x, y, w, h);
}

function setText(c: RoundCtx, font: string, color: string, ls: string, align: CanvasTextAlign): void {
  c.font = font;
  c.fillStyle = color;
  c.textBaseline = "middle";
  c.textAlign = align;
  if ("letterSpacing" in c) c.letterSpacing = ls === "normal" ? "0px" : ls;
}

async function paintOps(ctx: CanvasRenderingContext2D, ops: Op[]): Promise<void> {
  const c = ctx as RoundCtx;
  for (const op of ops) {
    if (op.k === "clip") { ctx.beginPath(); ctx.rect(0, 0, op.w, op.h); ctx.clip(); }
    else if (op.k === "fill") { boxPath(c, op.x, op.y, op.w, op.h, op.r); ctx.fillStyle = op.color; ctx.fill(); }
    else if (op.k === "frame") { boxPath(c, op.x, op.y, op.w, op.h, op.r); ctx.strokeStyle = op.color; ctx.lineWidth = op.sw; ctx.stroke(); }
    else if (op.k === "text") {
      setText(c, op.font, op.color, op.ls, "left");
      for (const line of op.lines) for (const g of line.glyphs) ctx.fillText(g.c, g.x, line.y + line.h / 2);
    } else if (op.k === "mark") {
      setText(c, op.font, op.color, "normal", "right");
      ctx.fillText(op.t, op.x - ctx.measureText(" ").width, op.y + op.h / 2);
    } else {
      const img = await picture(op.src);
      if (img) ctx.drawImage(img, op.x, op.y, op.w, op.h);
    }
  }
}

const frame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));
const jpegOf = (c: HTMLCanvasElement) => new Promise<Uint8Array>((resolve, reject) =>
  c.toBlob((b) => (b ? b.arrayBuffer().then((buf) => resolve(new Uint8Array(buf))) : reject(new Error("no image"))), "image/jpeg", 0.9));

// The PDF for a deck. `strokesOf` gives the strokes on a slide, drawn or not yet saved. A score slide is left out unless it has a drawing.
export async function deckPdf(slides: Slide[], strokesOf: (n: number) => Stroke[], mount: Mount): Promise<Uint8Array> {
  pictures.clear();
  const k = PAGE.w / STAGE.w;
  const page = document.createElement("canvas"), over = document.createElement("canvas");
  page.width = PAGE.w; page.height = PAGE.h; over.width = PAGE.w; over.height = PAGE.h;
  const ctx = page.getContext("2d")!, octx = over.getContext("2d")!;
  // Off screen, at the stage's own size; the same fixed layout the presenter uses for slides with drawings.
  const host = document.createElement("div");
  host.className = "sd-stage";
  host.dataset.fixed = "true";
  host.style.cssText = "position:fixed;top:0;left:-" + STAGE.w + "px;width:" + STAGE.w + "px;height:" + STAGE.h + "px;padding:0;overflow:hidden;background:#fff";
  document.body.append(host);
  const pages: PdfPage[] = [];
  try {
    for (let n = 0; n < slides.length; n++) {
      const s = slides[n], st = strokesOf(n);
      if (s.kind === "score" && !st.length) continue;
      host.replaceChildren();
      const unmount = mount(host, s, n + 1, slides.length);
      try {
        await document.fonts.ready;
        await frame();
        const el = host.querySelector(".sd-slide");
        if (!el) throw new Error("no slide");
        const box = el.getBoundingClientRect();
        const ops: Op[] = [{ k: "clip", w: box.width, h: box.height }];
        walk(el, box, ops);
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, PAGE.w, PAGE.h);
        ctx.setTransform(k, 0, 0, k, 0, 0);
        ctx.save();
        await paintOps(ctx, ops);
        ctx.restore();
        if (st.length) {
          octx.setTransform(k, 0, 0, k, 0, 0);
          octx.clearRect(0, 0, STAGE.w, STAGE.h);
          paintStrokes(octx, st, STAGE.w, STAGE.h, STAGE.h / STROKE_REF_H);
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.drawImage(over, 0, 0);
        }
        pages.push({ jpeg: await jpegOf(page), w: PAGE.w, h: PAGE.h });
      } finally {
        unmount();
      }
      await new Promise((r) => setTimeout(r, 0)); // keep the page responsive between slides
    }
    if (!pages.length) throw new Error("no slides");
    return makePdf(pages);
  } finally {
    host.remove();
    page.width = 0; over.width = 0; // free the canvases
    pictures.clear();
  }
}
