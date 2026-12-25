// Drawing rules (formerly drawRules.ts): plain data, checked here, never HTML.
export const STROKE_KINDS = ["pen", "dots", "line", "dline", "arrow", "hl", "erase"];
const COLOUR_SET = new Set([
  "ink", "#16181f", "#6b7280", "#c81e1e", "#ea580c", "#8a4b16", "#15803d", "#0891b2", "#1d4ed8", "#7c3aed", "#db2777",
  "#facc15", "#4ade80", "#38bdf8", "#f472b6", "#fb923c", "#c084fc",
]);
export const SLIDE_LIMIT = 150;
export const STROKES_PER_SLIDE = 400;
export const POINTS_PER_STROKE = 2000;
export const POINTS_TOTAL = 100000;
// A Convex row holds at most 1 MiB; these limits stay under that, counted in UTF-8 bytes.
export const ROW_BYTES = 800000;

type Stroke = { k: string; c: string; p: unknown };

// Returns the problem in plain words, or null when the drawings are fine. Points are fractions of the slide.
export function drawingsProblem(slides: unknown): string | null {
  const bad = "The drawings could not be read. Try again.";
  if (!Array.isArray(slides) || slides.length > SLIDE_LIMIT) return bad;
  let points = 0;
  const seen = new Set<number>();
  for (const s of slides as unknown[]) {
    if (!s || typeof s !== "object") return bad;
    const { n, strokes } = s as { n: unknown; strokes: unknown };
    if (!Number.isInteger(n) || (n as number) < 0 || (n as number) >= SLIDE_LIMIT || seen.has(n as number)) return bad;
    seen.add(n as number);
    if (!Array.isArray(strokes) || strokes.length > STROKES_PER_SLIDE) return "A slide has too many lines to save.";
    for (const st of strokes as Stroke[]) {
      if (!st || typeof st !== "object") return bad;
      if (!STROKE_KINDS.includes(st.k) || !COLOUR_SET.has(st.c)) return bad;
      if (!Array.isArray(st.p) || st.p.length < 1 || st.p.length > POINTS_PER_STROKE) return "A line has too many points to save.";
      for (const q of st.p as unknown[]) {
        if (!Array.isArray(q) || q.length !== 2 || !q.every((x) => typeof x === "number" && Number.isFinite(x) && x >= -1 && x <= 2)) return bad;
      }
      points += st.p.length;
    }
  }
  if (points > POINTS_TOTAL) return "The drawings are too big to save.";
  if (new TextEncoder().encode(JSON.stringify(slides)).length > ROW_BYTES) return "The drawings are too big to save.";
  return null;
}

// Rebuilds the drawings with only the known fields. Call after drawingsProblem returns null.
export function cleanDrawings(slides: { n: number; strokes: Stroke[] }[]) {
  return slides
    .filter((s) => s.strokes.length)
    .map((s) => ({
      n: s.n,
      strokes: s.strokes.map((st) => ({ k: st.k, c: st.c, p: (st.p as number[][]).map(([x, y]) => [x, y]) })),
    }));
}

// Read-only shared slides: the token, the 30-day life, the server-side clean-up and the access check. Pure, so checks/shares.js can run it.
export const LINK_MS = 30 * 24 * 60 * 60 * 1000; // a link stops working after 30 days
export const DAY_MS = 24 * 60 * 60 * 1000;
export const LINKS_PER_DAY = 30; // links one tutor may make in 24 hours
export const SHARE_SLIDES = 150;
const TOKEN_BYTES = 20; // 160 bits: far above the 128 bits asked for

