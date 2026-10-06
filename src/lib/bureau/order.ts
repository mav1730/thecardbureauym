import { CONFIG, inr } from "./config";
import { downloadBlob, renderPrint, setLastFiles } from "./render";
import type { CartItem, Template } from "./types";

export type PrintFile = { name: string; blob: Blob };

export async function filesForItem(item: CartItem, template: Template, photo: CanvasImageSource | null) {
  const files: PrintFile[] = [];
  const sides = ["front", "back"] as const;
  for (const side of sides) {
    for (const bleed of [false, true]) {
      const blob = await renderPrint(
        {
          template,
          side,
          orientation: item.orientation,
          fields: item.fields,
          photo,
          transform: item.transform,
          bleed,
          placeholders: false,
        },
        bleed,
      );
      const tag = bleed ? "bleed" : "trim";
      files.push({
        name: `${template.id}-${item.orientation}-${side}-${tag}.png`,
        blob,
      });
    }
  }
  return files;
}

function crc32(data: Uint8Array) {
  let c = ~0;
  for (let i = 0; i < data.length; i++) {
    c ^= data[i]!;
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return ~c >>> 0;
}

export async function zipFiles(files: PrintFile[]) {
  const parts: BlobPart[] = [];
  const central: BlobPart[] = [];
  let offset = 0;
  const enc = new TextEncoder();
  const asPart = (bytes: Uint8Array): ArrayBuffer =>
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
  for (const file of files) {
    const name = enc.encode(file.name);
    const data = new Uint8Array(await file.blob.arrayBuffer());
    const crc = crc32(data);
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    local.setUint16(4, 20, true);
    local.setUint32(14, crc, true);
    local.setUint32(18, data.length, true);
    local.setUint32(22, data.length, true);
    local.setUint16(26, name.length, true);
    parts.push(local.buffer, asPart(name), asPart(data));
    const cen = new DataView(new ArrayBuffer(46));
    cen.setUint32(0, 0x02014b50, true);
    cen.setUint16(4, 20, true);
    cen.setUint16(6, 20, true);
    cen.setUint32(16, crc, true);
    cen.setUint32(20, data.length, true);
    cen.setUint32(24, data.length, true);
    cen.setUint16(28, name.length, true);
    cen.setUint32(42, offset, true);
    central.push(cen.buffer, asPart(name));
    offset += 30 + name.length + data.length;
  }
  let centralSize = 0;
  for (const chunk of central) centralSize += chunk instanceof ArrayBuffer ? chunk.byteLength : (chunk as Blob).size;
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, files.length, true);
  end.setUint16(10, files.length, true);
  end.setUint32(12, centralSize, true);
  end.setUint32(16, offset, true);
  return new Blob([...parts, ...central, end.buffer], { type: "application/zip" });
}

export async function downloadFiles(files: PrintFile[], orderId: string) {
  const zipBlob = await zipFiles(files);
  const zip = { name: `${orderId}-print-files.zip`, blob: zipBlob };
  downloadBlob(zip.blob, zip.name);
  setLastFiles([zip, ...files]);
  return zip;
}

export function orderSummary(opts: {
  id: string;
  buyer: { name: string; phone: string; email: string; address: string; pincode: string };
  lines: { title: string; variant: string; qty: number; line: number; orientation: string }[];
  shipping: number;
  total: number;
  code: string;
}) {
  const items = opts.lines
    .map((line, i) => `${i + 1}. ${line.title} · ${line.variant} · ${line.orientation} · x${line.qty} · ${inr(line.line)}`)
    .join("\n");
  return [
    `new order ${opts.id} — ${CONFIG.brand}`,
    `name: ${opts.buyer.name}`,
    `phone: ${opts.buyer.phone}`,
    `email: ${opts.buyer.email}`,
    `address: ${opts.buyer.address}`,
    `pincode: ${opts.buyer.pincode}`,
    "items:",
    items,
    `shipping: ${opts.shipping === 0 ? "free" : inr(opts.shipping)}${opts.code ? ` (${opts.code})` : ""}`,
    `total: ${inr(opts.total)}`,
    "print files downloaded as a zip: front and back, trim and 3mm bleed, 300 dpi. i'll send them in this chat.",
    "made to order. i've checked spelling and photo.",
  ].join("\n");
}

export function whatsappUrl(text: string) {
  const digits = CONFIG.whatsappNumber.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}
