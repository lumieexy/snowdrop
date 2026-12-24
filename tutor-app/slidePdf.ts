// The PDF writer (JPEG pages) and the page and stage sizes. The page is drawn in slidePdfDraw.ts.
// No imports, so the checks can load this file in node.
// The stage every PDF slide is laid out in (the presenter's fixed 16:9 size), and the page it is drawn onto.
export const STAGE = { w: 1280, h: 720 };
export const PAGE = { w: 1600, h: 900 };
export const STROKE_REF_H = 540; // the stroke scale the presenter uses

export type PdfPage = { jpeg: Uint8Array; w: number; h: number };

// One landscape page per image: 960 x 540 points, the JPEG stretched to the page. Objects: 1 catalog, 2 pages, then per page image, content, page.
export function makePdf(pages: PdfPage[]): Uint8Array {
  const enc = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [];
  let len = 0;
  const put = (b: Uint8Array | string) => { const u = typeof b === "string" ? enc.encode(b) : b; chunks.push(u); len += u.length; };
  const start = (num: number) => { offsets[num] = len; put(num + " 0 obj\n"); };
  const n = pages.length, last = 2 + 3 * n;
  const img = (i: number) => 3 + 3 * i, content = (i: number) => 4 + 3 * i, page = (i: number) => 5 + 3 * i;
  put(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34, 0x0a, 0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));
  start(1); put("<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");
  start(2); put("<< /Type /Pages /Kids [" + pages.map((_, i) => page(i) + " 0 R").join(" ") + "] /Count " + n + " >>\nendobj\n");
  pages.forEach((p, i) => {
    start(img(i));
    put("<< /Type /XObject /Subtype /Image /Width " + p.w + " /Height " + p.h + " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + p.jpeg.length + " >>\nstream\n");
    put(p.jpeg); put("\nendstream\nendobj\n");
    const draw = "q 960 0 0 540 0 0 cm /Im" + i + " Do Q";
    start(content(i)); put("<< /Length " + draw.length + " >>\nstream\n" + draw + "\nendstream\nendobj\n");
    start(page(i));
    put("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 960 540] /Resources << /XObject << /Im" + i + " " + img(i) + " 0 R >> >> /Contents " + content(i) + " 0 R >>\nendobj\n");
  });
  const xref = len;
  put("xref\n0 " + (last + 1) + "\n0000000000 65535 f \n");
  for (let k = 1; k <= last; k++) put(String(offsets[k]).padStart(10, "0") + " 00000 n \n");
  put("trailer\n<< /Size " + (last + 1) + " /Root 1 0 R >>\nstartxref\n" + xref + "\n%%EOF\n");
  const out = new Uint8Array(len);
  let at = 0;
  for (const c of chunks) { out.set(c, at); at += c.length; }
  return out;
}