// A random token made on the server. The link carries nothing else: no name, no lesson id.
export function newToken(): string {
  const b = new Uint8Array(TOKEN_BYTES);
  crypto.getRandomValues(b);
  let s = "";
  for (const x of b) s += String.fromCharCode(x);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

// A link is live until it is turned off or 30 days have passed.
export function linkState(row: { expiresAt: number; endedAt?: number }, now: number): "live" | "ended" {
  return row.endedAt !== undefined || now >= row.expiresAt ? "ended" : "live";
}

// Only lesson topics can be shared. A lesson plan's steps and notes are never shared.
// Owner: any lesson. Tutor: a topic their course grant covers, or a plan they wrote or the owner shared with them.
export function canOpenLesson(
  me: { id: string; role: string },
  src: { kind: "plan"; tutorId: string; granted: boolean } | { kind: "topic"; granted: boolean },
): boolean {
  if (me.role === "owner") return true;
  if (me.role !== "tutor") return false;
  if (src.kind === "plan") return src.tutorId === me.id || src.granted;
  return src.granted;
}

const KINDS = ["title", "hook", "list", "learn", "words", "example", "solution", "question", "answer", "tool", "summary"];
const txt = (x: unknown, max: number): string | undefined => (typeof x === "string" ? x.slice(0, max) : undefined);
const list = (x: unknown, max: number, each: number): string[] | undefined =>
  Array.isArray(x) && x.every((s) => typeof s === "string") ? (x as string[]).slice(0, max).map((s) => s.slice(0, each)) : undefined;

// Turns what the page sent into the copy that is stored and shown. Notes, the correct answer of a question still hidden,
// the tool's id and anything not on this list are dropped here, whatever the page sent.
export function cleanSlides(input: unknown): { slides?: Record<string, unknown>[]; problem?: string } {
  if (!Array.isArray(input) || input.length < 1 || input.length > SHARE_SLIDES) return { problem: "This lesson has no slides to share." };
  const out: Record<string, unknown>[] = [];
  for (const raw of input as unknown[]) {
    if (!raw || typeof raw !== "object") return { problem: "The slides could not be read. Try again." };
    const s = raw as Record<string, unknown>;
    if (typeof s.kind !== "string" || !KINDS.includes(s.kind)) return { problem: "The slides could not be read. Try again." };
    const title = txt(s.title, 300) ?? "";
    // A tool slide shows its name only.
    if (s.kind === "tool") { out.push({ kind: "tool", title }); continue; }
    const o: Record<string, unknown> = { kind: s.kind, title };
    const sub = txt(s.sub, 300); if (sub) o.sub = sub;
    const body = txt(s.body, 3000); if (body) o.body = body;
    const q = txt(s.question, 2000); if (q) o.question = q;
    const bullets = list(s.bullets, 40, 600); if (bullets?.length) o.bullets = bullets;
    if (s.numbered === true) o.numbered = true;
    const choices = list(s.choices, 4, 600); if (choices?.length === 4) o.choices = choices;
    // A question keeps its answer back: the presenter shows it only when the tutor reveals it.
    if (s.kind === "answer" || s.kind === "solution") {
      const answer = txt(s.answer, 2000); if (answer) o.answer = answer;
      const answers = list(s.answers, 40, 600); if (answers?.length) o.answers = answers;
    }
    // A picture passes only the allowlist in svgAllow.ts (drawing parts and checked attributes). Otherwise it is not shown.
    const pic = keepSvg(s.svg); if (pic) o.svg = pic;
    out.push(o);
  }
  return { slides: out };
}

// The slide numbers a share includes: all of them by default. Returns them in order, or null when the list is not right.
export function pickSlides(include: unknown, total: number): number[] | null {
  const all = Array.from({ length: total }, (_, i) => i);
  if (include === undefined) return total >= 1 && total <= SHARE_SLIDES ? all : null;
  if (!Array.isArray(include) || include.length < 1 || include.length > SHARE_SLIDES) return null;
  const set = new Set<number>();
  for (const n of include) {
    if (!Number.isInteger(n) || n < 0 || n >= total) return null;
    set.add(n as number);
  }
  return [...set].sort((a, b) => a - b);
}

// Tool names come from the page, but only for tools this topic lists, and only plain short text.
export function toolNamesFor(input: unknown, toolIds: string[]): Record<string, string> {
  const out: Record<string, string> = {};
  if (!input || typeof input !== "object") return out;
  for (const id of toolIds.slice(0, 40)) {
    const n = (input as Record<string, unknown>)[id];
    if (typeof n === "string" && /^[A-Za-z0-9 ()'.,:&-]{1,60}$/.test(n)) out[id] = n;
  }
  return out;
}

// ---- Pictures: the allowlist that keeps drawing parts only (used by cleanSlides and exported for checks). ----
const TAGS = new Set(["g", "path", "rect", "circle", "ellipse", "line", "polyline", "polygon", "text", "tspan", "defs", "marker", "linearGradient", "radialGradient", "stop", "pattern"]);
const TEXT_TAGS = new Set(["text", "tspan"]);
// Elements whose id a picture may refer to: a marker from marker-start/mid/end; a gradient or pattern from fill and stroke.
const ID_TAGS = new Set(["marker", "linearGradient", "radialGradient", "pattern"]);
const MARKER_PROPS = new Set(["marker-start", "marker-mid", "marker-end"]);
const PAINT_PROPS = new Set(["fill", "stroke"]);
// The only properties a <style> rule may set. Each one is also an attribute, checked the same way.
const STYLE_PROPS = new Set(["font-size", "font-weight", "font-family", "font-style", "fill", "stroke", "stroke-width", "stroke-dasharray", "stroke-dashoffset", "stroke-linecap", "stroke-linejoin", "text-anchor", "dominant-baseline", "baseline-shift", "opacity", "fill-opacity", "stroke-opacity", "fill-rule", "paint-order"]);
const ID = /^[A-Za-z][\w-]{0,40}$/;
const COLOUR = /^(none|currentColor|#[0-9a-fA-F]{3,8}|[a-zA-Z]{3,24}|rgb\(\s*[\d.,%\s]+\))$/;
const NUM = /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?(px|%|em)?$/i;
const LIST = /^[-+0-9.eEMmLlHhVvCcSsQqTtAaZz,\s]*$/;
const TRANSFORM = /^((matrix|translate|scale|rotate)\([-+0-9.eE,\s]*\)\s*)+$/;
const UNITS = /^(userSpaceOnUse|objectBoundingBox)$/;
const VALID: Record<string, RegExp | ((v: string) => boolean)> = {
  viewBox: /^[-+]?[\d.]+([\s,]+[-+]?[\d.]+){3}$/,
  width: NUM, height: NUM, x: NUM, y: NUM, x1: NUM, x2: NUM, y1: NUM, y2: NUM, cx: NUM, cy: NUM, r: NUM, rx: NUM, ry: NUM,
  dx: NUM, dy: NUM, "stroke-width": NUM, opacity: NUM, "fill-opacity": NUM, "stroke-opacity": NUM, "font-size": NUM,
  d: (v) => v.length <= 3000 && LIST.test(v),
  points: (v) => v.length <= 3000 && LIST.test(v),
  fill: COLOUR, stroke: COLOUR,
  "stroke-dasharray": /^[-+0-9.,\s%]{1,60}$/,
  "stroke-linecap": /^(butt|round|square)$/,
  "stroke-linejoin": /^(miter|round|bevel)$/,
  transform: TRANSFORM,
  "font-family": /^[A-Za-z0-9 ,'-]{1,80}$/,
  "font-weight": /^(normal|bold|[1-9]00)$/,
  "font-style": /^(normal|italic)$/,
  "text-anchor": /^(start|middle|end)$/,
  "dominant-baseline": /^(auto|middle|central|hanging|alphabetic|baseline|text-before-edge|text-after-edge)$/,
  preserveAspectRatio: /^[A-Za-z0-9 ]{1,40}$/,
  xmlns: /^http:\/\/www\.w3\.org\/2000\/svg$/,
  refX: NUM, refY: NUM, markerWidth: NUM, markerHeight: NUM,
  markerUnits: /^(strokeWidth|userSpaceOnUse)$/,
  orient: /^(auto|auto-start-reverse|[-+]?[\d.]+(deg|rad|grad|turn)?)$/,
  "stroke-dashoffset": NUM,
  "fill-rule": /^(nonzero|evenodd)$/,
  "paint-order": /^[a-z ]{1,60}$/,
  "baseline-shift": /^(sub|super|baseline|-?[\d.]+(px|em|%)?)$/,
  role: /^[A-Za-z-]{1,30}$/,
  // Escaped on output, so any text is safe; the length is capped.
  "aria-label": (v) => v.length <= 200,
  fx: NUM, fy: NUM, gradientUnits: UNITS, patternUnits: UNITS, patternContentUnits: UNITS,
  gradientTransform: TRANSFORM, patternTransform: TRANSFORM,
  offset: /^[\d.]+%?$/, "stop-color": COLOUR, "stop-opacity": NUM,
};
const TAG = /<([A-Za-z][\w-]*)((?:\s+[A-Za-z_:][-\w:.]*(?:\s*=\s*(?:"[^"<]*"|'[^'<]*'))?)*)\s*(\/?)>/y;
const CLOSE = /<\/([A-Za-z][\w-]*)\s*>/y;
const COMMENT = /<!--[\s\S]*?-->/y;
// A "<" that does not start a tag is text, as in HTML ("P(Z < 1)"); it is escaped on output.
const TEXT = /(?:[^<]|<(?![A-Za-z\/!?]))+/y;
const ATTR = /\s+([A-Za-z_:][-\w:.]*)(?:\s*=\s*(?:"([^"<]*)"|'([^'<]*)'))?/g;
const ENTITY_OK = /&(?!(?:#x[0-9a-fA-F]+|#[0-9]+|amp|lt|gt|quot|apos);)/;

// Decodes the five XML entities and numeric references. Any other "&" makes the picture unreadable.
function decode(s: string): string | null {
  if (ENTITY_OK.test(s)) return null;
  return s.replace(/&(#x[0-9a-fA-F]+|#[0-9]+|amp|lt|gt|quot|apos);/g, (_, e: string) => {
    if (e[0] === "#") return String.fromCodePoint(e[1] === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
    return ({ amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" } as Record<string, string>)[e];
  });
}
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// The ids of the elements matched by one tag pattern (only well-formed ids count).
function idsOf(input: string, tag: RegExp): Set<string> {
  const ids = new Set<string>();
  for (const t of input.match(tag) ?? []) {
    const m = t.match(/\sid\s*=\s*(?:"([^"]*)"|'([^']*)')/);
    const id = m ? (m[1] ?? m[2]) : undefined;
    if (id !== undefined && ID.test(id)) ids.add(id);
  }
  return ids;
}

// The simple rules of the picture's <style> blocks: "tag" or ".class" selectors (comma lists allowed), with properties from
// STYLE_PROPS whose values pass the same check as attributes. Anything else is ignored: other selectors, url(), unknown properties.
type StyleRule = { sel: string; cls: boolean; prop: string; val: string };
function styleRules(input: string): StyleRule[] {
  const out: StyleRule[] = [];
  for (const b of input.match(/<style\b[^>]*>[\s\S]*?<\/style\s*>/g) ?? []) {
    const css = b.replace(/^<style\b[^>]*>/, "").replace(/<\/style\s*>$/, "").replace(/\/\*[\s\S]*?\*\//g, "").replace(/<!\[CDATA\[|\]\]>|<!--|-->/g, "");
    for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const decls: [string, string][] = [];
      for (const d of m[2].split(";")) {
        const dm = d.match(/^\s*([a-z-]+)\s*:\s*(.+?)\s*$/);
        if (dm) decls.push([dm[1], dm[2]]);
      }
      for (const part of m[1].split(",")) {
        const sm = part.trim().match(/^(?:([A-Za-z][\w-]*)|\.([A-Za-z][\w-]*))$/);
        if (!sm) continue;
        for (const [prop, val] of decls) {
          if (!STYLE_PROPS.has(prop)) continue;
          const rule = VALID[prop];
          if (!(typeof rule === "function" ? rule(val) : rule.test(val))) continue;
          out.push(sm[2] ? { sel: sm[2], cls: true, prop, val } : { sel: sm[1], cls: false, prop, val });
        }
      }
    }
  }
  return out;
}

type Ids = { markers: Set<string>; paints: Set<string> };

// The kept attributes of one element, with values checked. Then the <style> rules are applied over them, as CSS does:
// a tag rule first, then a class rule, each over the element's own attribute.
function keepAttrs(raw: string, root: boolean, el: string, ids: Ids, rules: StyleRule[]): string | null {
  const own = new Map<string, string>();
  let classes: string[] = [];
  const seen = new Set<string>();
  let m: RegExpExecArray | null;
  ATTR.lastIndex = 0;
  while ((m = ATTR.exec(raw))) {
    const name = m[1];
    const val = decode(m[2] ?? m[3] ?? "");
    if (val === null) return null;
    if (seen.has(name)) return null; // a repeated attribute is malformed
    seen.add(name);
    if (name === "class") { classes = val.split(/\s+/).filter(Boolean); continue; }
    if (name === "id") { if (ID_TAGS.has(el) && ID.test(val)) own.set("id", val); continue; }
    if (MARKER_PROPS.has(name)) {
      const ref = val.match(/^url\(#([A-Za-z][\w-]{0,40})\)$/);
      if (ref && ids.markers.has(ref[1])) own.set(name, val);
      continue;
    }
    if (PAINT_PROPS.has(name)) {
      const ref = val.match(/^url\(#([A-Za-z][\w-]{0,40})\)$/);
      if (ref) { if (ids.paints.has(ref[1])) own.set(name, val); continue; }
    }
    const rule = VALID[name];
    if (!rule) continue; // dropped: on*, href, style and anything else
    if (!(typeof rule === "function" ? rule(val) : rule.test(val))) continue;
    if (name === "xmlns" && !root) continue;
    own.set(name, val);
  }
  for (const r of rules) if (!r.cls && r.sel === el) own.set(r.prop, r.val);
  for (const r of rules) if (r.cls && classes.includes(r.sel)) own.set(r.prop, r.val);
  let out = "";
  for (const [k, v] of own) out += " " + k + '="' + esc(v) + '"';
  return out;
}

// The shared copy of one picture, or null. Output is markup with only the kept parts; text is escaped.
// <style> is never kept: its simple rules are turned into attributes first (styleRules), and the block is dropped.
export function keepSvg(input: unknown): string | null {
  if (typeof input !== "string" || input.length > 4500) return null;
  const s = input;
  const ids: Ids = { markers: idsOf(s, /<marker\b[^>]*>/g), paints: idsOf(s, /<(?:linearGradient|radialGradient|pattern)\b[^>]*>/g) };
  const rules = styleRules(s);
  let pos = 0;
  let out = "";
  let rootOpen = false, rootDone = false, skip = 0;
  const stack: { name: string; kept: boolean; text: boolean }[] = [];
  let elements = 0;
  while (pos < s.length) {
    COMMENT.lastIndex = pos;
    if (COMMENT.test(s)) { pos = COMMENT.lastIndex; continue; }
    TEXT.lastIndex = pos;
    const t = TEXT.exec(s);
    if (t && t.index === pos) {
      const txt = decode(t[0]);
      if (txt === null) return null;
      if (rootDone) { if (txt.trim()) return null; pos += t[0].length; continue; }
      if (!rootOpen) { if (txt.trim()) return null; pos += t[0].length; continue; }
      const top = stack[stack.length - 1];
      if (skip === 0 && top?.text && txt.trim()) out += esc(txt);
      pos += t[0].length;
      continue;
    }
    CLOSE.lastIndex = pos;
    if (CLOSE.test(s) && CLOSE.lastIndex > pos) {
      const name = s.slice(pos + 2, CLOSE.lastIndex).replace(/\s*>$/, "").trim();
      const top = stack.pop();
      if (!top || top.name !== name || !rootOpen) return null;
      if (top.kept) out += "</" + name + ">";
      else skip--;
      pos = CLOSE.lastIndex;
      if (stack.length === 0) rootDone = true;
      continue;
    }
    TAG.lastIndex = pos;
    const g = TAG.exec(s);
    if (!g || g.index !== pos) return null;
    const name = g[1];
    const attrs = g[2] ?? "";
    const selfClose = g[3] === "/";
    pos = TAG.lastIndex;
    if (rootDone) return null; // a second element after the root
    if (!rootOpen) {
      if (name !== "svg") return null;
      const a = keepAttrs(attrs, true, "svg", ids, rules);
      if (a === null || !/\sviewBox="/.test(a)) return null;
      out += "<svg" + a + ">";
      rootOpen = true;
      if (selfClose) { out += "</svg>"; rootDone = true; }
      else stack.push({ name, kept: true, text: false });
      elements++;
      continue;
    }
    elements++;
    if (elements > 400) return null;
    const kept = skip === 0 && TAGS.has(name);
    if (!kept) {
      if (!selfClose) { stack.push({ name, kept: false, text: false }); skip++; }
      continue;
    }
    const a = keepAttrs(attrs, false, name, ids, rules);
    if (a === null) return null;
    if (selfClose) out += "<" + name + a + "/>";
    else { out += "<" + name + a + ">"; stack.push({ name, kept: true, text: TEXT_TAGS.has(name) }); }
  }
  if (!rootOpen || !rootDone || stack.length) return null;
  return out;
}

// The copy that is stored, built from the topic's own slides. A shared copy has no score screen, so score slides are left out;
// the drawings follow their slides to the new numbers; the stored row (slides and drawings together) must fit ROW_BYTES.
export function buildShare(
  built: { kind: string }[],
  include: unknown,
  drawings: unknown,
): { slides: Record<string, unknown>[]; drawings: { n: number; strokes: unknown[] }[] } | { problem: string } {
  const pick = pickSlides(include, built.length);
  if (!pick) return { problem: "Choose slides to share." };
  const keep = pick.filter((i) => built[i].kind !== "score");
  const cleaned = cleanSlides(keep.map((i) => built[i]));
  if (!cleaned.slides) return { problem: cleaned.problem ?? "The slides could not be read." };
  const problem = drawingsProblem(drawings);
  if (problem) return { problem };
  const where = new Map(keep.map((orig, k) => [orig, k]));
  const kept = cleanDrawings(drawings as { n: number; strokes: { k: string; c: string; p: number[][] }[] }[])
    .filter((d) => where.has(d.n))
    .map((d) => ({ n: where.get(d.n)!, strokes: d.strokes }));
  const size = new TextEncoder().encode(JSON.stringify({ slides: cleaned.slides, drawings: kept })).length;
  if (size > ROW_BYTES) return { problem: "This lesson is too big to share. Take out some slides or drawings, then try again." };
  return { slides: cleaned.slides, drawings: kept };
}
