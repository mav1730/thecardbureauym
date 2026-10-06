import type { ArtOp, DrawInput, FieldDef, FontRole, Mark, Orientation, Side, Template } from "./types";

/** 300 DPI CR80. 85.6mm × 54mm → 1011 × 638. 3mm bleed → 36px. */
export const TRIM = { w: 1011, h: 638 };
export const BLEED_PX = 36;

const FONT: Record<FontRole, string> = {
  display: '"Archivo Black", "Arial Black", Impact, sans-serif',
  sans: '"Space Grotesk", system-ui, sans-serif',
  mono: '"Space Mono", ui-monospace, monospace',
  script: '"Caveat", "Segoe Script", cursive',
};

const plateImages = new Map<string, HTMLImageElement>();

export function loadPlate(src: string) {
  if (typeof Image === "undefined") return null;
  let img = plateImages.get(src);
  if (!img) {
    img = new Image();
    img.decoding = "async";
    img.src = src;
    plateImages.set(src, img);
  }
  return img;
}

export function whenPlate(src?: string) {
  if (!src) return Promise.resolve();
  const img = loadPlate(src);
  if (!img || (img.complete && img.naturalWidth > 0)) return Promise.resolve();
  if (img.complete) return Promise.resolve();
  return new Promise<void>((resolve) => {
    const done = () => resolve();
    img.addEventListener("load", done, { once: true });
    img.addEventListener("error", done, { once: true });
  });
}

function sourceSize(img: CanvasImageSource) {
  if ("naturalWidth" in img && Number(img.naturalWidth) > 0) {
    return { w: Number(img.naturalWidth), h: Number(img.naturalHeight) };
  }
  if ("width" in img) return { w: Number(img.width), h: Number(img.height) };
  return { w: 0, h: 0 };
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  img: CanvasImageSource,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const size = sourceSize(img);
  if (!size.w || !size.h) return false;
  const scale = Math.max(w / size.w, h / size.h);
  const dw = size.w * scale;
  const dh = size.h * scale;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  ctx.restore();
  return true;
}

export function pixelSize(orientation: Orientation, bleed: boolean) {
  const w = orientation === "landscape" ? TRIM.w : TRIM.h;
  const h = orientation === "landscape" ? TRIM.h : TRIM.w;
  return bleed ? { w: w + BLEED_PX * 2, h: h + BLEED_PX * 2 } : { w, h };
}

