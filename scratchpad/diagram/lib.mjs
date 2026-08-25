/**
 * Minimal SVG layout kit for the Phase 6 architecture diagrams.
 *
 * Everything is absolutely positioned from a computed grid rather than
 * hand-written SVG, so a box can be moved without re-deriving every arrow
 * endpoint by hand: arrows address boxes by id and side, and text is wrapped to
 * the box width instead of being broken manually. Generation-time assertions
 * catch a box whose content is taller than the box; render-time assertions in
 * render.mjs catch a text run wider than its box. Between them, "no clipped
 * text, no overlapping labels" is checked rather than eyeballed.
 */
export const FONT = "Helvetica, Arial, sans-serif";

export const INK = "#17212b";
export const MUTED = "#4a5866";

/** Estimated advance width per em. Verified against real text metrics in render.mjs. */
const W_REG = 0.505;
const W_BOLD = 0.545;

export function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function textWidth(s, size, bold) {
  return s.length * size * (bold ? W_BOLD : W_REG);
}

/** Greedy wrap on spaces; never breaks a word, so an over-long word is reported, not hidden. */
export function wrap(text, maxWidth, size, bold) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let line = "";
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (textWidth(next, size, bold) <= maxWidth || !line) line = next;
    else {
      lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export class Doc {
  constructor(w, h, bg = "#ffffff") {
    this.w = w;
    this.h = h;
    this.bg = bg;
    this.layers = { bands: [], boxes: [], edges: [], top: [] };
    this.boxes = {};
    this.warnings = [];
  }

  add(layer, svg) {
    this.layers[layer].push(svg);
  }

  /** A labelled architectural layer. The label runs vertically so it never collides with content. */
  band({ x, y, w, h, label, sub, color, fill, dashed = false }) {
    const cy = y + h / 2;
    this.add(
      "bands",
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${fill}" stroke="${color}" stroke-width="1.5"${dashed ? ' stroke-dasharray="7 5"' : ""} opacity="0.95"/>` +
        `<rect x="${x}" y="${y}" width="30" height="${h}" rx="14" fill="${color}" opacity="0.13"/>` +
        `<text transform="translate(${x + 20},${cy}) rotate(-90)" text-anchor="middle" font-family="${FONT}" font-size="15" font-weight="bold" letter-spacing="1.6" fill="${color}">${esc(label)}</text>` +
        (sub
          ? `<text transform="translate(${x + w - 14},${cy}) rotate(-90)" text-anchor="middle" font-family="${FONT}" font-size="10.5" letter-spacing="0.9" fill="${color}" opacity="0.75">${esc(sub)}</text>`
          : ""),
    );
  }

  /**
   * A component box. `chip` is the scaling/type indicator painted top-right;
   * the title is wrapped to the width the chip leaves free.
   */
  box(id, o) {
    const {
      x, y, w, h, title, body = "", chip = null, color, fill = "#ffffff",
      size = "md", dashed = false, emphasis = false, align = "left",
    } = o;
    const S = size === "lg"
      ? { t: 15.5, b: 12.5, tlh: 19, blh: 15.5, pad: 13 }
      : size === "sm"
        ? { t: 12.8, b: 11, tlh: 16, blh: 13.6, pad: 10 }
        : { t: 14, b: 11.8, tlh: 17.5, blh: 14.8, pad: 12 };

    this.boxes[id] = { x, y, w, h };
    const inner = w - S.pad * 2;
    let chipSvg = "";
    let titleW = inner;
    if (chip) {
      const cw = textWidth(chip, 10, true) + 16;
      const cx = x + w - S.pad - cw;
      chipSvg =
        `<rect x="${cx}" y="${y + S.pad - 2}" width="${cw}" height="17" rx="8.5" fill="${color}" opacity="0.14"/>` +
        `<text x="${cx + cw / 2}" y="${y + S.pad + 10.5}" text-anchor="middle" font-family="${FONT}" font-size="10" font-weight="bold" letter-spacing="0.4" fill="${color}">${esc(chip)}</text>`;
      titleW = inner - cw - 10;
    }

    const tLines = wrap(title, titleW, S.t, true);
    const bLines = body ? wrap(body, inner, S.b, false) : [];
    const need = S.pad * 2 + tLines.length * S.tlh + (bLines.length ? 6 + bLines.length * S.blh : 0);
    if (need > h + 0.5) this.warnings.push(`box "${id}" needs ${Math.ceil(need)}px, has ${h}px`);

    const ax = align === "center" ? x + w / 2 : x + S.pad;
    const anchor = align === "center" ? "middle" : "start";
    let ty = y + S.pad + S.t;
    const parts = [
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${fill}" stroke="${color}" stroke-width="${emphasis ? 2.6 : 1.4}"${dashed ? ' stroke-dasharray="6 4"' : ""}/>`,
      chipSvg,
    ];
    for (const l of tLines) {
      parts.push(
        `<text x="${ax}" y="${ty}" text-anchor="${anchor}" font-family="${FONT}" font-size="${S.t}" font-weight="bold" fill="${INK}" data-maxw="${align === "center" ? inner : titleW}">${esc(l)}</text>`,
      );
      ty += S.tlh;
    }
    ty += bLines.length ? 4 : 0;
    for (const l of bLines) {
      ty += S.blh;
      parts.push(
        `<text x="${ax}" y="${ty - 3}" text-anchor="${anchor}" font-family="${FONT}" font-size="${S.b}" fill="${MUTED}" data-maxw="${inner}">${esc(l)}</text>`,
      );
    }
    this.add("boxes", parts.join(""));
  }

  /** Free-standing caption (group headings, footnotes). */
  label(x, y, text, { size = 12, color = MUTED, bold = false, anchor = "start", italic = false, rotate = 0 } = {}) {
    const t = rotate ? `transform="translate(${x},${y}) rotate(${rotate})"` : `x="${x}" y="${y}"`;
    this.add(
      "top",
      `<text ${t} text-anchor="${anchor}" font-family="${FONT}" font-size="${size}" font-weight="${bold ? "bold" : "normal"}"${italic ? ' font-style="italic"' : ""} fill="${color}">${esc(text)}</text>`,
    );
  }

  anchorPoint(id, side, f = 0.5) {
    const b = this.boxes[id];
    if (!b) throw new Error(`unknown box ${id}`);
    if (side === "t") return [b.x + b.w * f, b.y];
    if (side === "b") return [b.x + b.w * f, b.y + b.h];
    if (side === "l") return [b.x, b.y + b.h * f];
    if (side === "r") return [b.x + b.w, b.y + b.h * f];
    throw new Error(`bad side ${side}`);
  }

  /** Orthogonal connector with rounded corners. */
  edge(points, o = {}) {
    const {
      color = "#334155", dash = null, width = 2, head = "end", label = null,
      labelAt = 0.5, labelDy = -7, labelAnchor = "middle", labelRotate = 0,
    } = o;
    const d = roundedPath(points, 9);
    const mid = `marker-mid`;
    const attrs = [
      `d="${d}"`, `fill="none"`, `stroke="${color}"`, `stroke-width="${width}"`,
      `stroke-linecap="round"`, `stroke-linejoin="round"`,
      dash ? `stroke-dasharray="${dash}"` : "",
      head === "end" || head === "both" ? `marker-end="url(#ah-${key(color)})"` : "",
      head === "both" ? `marker-start="url(#ahs-${key(color)})"` : "",
    ].filter(Boolean);
    this.add("edges", `<path ${attrs.join(" ")}/>`);
    if (label) {
      const [lx, ly] = pointAlong(points, labelAt);
      const tr = labelRotate
        ? `transform="translate(${lx},${ly + labelDy}) rotate(${labelRotate})"`
        : `x="${lx}" y="${ly + labelDy}"`;
      const wpx = textWidth(label, 11, false) + 10;
      this.add(
        "edges",
        (labelRotate
          ? ""
          : `<rect x="${lx - (labelAnchor === "middle" ? wpx / 2 : labelAnchor === "end" ? wpx : 0)}" y="${ly + labelDy - 11}" width="${wpx}" height="15" rx="4" fill="#ffffff" opacity="0.92"/>`) +
          `<text ${tr} text-anchor="${labelAnchor}" font-family="${FONT}" font-size="11" fill="${color}">${esc(label)}</text>`,
      );
    }
    void mid;
  }

  render() {
    const colors = ["#334155", "#b45309", "#15803d", "#be123c", "#7e22ce", "#1d4ed8"];
    const defs = colors
      .map(
        (c) =>
          `<marker id="ah-${key(c)}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0.5 L10 5 L0 9.5 z" fill="${c}"/></marker>` +
          `<marker id="ahs-${key(c)}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0.5 L10 5 L0 9.5 z" fill="${c}"/></marker>`,
      )
      .join("");
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${this.w}" height="${this.h}" viewBox="0 0 ${this.w} ${this.h}">
<defs>${defs}</defs>
<rect width="${this.w}" height="${this.h}" fill="${this.bg}"/>
${this.layers.bands.join("\n")}
${this.layers.edges.join("\n")}
${this.layers.boxes.join("\n")}
${this.layers.top.join("\n")}
</svg>`;
  }
}

function key(c) {
  return c.replace("#", "");
}

function roundedPath(pts, r) {
  if (pts.length === 2) return `M${pts[0][0]} ${pts[0][1]} L${pts[1][0]} ${pts[1][1]}`;
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i - 1];
    const [cx, cy] = pts[i];
    const [nx, ny] = pts[i + 1];
    const r1 = Math.min(r, Math.hypot(cx - px, cy - py) / 2);
    const r2 = Math.min(r, Math.hypot(nx - cx, ny - cy) / 2);
    const a = [cx + Math.sign(px - cx) * r1, cy + Math.sign(py - cy) * r1];
    const b = [cx + Math.sign(nx - cx) * r2, cy + Math.sign(ny - cy) * r2];
    d += ` L${a[0]} ${a[1]} Q${cx} ${cy} ${b[0]} ${b[1]}`;
  }
  const last = pts[pts.length - 1];
  d += ` L${last[0]} ${last[1]}`;
  return d;
}

function pointAlong(pts, f) {
  let total = 0;
  const segs = [];
  for (let i = 1; i < pts.length; i++) {
    const len = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    segs.push(len);
    total += len;
  }
  let want = total * f;
  for (let i = 0; i < segs.length; i++) {
    if (want <= segs[i]) {
      const t = segs[i] === 0 ? 0 : want / segs[i];
      return [
        pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t,
        pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t,
      ];
    }
    want -= segs[i];
  }
  return pts[pts.length - 1];
}

/** Pairwise overlap check across every registered box. Layout bugs, not taste. */
export function assertNoOverlaps(doc) {
  const ids = Object.keys(doc.boxes);
  for (let i = 0; i < ids.length; i++)
    for (let j = i + 1; j < ids.length; j++) {
      const a = doc.boxes[ids[i]], b = doc.boxes[ids[j]];
      if (a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h)
        doc.warnings.push(`boxes "${ids[i]}" and "${ids[j]}" overlap`);
    }
}
