import type { FieldDef, FontRole, Side, Template } from "./types";
import { loadPlate } from "./render";

type FieldSeed = {
  id: string;
  label: string;
  sample: string;
  max: number;
  side: Side;
  x: number;
  y: number;
  w: number;
  h: number;
  size: number;
  color: string;
  font: FontRole;
  align?: "left" | "center" | "right";
  upper?: boolean;
  lines?: number;
  kicker?: string;
  kickerColor?: string;
  wipe?: string;
};

function F(f: FieldSeed): FieldDef {
  return f;
}

const none = { x: 0, y: 0, w: 0, h: 0, rad: 0 };

export const TEMPLATES: Template[] = [
  {
    id: "quiet",
    name: "quiet outcomes",
    blurb: "desk 4, cover trade listed, blood type politely missing. the front is the plate.",
    priceReady: 249,
    priceCustom: 369,
    glow: "mint",
    sticker: "desk",
    frontBg: "#efe6d4",
    backBg: "#f4efe2",
    plate: "/cards/quiet.jpg",
    frontArt: [],
    backArt: [
      { op: "rect", x: 0, y: 0, w: 1, h: 0.18, c: "#1e3a32" },
      { op: "text", text: "IF ASKED", x: 0.06, y: 0.045, size: 0.07, c: "#efe6d4", font: "display" },
      { op: "text", text: "the front is the credential. this side is what you actually say.", x: 0.06, y: 0.24, size: 0.03, c: "#1e3a32", font: "sans" },
    ],
    photo: { x: 0.074, y: 0.157, w: 0.268, h: 0.54, rad: 0.002 },
    holo: { x: 0.86, y: 0.48, s: 0.11, side: "back" },
    marks: [{ kind: "barcode", x: 0.06, y: 0.84, w: 0.55, h: 0.09, side: "back", field: "serial" }],
    fields: [
      F({ id: "name", label: "name", sample: "Ren Sato", max: 24, side: "front", x: 0.536, y: 0.368, w: 0.39, h: 0.078, size: 0.046, color: "#1e3a32", font: "sans", upper: true, wipe: "#f4efe6" }),
      F({ id: "serial", label: "serial", sample: "QOB-4419-F", max: 16, side: "front", x: 0.536, y: 0.249, w: 0.39, h: 0.078, size: 0.042, color: "#1e3a32", font: "mono", upper: true, wipe: "#f4efe6" }),
      F({ id: "note", label: "if asked", sample: "lilies, no witnesses", max: 48, side: "front", x: 0.536, y: 0.606, w: 0.39, h: 0.066, size: 0.032, color: "#1e3a32", font: "sans", wipe: "#f4efe6" }),
      F({ id: "sign", label: "signature", sample: "Ren", max: 22, side: "back", x: 0.52, y: 0.46, w: 0.28, h: 0.15, size: 0.065, color: "#1e3a32", font: "script", kicker: "signed", kickerColor: "#5d6b62" }),
    ],
  },
  {
    id: "ledgerhall",
    name: "copper chit",
    blurb: "debt-backed, tab still open. rats and slimes do not file complaints.",
    priceReady: 239,
    priceCustom: 349,
    glow: "tomato",
    sticker: "debt",
    frontBg: "#c4a06a",
    backBg: "#e6d0a8",
    plate: "/cards/ledgerhall.jpg",
    frontArt: [],
    backArt: [
      { op: "rect", x: 0, y: 0, w: 0.045, h: 1, c: "#6b2a1a" },
      { op: "text", text: "THE TAB", x: 0.1, y: 0.06, size: 0.08, c: "#6b2a1a", font: "display" },
      { op: "text", text: "copper clears when the quarry does. it does not.", x: 0.1, y: 0.22, size: 0.03, c: "#3a2418", font: "sans" },
    ],
    photo: none,
    holo: { x: 0.86, y: 0.46, s: 0.11, side: "back" },
    marks: [{ kind: "barcode", x: 0.1, y: 0.84, w: 0.55, h: 0.09, side: "back", field: "number" }],
    fields: [
      F({ id: "name", label: "name", sample: "Toren Vale", max: 24, side: "back", x: 0.1, y: 0.32, w: 0.58, h: 0.14, size: 0.048, color: "#3a2418", font: "display", kicker: "debtor", kickerColor: "#6b2a1a" }),
      F({ id: "number", label: "chit no.", sample: "LH-C-2204", max: 14, side: "back", x: 0.1, y: 0.48, w: 0.4, h: 0.13, size: 0.038, color: "#3a2418", font: "mono", upper: true, kicker: "no.", kickerColor: "#6b2a1a" }),
      F({ id: "sign", label: "signature", sample: "Toren", max: 22, side: "back", x: 0.54, y: 0.46, w: 0.28, h: 0.15, size: 0.065, color: "#6b2a1a", font: "script", kicker: "signed", kickerColor: "#6b2a1a" }),
      F({ id: "note", label: "quarry", sample: "rats, slimes, unpaid", max: 42, side: "back", x: 0.1, y: 0.64, w: 0.62, h: 0.16, size: 0.03, color: "#3a2418", font: "sans", lines: 2, kicker: "against", kickerColor: "#6b2a1a" }),
    ],
  },
  {
    id: "seika",
    name: "seika pass",
    blurb: "containment homeroom. tea ceremony is mandatory, and it is for the curse.",
    priceReady: 239,
    priceCustom: 359,
    glow: "peri",
    sticker: "campus",
    frontBg: "#0e1a33",
    backBg: "#101a30",
    plate: "/cards/seika.jpg",
    frontArt: [],
    backArt: [
      { op: "rect", x: 0, y: 0, w: 1, h: 0.16, c: "#d7c39a" },
      { op: "text", text: "STUDENT FILE", x: 0.06, y: 0.04, size: 0.065, c: "#101a30", font: "display" },
      { op: "text", text: "summoning stays revoked until the ceiling is empty.", x: 0.06, y: 0.24, size: 0.028, c: "#d7c39a", font: "sans" },
    ],
    photo: { x: 0.688, y: 0.236, w: 0.263, h: 0.57, rad: 0.004 },
    holo: { x: 0.86, y: 0.8, s: 0.1, side: "back" },
    marks: [{ kind: "qr", x: 0.7, y: 0.34, w: 0.22, h: 0.34, side: "back", field: "number" }],
    fields: [
      F({ id: "name", label: "name", sample: "Aoi Minase", max: 24, side: "front", x: 0.168, y: 0.247, w: 0.48, h: 0.14, size: 0.072, color: "#e6d3a4", font: "display", upper: true, wipe: "#0e1830" }),
      F({ id: "number", label: "id", sample: "SKA-1C-088", max: 14, side: "front", x: 0.205, y: 0.826, w: 0.28, h: 0.06, size: 0.034, color: "#e6d3a4", font: "mono", upper: true, wipe: "#0e1830" }),
      F({ id: "note", label: "homeroom", sample: "1-C, containment", max: 36, side: "front", x: 0.205, y: 0.439, w: 0.42, h: 0.06, size: 0.03, color: "#e6d3a4", font: "sans", wipe: "#0e1830" }),
      F({ id: "sign", label: "signature", sample: "Aoi", max: 22, side: "back", x: 0.06, y: 0.74, w: 0.42, h: 0.12, size: 0.06, color: "#f3ead8", font: "script", kicker: "signed", kickerColor: "#9aa6c8" }),
    ],
  },
  {
    id: "halekoa",
    name: "halekoa permit",
    blurb: "provisional, island roads only. the clerk did not look up. it expires the day it was issued.",
    priceReady: 229,
    priceCustom: 349,
    glow: "mustard",
    sticker: "island",
    frontBg: "#e4d3a8",
    backBg: "#efe2c4",
    plate: "/cards/halekoa.jpg",
    frontArt: [],
    backArt: [
      { op: "rect", x: 0, y: 0, w: 1, h: 0.2, c: "#1a1a1a" },
      { op: "text", text: "CLERK COPY", x: 0.05, y: 0.05, size: 0.075, c: "#efe2c4", font: "display" },
      { op: "text", text: "thermal temporary. do not laminate. it already knows.", x: 0.05, y: 0.26, size: 0.028, c: "#1a1a1a", font: "sans" },
    ],
    photo: { x: 0.732, y: 0.389, w: 0.216, h: 0.426, rad: 0.002 },
    holo: { x: 0.88, y: 0.48, s: 0.1, side: "back" },
    marks: [{ kind: "barcode", x: 0.05, y: 0.84, w: 0.55, h: 0.09, side: "back", field: "number" }],
    fields: [
      F({ id: "name", label: "name", sample: "Fogell L", max: 22, side: "front", x: 0.139, y: 0.358, w: 0.32, h: 0.048, size: 0.03, color: "#1a1a1a", font: "sans", upper: true, wipe: "#d9c7a0" }),
      F({ id: "number", label: "no.", sample: "HK-2008-441", max: 16, side: "front", x: 0.117, y: 0.52, w: 0.36, h: 0.046, size: 0.028, color: "#1a1a1a", font: "mono", upper: true, wipe: "#d9c7a0" }),
      F({ id: "note", label: "class", sample: "Class provisional, island roads only", max: 42, side: "front", x: 0.05, y: 0.598, w: 0.55, h: 0.046, size: 0.026, color: "#1a1a1a", font: "sans", wipe: "#d9c7a0" }),
      F({ id: "sign", label: "signature", sample: "Fogell", max: 22, side: "back", x: 0.58, y: 0.32, w: 0.28, h: 0.15, size: 0.06, color: "#1a1a1a", font: "script", kicker: "clerk", kickerColor: "#5c564c" }),
    ],
  },
  {
    id: "cedarline",
    name: "cedarline key",
    blurb: "room 217 is still checked in. ice is on 2. housekeeping has stopped knocking.",
    priceReady: 249,
    priceCustom: 359,
    glow: "ink",
    sticker: "night",
    frontBg: "#14241e",
    backBg: "#101c18",
    plate: "/cards/cedarline.jpg",
    frontArt: [],
    backArt: [
      { op: "rect", x: 0, y: 0, w: 1, h: 0.14, c: "#c4b48a" },
      { op: "text", text: "NIGHT DESK", x: 0.05, y: 0.035, size: 0.065, c: "#14241e", font: "display" },
      { op: "text", text: "do not duplicate. the thing in the hall is not a guest.", x: 0.05, y: 0.22, size: 0.028, c: "#e7dcc4", font: "sans" },
    ],
    photo: none,
    holo: { x: 0.86, y: 0.36, s: 0.11, side: "back" },
    marks: [{ kind: "barcode", x: 0.05, y: 0.84, w: 0.52, h: 0.09, side: "back", field: "room" }],
    fields: [
      F({ id: "name", label: "guest", sample: "still checked in", max: 28, side: "back", x: 0.05, y: 0.32, w: 0.62, h: 0.13, size: 0.044, color: "#f3ead8", font: "display", kicker: "status", kickerColor: "#c4b48a" }),
      F({ id: "room", label: "room", sample: "217", max: 8, side: "back", x: 0.05, y: 0.48, w: 0.28, h: 0.14, size: 0.064, color: "#f3ead8", font: "display", kicker: "room", kickerColor: "#c4b48a" }),
      F({ id: "note", label: "desk note", sample: "ice on 2. do not knock.", max: 42, side: "back", x: 0.36, y: 0.48, w: 0.36, h: 0.16, size: 0.03, color: "#e7dcc4", font: "sans", lines: 2, kicker: "note", kickerColor: "#c4b48a" }),
      F({ id: "sign", label: "signature", sample: "night desk", max: 22, side: "back", x: 0.05, y: 0.66, w: 0.45, h: 0.14, size: 0.058, color: "#c4b48a", font: "script", kicker: "signed", kickerColor: "#8a8474" }),
    ],
  },
  {
    id: "rivoli",
    name: "rivoli crew",
    blurb: "tuesday. inside man's cousin, unbriefed. linen, service elevator, nowhere with a carpet.",
    priceReady: 249,
    priceCustom: 369,
    glow: "tomato",
    sticker: "tuesday",
    frontBg: "#111111",
    backBg: "#141414",
    plate: "/cards/rivoli.jpg",
    frontArt: [],
    backArt: [
      { op: "rect", x: 0, y: 0, w: 1, h: 0.12, c: "#8e1d1d" },
      { op: "text", text: "UNBRIEFED", x: 0.05, y: 0.025, size: 0.065, c: "#f4efe2", font: "display" },
      { op: "text", text: "do not wave at the cameras. they remember cousins.", x: 0.05, y: 0.2, size: 0.028, c: "#f4efe2", font: "sans" },
    ],
    photo: { x: 0.04, y: 0.52, w: 0.25, h: 0.38, rad: 0.002 },
    holo: { x: 0.88, y: 0.46, s: 0.1, side: "back" },
    marks: [{ kind: "barcode", x: 0.05, y: 0.84, w: 0.55, h: 0.09, side: "back", field: "name" }],
    fields: [
      F({ id: "name", label: "name", sample: "Danny Ruiz", max: 24, side: "front", x: 0.326, y: 0.575, w: 0.6, h: 0.11, size: 0.052, color: "#f4efe2", font: "display", upper: true, wipe: "#111111" }),
      F({ id: "note", label: "access", sample: "linen. service elevator. no carpet.", max: 48, side: "front", x: 0.4, y: 0.71, w: 0.55, h: 0.04, size: 0.022, color: "#d0d0d0", font: "sans", wipe: "#111111" }),
      F({ id: "role", label: "cover", sample: "inside man's cousin", max: 32, side: "back", x: 0.05, y: 0.46, w: 0.7, h: 0.12, size: 0.032, color: "#f4efe2", font: "sans", kicker: "cover", kickerColor: "#9a9a9a" }),
      F({ id: "sign", label: "signature", sample: "Danny", max: 22, side: "back", x: 0.6, y: 0.3, w: 0.22, h: 0.14, size: 0.058, color: "#f4efe2", font: "script" }),
    ],
  },
  {
    id: "district",
    name: "district 4",
    blurb: "superhuman registry. power: mildly concerning. associates: redacted, and also dave.",
    priceReady: 249,
    priceCustom: 369,
    glow: "mustard",
    sticker: "civic",
    frontBg: "#2c2a26",
    backBg: "#1c1b18",
    plate: "/cards/district.jpg",
    frontArt: [],
    backArt: [
      { op: "rect", x: 0, y: 0, w: 1, h: 0.16, c: "#c6b48a" },
      { op: "text", text: "MUNICIPAL", x: 0.05, y: 0.04, size: 0.07, c: "#1c1b18", font: "display" },
      { op: "text", text: "no capes in municipal buildings. the revolving door remembers.", x: 0.05, y: 0.24, size: 0.026, c: "#e7dcc4", font: "sans" },
    ],
    photo: { x: 0.65, y: 0.07, w: 0.33, h: 0.6, rad: 0.012 },
    holo: { x: 0.86, y: 0.8, s: 0.1, side: "back" },
    marks: [{ kind: "qr", x: 0.68, y: 0.34, w: 0.22, h: 0.32, side: "back", field: "number" }],
    fields: [
      F({ id: "name", label: "bearer", sample: "Maya Sen", max: 24, side: "front", x: 0.158, y: 0.236, w: 0.42, h: 0.06, size: 0.036, color: "#f4efe2", font: "display", upper: true, wipe: "#1c1b18" }),
      F({ id: "number", label: "civic no.", sample: "D4-2291", max: 12, side: "front", x: 0.158, y: 0.334, w: 0.42, h: 0.055, size: 0.03, color: "#f4efe2", font: "mono", upper: true, wipe: "#1c1b18" }),
      F({ id: "note", label: "alias", sample: "not the one from the group chat", max: 42, side: "front", x: 0.156, y: 0.528, w: 0.44, h: 0.05, size: 0.024, color: "#e7dcc4", font: "sans", wipe: "#1c1b18" }),
      F({ id: "sign", label: "signature", sample: "Maya", max: 22, side: "back", x: 0.05, y: 0.76, w: 0.4, h: 0.1, size: 0.055, color: "#c6b48a", font: "script" }),
    ],
  },
];

if (typeof window !== "undefined") {
  for (const template of TEMPLATES) {
    if (template.plate) loadPlate(template.plate);
  }
}

export function getTemplate(id: string) {
  return TEMPLATES.find((t) => t.id === id) ?? null;
}

export function sampleFields(template: Template) {
  const fields: Record<string, string> = {};
  for (const field of template.fields) fields[field.id] = field.sample;
  return fields;
}

export function emptyFields(template: Template) {
  const fields: Record<string, string> = {};
  for (const field of template.fields) fields[field.id] = "";
  return fields;
}