export function hashString(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function roundPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rad = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function expand(x: number, y: number, w: number, h: number, trimW: number, trimH: number, bleed: number) {
  let rx = bleed + x * trimW;
  let ry = bleed + y * trimH;
  let rw = w * trimW;
  let rh = h * trimH;
  if (x <= 0.001) {
    rx -= bleed;
    rw += bleed;
  }
  if (y <= 0.001) {
    ry -= bleed;
    rh += bleed;
  }
  if (x + w >= 0.999) rw += bleed;
  if (y + h >= 0.999) rh += bleed;
  return { x: rx, y: ry, w: rw, h: rh };
}

function drawOp(
  ctx: CanvasRenderingContext2D,
  op: ArtOp,
  trimW: number,
  trimH: number,
  bleed: number,
  fullW: number,
  fullH: number,
  skipText: boolean,
) {
  if (op.op === "text" && skipText) return;
  ctx.save();
  if ("alpha" in op && op.alpha != null) ctx.globalAlpha = op.alpha;
  if (op.op === "rect") {
    if (op.c === "none") {
      ctx.restore();
      return;
    }
    const r = expand(op.x, op.y, op.w, op.h, trimW, trimH, bleed);
    ctx.fillStyle = op.c;
    if (op.rad) {
      roundPath(ctx, r.x, r.y, r.w, r.h, op.rad * trimW);
      ctx.fill();
    } else ctx.fillRect(r.x, r.y, r.w, r.h);
  } else if (op.op === "circle") {
    ctx.fillStyle = op.c;
    ctx.beginPath();
    ctx.arc(bleed + op.x * trimW, bleed + op.y * trimH, op.r * trimW, 0, Math.PI * 2);
    ctx.fill();
  } else if (op.op === "dots") {
    ctx.fillStyle = op.c;
    for (let y = op.gap / 2; y < fullH; y += op.gap) {
      for (let x = op.gap / 2; x < fullW; x += op.gap) {
        ctx.beginPath();
        ctx.arc(x, y, op.rad, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (op.op === "diag") {
    ctx.translate(fullW / 2, fullH / 2);
    ctx.rotate(-0.55);
    ctx.fillStyle = op.c;
    const span = fullW + fullH;
    for (let i = -span; i < span; i += op.gap) ctx.fillRect(i, -span, op.width, span * 2);
  } else if (op.op === "hlines") {
    ctx.fillStyle = op.c;
    for (let y = 0; y < fullH; y += op.gap) ctx.fillRect(0, y, fullW, op.width);
  } else if (op.op === "waves") {
    ctx.strokeStyle = op.c;
    ctx.lineWidth = op.width;
    ctx.beginPath();
    const y0 = bleed + op.y * trimH;
    for (let x = 0; x <= fullW; x += 3) {
      const y = y0 + Math.sin((x / trimW) * op.cycles * Math.PI * 2) * op.amp * trimH;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  } else if (op.op === "text") {
    ctx.fillStyle = op.c;
    ctx.font = `400 ${op.size * trimH}px ${FONT[op.font || "display"]}`;
    ctx.textBaseline = "top";
    ctx.textAlign = op.align || "left";
    const x = bleed + op.x * trimW;
    const y = bleed + op.y * trimH;
    if (op.align === "center" && op.x < 0.2) {
      ctx.textAlign = "center";
      ctx.translate(trimW / 2 + bleed, y);
      if (op.rot) ctx.rotate(op.rot);
      ctx.fillText(op.text, 0, 0);
    } else {
      ctx.translate(x, y);
      if (op.rot) ctx.rotate(op.rot);
      ctx.fillText(op.text, 0, 0);
    }
  }
  ctx.restore();
}

function drawAvatar(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, seed: string) {
  const n = hashString(seed);
  const skins = ["#F6D3B8", "#E0A57A", "#C68642", "#8D5524", "#F1C6A8", "#A86B45"];
  const hairs = ["#111111", "#3A2A22", "#FFC93C", "#5C3317", "#2A2A2A", "#6E3B2E"];
  const shirts = ["#FF4D3D", "#8FA8FF", "#5EE6A8", "#FFC93C", "#111111", "#FFF4E0"];
  const skin = skins[n % skins.length]!;
  const hair = hairs[(n >> 3) % hairs.length]!;
  const shirt = shirts[(n >> 6) % shirts.length]!;
  ctx.fillStyle = "#F4E2C4";
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = shirt;
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h * 1.05, w * 0.46, h * 0.38, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = skin;
  ctx.fillRect(x + w * 0.42, y + h * 0.58, w * 0.16, h * 0.14);
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h * 0.4, w * 0.24, h * 0.26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = hair;
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h * 0.28, w * 0.26, h * 0.18, 0, Math.PI, 0, true);
  ctx.fill();
  if ((n >> 9) % 3 === 0) {
    ctx.fillRect(x + w * 0.28, y + h * 0.18, w * 0.44, h * 0.08);
  }
  ctx.fillStyle = "#111111";
  const eye = Math.max(1.5, w * 0.03);
  ctx.fillRect(x + w * 0.4, y + h * 0.4, eye, eye);
  ctx.fillRect(x + w * 0.55, y + h * 0.4, eye, eye);
  if ((n >> 8) % 3 === 0) {
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = Math.max(1, w * 0.012);
    ctx.strokeRect(x + w * 0.34, y + h * 0.36, w * 0.14, h * 0.08);
    ctx.strokeRect(x + w * 0.52, y + h * 0.36, w * 0.14, h * 0.08);
  }
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = Math.max(1.2, w * 0.014);
  ctx.beginPath();
  ctx.arc(x + w / 2, y + h * 0.46, w * 0.07, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
}

function drawPhoto(
  ctx: CanvasRenderingContext2D,
  img: CanvasImageSource,
  frame: { x: number; y: number; w: number; h: number },
  tr: DrawInput["transform"],
) {
  const iw = "width" in img ? Number(img.width) : 0;
  const ih = "height" in img ? Number(img.height) : 0;
  if (!iw || !ih) return;
  const base = Math.max(frame.w / iw, frame.h / ih);
  const scale = base * Math.max(1, tr.zoom);
  const dw = iw * scale;
  const dh = ih * scale;
  const spareX = Math.max(0, dw - frame.w);
  const spareY = Math.max(0, dh - frame.h);
  const cx = frame.x + frame.w / 2 + tr.panX * spareX * 0.5;
  const cy = frame.y + frame.h / 2 + tr.panY * spareY * 0.5;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((tr.rot * Math.PI) / 180);
  ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
  ctx.restore();
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxW: number, maxLines: number) {
  if (maxLines <= 1) return { lines: [text], ok: ctx.measureText(text).width <= maxW + 0.5 };
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = "";
  for (const word of words.length ? words : [""]) {
    const next = cur ? `${cur} ${word}` : word;
    if (ctx.measureText(next).width <= maxW || !cur) cur = next;
    else {
      lines.push(cur);
      cur = word;
    }
  }
  if (cur) lines.push(cur);
  return { lines: lines.slice(0, maxLines), ok: lines.length <= maxLines && lines.every((ln) => ctx.measureText(ln).width <= maxW + 0.5) };
}

function drawFieldText(
  ctx: CanvasRenderingContext2D,
  field: FieldDef,
  raw: string,
  box: { x: number; y: number; w: number; h: number },
  cardH: number,
  muted: boolean,
) {
  const shown = field.upper ? raw.toUpperCase() : raw;
  ctx.save();
  ctx.beginPath();
  ctx.rect(box.x, box.y, box.w, box.h);
  ctx.clip();
  const spacing = ctx as CanvasRenderingContext2D & { letterSpacing?: string };
  spacing.letterSpacing = "0px";
  ctx.globalAlpha = muted ? 0.38 : 1;
  const align = field.align || "left";
  const x = align === "center" ? box.x + box.w / 2 : align === "right" ? box.x + box.w : box.x;
  let top = box.y;
  if (field.kicker) {
    const ks = Math.max(8, cardH * 0.026);
    ctx.font = `700 ${ks}px ${FONT.mono}`;
    ctx.fillStyle = field.kickerColor || field.color;
    ctx.textAlign = align;
    ctx.textBaseline = "top";
    ctx.fillText(field.kicker.toLowerCase(), x, box.y);
    top += ks * 1.25;
  }
  if (field.font === "script") {
    ctx.globalAlpha = 0.85;
    ctx.strokeStyle = field.color;
    ctx.lineWidth = Math.max(1, cardH * 0.003);
    ctx.beginPath();
    const ly = box.y + box.h - 2;
    ctx.moveTo(box.x, ly);
    ctx.lineTo(box.x + box.w, ly);
    ctx.stroke();
  }
  if (!shown) {
    ctx.restore();
    return;
  }
  const textH = box.y + box.h - top;
  let size = cardH * field.size;
  const min = cardH * 0.02;
  const family = FONT[field.font];
  const weight = field.font === "display" || field.font === "script" ? 400 : field.font === "mono" ? 700 : 600;
  ctx.fillStyle = field.color;
  ctx.textAlign = align;
  ctx.textBaseline = "top";
  spacing.letterSpacing = field.font === "mono" ? "0.04em" : "0px";
  const maxLines = field.lines || 1;
  let drawn = false;
  while (size >= min) {
    ctx.font = `${weight} ${size}px ${family}`;
    const wrapped = wrapLines(ctx, shown, box.w, maxLines);
    const lh = size * (field.font === "script" ? 1.05 : 1.12);
    if (wrapped.ok && wrapped.lines.length * lh <= textH + 1) {
      let y = top;
      for (const line of wrapped.lines) {
        ctx.fillText(line, x, y);
        y += lh;
      }
      drawn = true;
      break;
    }
    size *= 0.92;
  }
  if (!drawn) {
    ctx.font = `${weight} ${min}px ${family}`;
    ctx.fillText(shown, x, top);
  }
  ctx.restore();
}

function sameText(a: string, b: string) {
  return a.trim().toLowerCase() === b.trim().toLowerCase();
}

/** Cover baked sample type on a plate, then draw what the buyer actually typed. */
function drawPlateFields(
  ctx: CanvasRenderingContext2D,
  input: DrawInput,
  trimW: number,
  trimH: number,
  bleed: number,
) {
  const fields = input.template.fields.filter((f) => f.side === input.side);
  for (const field of fields) {
    const typed = (input.fields[field.id] || "").trim();
    if (!typed || sameText(typed, field.sample)) continue;
    const box = layoutField(field, 0, 1, input.orientation, trimW, trimH, bleed);
    if (field.wipe) {
      ctx.save();
      ctx.fillStyle = field.wipe;
      const pad = Math.max(1, trimH * 0.004);
      ctx.fillRect(box.x - pad, box.y - pad, box.w + pad * 2, box.h + pad * 2);
      ctx.restore();
    }
    if (!typed) continue;
    const bare = { ...field, kicker: undefined };
    drawFieldText(ctx, bare, typed, box, trimH, false);
  }
}

function portraitPhoto(photo: Template["photo"]) {
  return { x: 0.28, y: 0.045, w: 0.44, h: 0.26, rad: photo.rad };
}

function layoutField(
  field: FieldDef,
  index: number,
  count: number,
  orientation: Orientation,
  trimW: number,
  trimH: number,
  bleed: number,
) {
  if (orientation === "landscape") {
    return {
      x: bleed + field.x * trimW,
      y: bleed + field.y * trimH,
      w: field.w * trimW,
      h: field.h * trimH,
    };
  }
  if (field.font === "script") {
    return { x: bleed + 0.1 * trimW, y: bleed + 0.7 * trimH, w: 0.8 * trimW, h: 0.12 * trimH };
  }
  const nonScript = Math.max(1, count);
  const gap = Math.min(0.085, 0.42 / nonScript);
  const y = 0.34 + index * gap;
  return {
    x: bleed + 0.08 * trimW,
    y: bleed + y * trimH,
    w: 0.84 * trimW,
    h: gap * 0.9 * trimH,
  };
}

function drawBarcode(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, seed: string) {
  let n = hashString(seed || "card");
  ctx.fillStyle = "#fffaf2";
  ctx.fillRect(x, y, w, h);
  const bars = 46;
  const bw = w / bars;
  for (let i = 0; i < bars; i++) {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    if (n % 3 === 0) continue;
    ctx.fillStyle = "#111111";
    const wide = n % 5 === 0;
    ctx.fillRect(x + i * bw, y + h * 0.08, wide ? bw * 0.92 : bw * 0.45, h * 0.84);
  }
}

function drawQr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, seed: string) {
  const size = Math.min(w, h);
  ctx.fillStyle = "#fffaf2";
  ctx.fillRect(x, y, size, size);
  const nCells = 21;
  const cell = size / nCells;
  let n = hashString(seed || "qr");
  const finder = (fx: number, fy: number) => {
    ctx.fillStyle = "#111111";
    ctx.fillRect(x + fx * cell, y + fy * cell, cell * 7, cell * 7);
    ctx.fillStyle = "#fffaf2";
    ctx.fillRect(x + (fx + 1) * cell, y + (fy + 1) * cell, cell * 5, cell * 5);
    ctx.fillStyle = "#111111";
    ctx.fillRect(x + (fx + 2) * cell, y + (fy + 2) * cell, cell * 3, cell * 3);
  };
  finder(0, 0);
  finder(nCells - 7, 0);
  finder(0, nCells - 7);
  ctx.fillStyle = "#111111";
  for (let gy = 0; gy < nCells; gy++) {
    for (let gx = 0; gx < nCells; gx++) {
      const inFinder =
        (gx < 8 && gy < 8) || (gx > nCells - 9 && gy < 8) || (gx < 8 && gy > nCells - 9);
      if (inFinder) continue;
      n = (Math.imul(n, 1103515245) + 12345) >>> 0;
      if (n % 2 === 0) ctx.fillRect(x + gx * cell, y + gy * cell, cell * 0.92, cell * 0.92);
    }
  }
}

function drawHolo(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, s / 2, 0, Math.PI * 2);
  ctx.clip();
  const g = ctx.createLinearGradient(cx - s / 2, cy - s / 2, cx + s / 2, cy + s / 2);
  g.addColorStop(0, "#FFF4E0");
  g.addColorStop(0.25, "#5EE6A8");
  g.addColorStop(0.5, "#8FA8FF");
  g.addColorStop(0.75, "#FFC93C");
  g.addColorStop(1, "#FF4D3D");
  ctx.fillStyle = g;
  ctx.fillRect(cx - s / 2, cy - s / 2, s, s);
  ctx.strokeStyle = "rgba(255,255,255,0.85)";
  ctx.lineWidth = Math.max(1, s * 0.04);
  ctx.beginPath();
  ctx.arc(cx, cy, s * 0.38, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#111111";
  ctx.font = `700 ${Math.max(8, s * 0.22)}px ${FONT.mono}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("PVC", cx, cy);
  ctx.restore();
  ctx.strokeStyle = "rgba(17,17,17,0.45)";
  ctx.lineWidth = Math.max(1, s * 0.03);
  ctx.beginPath();
  ctx.arc(cx, cy, s / 2, 0, Math.PI * 2);
  ctx.stroke();
}

function markBox(mark: Mark, orientation: Orientation, index: number, trimW: number, trimH: number, bleed: number) {
  if (orientation === "landscape") {
    return {
      x: bleed + mark.x * trimW,
      y: bleed + mark.y * trimH,
      w: mark.w * trimW,
      h: mark.h * trimH,
    };
  }
  if (mark.kind === "qr") {
    const s = trimW * 0.22;
    return { x: bleed + trimW - s - trimW * 0.08, y: bleed + trimH * 0.84, w: s, h: s };
  }
  return {
    x: bleed + trimW * (index ? 0.08 : 0.08),
    y: bleed + trimH * 0.9,
    w: trimW * 0.5,
    h: trimH * 0.045,
  };
}

export function holoScreenBox(template: Template, orientation: Orientation) {
  if (orientation === "portrait") return { x: 0.8, y: 0.28, s: 0.16 };
  return { x: template.holo.x, y: template.holo.y, s: template.holo.s };
}

export function paintCard(ctx: CanvasRenderingContext2D, destW: number, destH: number, input: DrawInput) {
  const orientation = input.orientation;
  const trimW = orientation === "landscape" ? TRIM.w : TRIM.h;
  const trimH = orientation === "landscape" ? TRIM.h : TRIM.w;
  const bleed = input.bleed ? BLEED_PX : 0;
  const fullW = trimW + bleed * 2;
  const fullH = trimH + bleed * 2;
  ctx.setTransform(destW / fullW, 0, 0, destH / fullH, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.clearRect(0, 0, fullW, fullH);
  const bg = input.side === "front" ? input.template.frontBg : input.template.backBg;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, fullW, fullH);

  const plated = input.side === "front" && input.template.plate;
  if (plated && input.template.plate) {
    const img = loadPlate(input.template.plate);
    if (img) drawCover(ctx, img, 0, 0, fullW, fullH);
    if (input.photo && input.template.photo.w > 0.05) {
      const p = input.template.photo;
      const fr = {
        x: bleed + p.x * trimW,
        y: bleed + p.y * trimH,
        w: p.w * trimW,
        h: p.h * trimH,
      };
      ctx.save();
      roundPath(ctx, fr.x, fr.y, fr.w, fr.h, p.rad * trimW);
      ctx.clip();
      drawPhoto(ctx, input.photo, fr, input.transform);
      ctx.restore();
    }
    drawPlateFields(ctx, input, trimW, trimH, bleed);
    return;
  }

  const art = input.side === "front" ? input.template.frontArt : input.template.backArt;
  const skipText = orientation === "portrait";
  for (const op of art) {
    if (op.op === "text") continue;
    drawOp(ctx, op, trimW, trimH, bleed, fullW, fullH, skipText);
  }

  if (input.side === "front") {
    const p = orientation === "landscape" ? input.template.photo : portraitPhoto(input.template.photo);
    const fr = {
      x: bleed + p.x * trimW,
      y: bleed + p.y * trimH,
      w: p.w * trimW,
      h: p.h * trimH,
      rad: p.rad * (orientation === "landscape" ? TRIM.w : trimW),
    };
    ctx.save();
    roundPath(ctx, fr.x, fr.y, fr.w, fr.h, fr.rad);
    ctx.clip();
    ctx.fillStyle = "#F7E7C6";
    ctx.fillRect(fr.x, fr.y, fr.w, fr.h);
    if (input.photo) drawPhoto(ctx, input.photo, fr, input.transform);
    else drawAvatar(ctx, fr.x, fr.y, fr.w, fr.h, input.template.id);
    ctx.restore();
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = Math.max(2, trimW * 0.004);
    roundPath(ctx, fr.x, fr.y, fr.w, fr.h, fr.rad);
    ctx.stroke();
  }

  for (const op of art) {
    if (op.op !== "text") continue;
    drawOp(ctx, op, trimW, trimH, bleed, fullW, fullH, skipText);
  }

  ctx.save();
  ctx.beginPath();
  ctx.rect(bleed, bleed, trimW, trimH);
  ctx.clip();

  const sideFields = input.template.fields.filter((f) => f.side === input.side);
  const stack = sideFields.filter((f) => f.font !== "script");
  sideFields.forEach((field) => {
    const index = field.font === "script" ? 0 : stack.indexOf(field);
    const box = layoutField(field, index, stack.length, orientation, trimW, trimH, bleed);
    const typed = (input.fields[field.id] || "").trim();
    const raw = typed || (input.placeholders ? field.sample : "");
    drawFieldText(ctx, field, raw, box, trimH, !typed && input.placeholders);
  });

  const marks = input.template.marks.filter((m) => m.side === input.side);
  marks.forEach((mark, i) => {
    const box = markBox(mark, orientation, i, trimW, trimH, bleed);
    const seed = (mark.field && input.fields[mark.field]) || input.template.id;
    if (mark.kind === "barcode") drawBarcode(ctx, box.x, box.y, box.w, box.h, seed);
    else drawQr(ctx, box.x, box.y, box.w, box.h, seed);
  });

  if (input.template.holo.side === input.side) {
    const h = orientation === "portrait" ? { x: 0.8, y: 0.28, s: 0.16 } : input.template.holo;
    drawHolo(ctx, bleed + h.x * trimW, bleed + h.y * trimH, h.s * trimW);
  }

  ctx.restore();

  ctx.save();
  ctx.strokeStyle = "rgba(255, 214, 140, 0.75)";
  ctx.lineWidth = 2;
  const inset = 12;
  const radius = orientation === "landscape" ? 34 : 34;
  roundPath(ctx, bleed + inset, bleed + inset, trimW - inset * 2, trimH - inset * 2, radius);
  ctx.stroke();
  ctx.restore();
}

export function renderCanvas(canvas: HTMLCanvasElement, cssW: number, cssH: number, input: DrawInput) {
  const dpr = Math.min(2, typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1);
  const w = Math.max(2, Math.round(cssW * dpr));
  const h = Math.max(2, Math.round(cssH * dpr));
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  paintCard(ctx, w, h, input);
}

export function renderThumb(input: DrawInput, width = 420) {
  const size = pixelSize(input.orientation, false);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = Math.round(width * (size.h / size.w));
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  paintCard(ctx, canvas.width, canvas.height, { ...input, bleed: false, placeholders: false });
  return canvas.toDataURL("image/jpeg", 0.72);
}

export async function renderPrint(input: DrawInput, bleed: boolean) {
  const size = pixelSize(input.orientation, bleed);
  const canvas = document.createElement("canvas");
  canvas.width = size.w;
  canvas.height = size.h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas unavailable");
  if (input.side === "front") await whenPlate(input.template.plate);
  paintCard(ctx, size.w, size.h, { ...input, bleed, placeholders: false });
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("could not export png"))), "image/png");
  });
  return blob;
}

export function downloadBlob(blob: Blob, filename: string) {
  const a = document.createElement("a");
  const url = URL.createObjectURL(blob);
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

let lastFiles: { name: string; blob: Blob }[] = [];
export function setLastFiles(files: { name: string; blob: Blob }[]) {
  lastFiles = files;
}
export function getLastFiles() {
  return lastFiles;
}
