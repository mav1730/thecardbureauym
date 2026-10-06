export type Side = "front" | "back";
export type Orientation = "landscape" | "portrait";
export type FontRole = "display" | "sans" | "mono" | "script";
export type Glow = "tomato" | "mustard" | "mint" | "peri" | "ink";

export type ArtOp =
  | { op: "rect"; x: number; y: number; w: number; h: number; c: string; rad?: number }
  | { op: "circle"; x: number; y: number; r: number; c: string }
  | { op: "dots"; c: string; gap: number; rad: number; alpha?: number }
  | { op: "diag"; c: string; gap: number; width: number; alpha?: number }
  | { op: "hlines"; c: string; gap: number; width: number; alpha?: number }
  | { op: "waves"; y: number; c: string; amp: number; cycles: number; width: number; alpha?: number }
  | {
      op: "text";
      text: string;
      x: number;
      y: number;
      size: number;
      c: string;
      font?: FontRole;
      align?: "left" | "center" | "right";
      rot?: number;
    };

export type FieldDef = {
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
  /** Flat colour used to cover baked plate text before drawing a custom value. */
  wipe?: string;
};

export type Mark = {
  kind: "barcode" | "qr";
  x: number;
  y: number;
  w: number;
  h: number;
  side: Side;
  field?: string;
};

export type Template = {
  id: string;
  name: string;
  blurb: string;
  priceReady: number;
  priceCustom: number;
  glow: Glow;
  sticker: string;
  frontBg: string;
  backBg: string;
  frontArt: ArtOp[];
  backArt: ArtOp[];
  /** Finished front artwork. When set, the front is this image, not drawn type. */
  plate?: string;
  photo: { x: number; y: number; w: number; h: number; rad: number };
  holo: { x: number; y: number; s: number; side: Side };
  marks: Mark[];
  fields: FieldDef[];
};

export type Transform = { zoom: number; panX: number; panY: number; rot: number };

export const DEFAULT_TRANSFORM: Transform = { zoom: 1, panX: 0, panY: 0, rot: 0 };

export type CartItem = {
  id: string;
  templateId: string;
  variant: "ready" | "custom";
  orientation: Orientation;
  fields: Record<string, string>;
  transform: Transform;
  photoKey: string | null;
  photoW: number;
  photoH: number;
  qty: number;
  unitPrice: number;
  thumb: string;
};

export type DrawInput = {
  template: Template;
  side: Side;
  orientation: Orientation;
  fields: Record<string, string>;
  photo: CanvasImageSource | null;
  transform: Transform;
  bleed: boolean;
  placeholders: boolean;
};
