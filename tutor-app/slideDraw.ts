// Drawing on a teacher slide. Pure apart from the canvas it is given, so checks/slidedraw.js can test it with plain node.
// A stroke keeps its points as fractions of the slide (0 to 1 across and down), so it stays on the same spot at any size.
// Clear is a marker in the list, so Undo can take it back; nothing is saved to the server unless the tutor presses Save.
export type Kind = "pen" | "dots" | "line" | "dline" | "arrow" | "hl" | "erase";
// Same lists as board.js and ink.js (ink.js is plain script, so it cannot import this file). checks/slidedraw.js keeps them equal.
export const COLOURS: [string, string][] = [["#16181f", "Black"], ["#6b7280", "Grey"], ["#c81e1e", "Red"], ["#ea580c", "Orange"], ["#8a4b16", "Brown"], ["#15803d", "Green"], ["#0891b2", "Light blue"], ["#1d4ed8", "Blue"], ["#7c3aed", "Purple"], ["#db2777", "Pink"]];
export const LIGHTS: [string, string][] = [["#facc15", "Yellow"], ["#4ade80", "Green"], ["#38bdf8", "Blue"], ["#f472b6", "Pink"], ["#fb923c", "Orange"], ["#c084fc", "Purple"]];
export const TOOLS: [Kind, string][] = [["pen", "Pen"], ["dots", "Dotted pen"], ["line", "Straight line"], ["dline", "Dotted line"], ["arrow", "Arrow"], ["hl", "Highlighter"]];

export type Stroke = { k: Kind; c: string; p: [number, number][] };
export type Entry = Stroke | { clear: true };

// The strokes that show: everything after the last Clear.
export function visibleStrokes(list: Entry[]): Stroke[] {
  let from = 0;
  list.forEach((e, i) => { if ("clear" in e) from = i + 1; });
  return list.slice(from).filter((e): e is Stroke => !("clear" in e));
}

// Undo takes back the last entry, which may be a Clear.
export function undoEntry(list: Entry[]): Entry[] {
  return list.slice(0, -1);
}

// Clear is one step: nothing is added when the slide is already clear, so Undo never does nothing.
export function clearEntries(list: Entry[]): Entry[] {
  const last = list[list.length - 1];
  if (!list.length || (last && "clear" in last)) return list;
  return [...list, { clear: true }];
}

// A pointer position as a fraction of the slide's box.
export function toFraction(clientX: number, clientY: number, box: { left: number; top: number; width: number; height: number }): [number, number] {
  return [(clientX - box.left) / box.width, (clientY - box.top) / box.height];
}

// Paints the visible strokes on a context whose transform already maps CSS pixels. scale = slide height / 540, so lines
// look the same at any size. Lines and arrows keep two points: the start and where the finger is now.
export function paintStrokes(ctx: CanvasRenderingContext2D, strokes: Stroke[], w: number, h: number, scale: number): void {
  ctx.clearRect(0, 0, w, h);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const s of strokes) {
    const erase = s.k === "erase", hl = s.k === "hl", dot = s.k === "dots" || s.k === "dline";
    const straight = s.k === "line" || s.k === "dline" || s.k === "arrow";
    ctx.globalCompositeOperation = erase ? "destination-out" : "source-over";
    ctx.globalAlpha = hl ? 0.4 : 1;
    ctx.strokeStyle = erase ? "#000" : s.c;
    ctx.lineWidth = (erase ? 28 : hl ? 20 : dot ? 5 : 3) * scale;
    ctx.setLineDash(dot ? [0.1, 11 * scale] : []);
    ctx.beginPath();
    if (straight || s.k === "arrow") {
      const a = s.p[0], b = s.p[1] ?? s.p[0];
      ctx.moveTo(a[0] * w, a[1] * h); ctx.lineTo(b[0] * w, b[1] * h);
      if (s.k === "arrow" && s.p[1]) {
        const ang = Math.atan2((b[1] - a[1]) * h, (b[0] - a[0]) * w), head = 16 * scale;
        ctx.moveTo(b[0] * w - head * Math.cos(ang - 0.5), b[1] * h - head * Math.sin(ang - 0.5));
        ctx.lineTo(b[0] * w, b[1] * h);
        ctx.lineTo(b[0] * w - head * Math.cos(ang + 0.5), b[1] * h - head * Math.sin(ang + 0.5));
      }
    } else {
      s.p.forEach(([x, y], k) => (k ? ctx.lineTo(x * w, y * h) : ctx.moveTo(x * w, y * h)));
      if (s.p.length === 1) ctx.lineTo(s.p[0][0] * w + 0.1, s.p[0][1] * h);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.setLineDash([]);
  ctx.globalCompositeOperation = "source-over";
}
