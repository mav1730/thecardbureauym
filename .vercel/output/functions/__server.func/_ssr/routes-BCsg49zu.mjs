import { i as __toESM } from "../_runtime.mjs";
import { K as require_react, b as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as create } from "../_libs/zustand.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-BCsg49zu.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* THE CARD BUREAU — shop config.
* Change the checkout block before going live. Nothing else needs a server.
*
* Checkout modes
* (a) whatsapp — default. Opens wa.me with an order summary and asks the
*     buyer to send the print files that just downloaded.
* (b) razorpay — set razorpayLink to a Payment Link or Payment Page URL.
*     Those links usually have a fixed amount on Razorpay's side, so create
*     the link for your real price (or one link per price) rather than
*     expecting the amount query to change the charge.
* (c) form — POST the order JSON (no image bytes) to a Formspree / Google
*     Form / webhook URL in formEndpoint.
*/
var CONFIG = {
	brand: "THE CARD BUREAU",
	tagline: "Your story, issued as a card.",
	checkoutMode: "whatsapp",
	/** Digits only, country code included, no plus sign. Replace before launch. */
	whatsappNumber: "919999999999",
	razorpayLink: "",
	formEndpoint: "",
	shipping: 49,
	freeShipAt: 599,
	freeShipCode: "FREESHIP",
	madeDays: "5–8 days",
	maxUploadBytes: 15728640,
	minPhotoW: 1011,
	minPhotoH: 638
};
function inr(n) {
	return "₹" + Math.round(n).toLocaleString("en-IN");
}
function parseHash(hash) {
	const [path, query = ""] = ((hash || "").replace(/^#/, "") || "/").split("?");
	const parts = path.split("/").filter(Boolean).map((p) => decodeURIComponent(p));
	const params = new URLSearchParams(query);
	if (parts.length === 0) return { name: "home" };
	if (parts[0] === "shop") return { name: "shop" };
	if (parts[0] === "product" && parts[1]) return {
		name: "product",
		id: parts[1]
	};
	if (parts[0] === "customise" && parts[1]) return {
		name: "edit",
		id: parts[1],
		item: params.get("item")
	};
	if (parts[0] === "cart") return { name: "cart" };
	if (parts[0] === "checkout") return { name: "checkout" };
	if (parts[0] === "thanks") return { name: "thanks" };
	if (parts[0] === "faq") return { name: "faq" };
	if (parts[0] === "policies") return { name: "policies" };
	return { name: "missing" };
}
function routeKey(route) {
	if (route.name === "product" || route.name === "edit") return `${route.name}:${route.id}:${"item" in route ? route.item : ""}`;
	return route.name;
}
function titleFor(route) {
	const brand = "THE CARD BUREAU";
	switch (route.name) {
		case "home": return brand;
		case "shop": return `shop · ${brand}`;
		case "product": return `card · ${brand}`;
		case "edit": return `customise · ${brand}`;
		case "cart": return `cart · ${brand}`;
		case "checkout": return `checkout · ${brand}`;
		case "thanks": return `order placed · ${brand}`;
		case "faq": return `faq · ${brand}`;
		case "policies": return `policies · ${brand}`;
		case "missing": return `not found · ${brand}`;
		default: return brand;
	}
}
var DB_NAME = "tcb-photos";
var STORE = "photos";
function openDb() {
	return new Promise((resolve, reject) => {
		const req = indexedDB.open(DB_NAME, 1);
		req.onupgradeneeded = () => {
			if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE);
		};
		req.onsuccess = () => resolve(req.result);
		req.onerror = () => reject(req.error ?? /* @__PURE__ */ new Error("could not open photo store"));
	});
}
function done(tx) {
	return new Promise((resolve, reject) => {
		tx.oncomplete = () => resolve();
		tx.onerror = () => reject(tx.error ?? /* @__PURE__ */ new Error("photo store failed"));
		tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("photo store aborted"));
	});
}
async function idbPut(key, blob) {
	const db = await openDb();
	try {
		const tx = db.transaction(STORE, "readwrite");
		tx.objectStore(STORE).put(blob, key);
		await done(tx);
	} finally {
		db.close();
	}
}
async function idbGet(key) {
	const db = await openDb();
	try {
		const tx = db.transaction(STORE, "readonly");
		const req = tx.objectStore(STORE).get(key);
		const blob = await new Promise((resolve, reject) => {
			req.onsuccess = () => resolve(req.result ?? null);
			req.onerror = () => reject(req.error ?? /* @__PURE__ */ new Error("could not read photo"));
		});
		await done(tx);
		return blob;
	} finally {
		db.close();
	}
}
async function idbDel(key) {
	const db = await openDb();
	try {
		const tx = db.transaction(STORE, "readwrite");
		tx.objectStore(STORE).delete(key);
		await done(tx);
	} finally {
		db.close();
	}
}
var KEY = "tcb-cart-v1";
var SHIP_KEY = "tcb-freeship-used";
function readItems() {
	try {
		const raw = localStorage.getItem(KEY);
		if (!raw) return [];
		const data = JSON.parse(raw);
		return Array.isArray(data.items) ? data.items : [];
	} catch {
		return [];
	}
}
function writeItems(items) {
	const payload = (list) => JSON.stringify({ items: list });
	try {
		localStorage.setItem(KEY, payload(items));
		return "ok";
	} catch {
		try {
			localStorage.setItem(KEY, payload(items.map((item) => ({
				...item,
				thumb: ""
			}))));
			return "trimmed";
		} catch {
			return "full";
		}
	}
}
var useCart = create((set, get) => ({
	items: [],
	hydrated: false,
	freeshipUsed: false,
	notice: "",
	hydrate: () => {
		if (get().hydrated) return;
		let used = false;
		try {
			used = localStorage.getItem(SHIP_KEY) === "1";
		} catch {
			used = false;
		}
		set({
			items: readItems(),
			freeshipUsed: used,
			hydrated: true
		});
	},
	add: async (item, photo) => {
		if (photo && item.photoKey) try {
			await idbPut(item.photoKey, photo);
		} catch {
			set({ notice: "the photo couldn't be saved in this browser. try a smaller file." });
			return "full";
		}
		const items = get().items;
		const next = items.some((i) => i.id === item.id) ? items.map((i) => i.id === item.id ? item : i) : [...items, item];
		const result = writeItems(next);
		if (result === "full") {
			set({ notice: "this browser's storage is full. remove a card and try again." });
			return result;
		}
		set({
			items: next,
			notice: result === "trimmed" ? "saved the order, but preview thumbnails were trimmed to fit storage." : ""
		});
		return result;
	},
	remove: (id) => {
		const item = get().items.find((i) => i.id === id);
		if (item?.photoKey) idbDel(item.photoKey).catch(() => void 0);
		const next = get().items.filter((i) => i.id !== id);
		writeItems(next);
		set({ items: next });
	},
	setQty: (id, qty) => {
		const nextQty = Math.max(1, Math.min(20, qty));
		const next = get().items.map((i) => i.id === id ? {
			...i,
			qty: nextQty
		} : i);
		writeItems(next);
		set({ items: next });
	},
	clear: () => {
		for (const item of get().items) if (item.photoKey) idbDel(item.photoKey).catch(() => void 0);
		writeItems([]);
		set({ items: [] });
	},
	markFreeship: () => {
		try {
			localStorage.setItem(SHIP_KEY, "1");
		} catch {}
		set({ freeshipUsed: true });
	},
	setNotice: (notice) => set({ notice })
}));
function quote(subtotal, code, used, hasItems) {
	const normalized = code.trim().toUpperCase();
	const known = normalized === CONFIG.freeShipCode;
	const codeOk = known && !used && hasItems;
	const thresholdFree = hasItems && subtotal >= CONFIG.freeShipAt;
	const fee = !hasItems || codeOk || thresholdFree ? 0 : CONFIG.shipping;
	return {
		subtotal,
		fee,
		total: subtotal + fee,
		codeOk,
		known,
		rejected: Boolean(normalized) && !known,
		usedAlready: known && used,
		thresholdFree,
		progress: Math.min(1, subtotal / CONFIG.freeShipAt),
		away: Math.max(0, CONFIG.freeShipAt - subtotal)
	};
}
/** 300 DPI CR80. 85.6mm × 54mm → 1011 × 638. 3mm bleed → 36px. */
var TRIM = {
	w: 1011,
	h: 638
};
var FONT = {
	display: "\"Archivo Black\", \"Arial Black\", Impact, sans-serif",
	sans: "\"Space Grotesk\", system-ui, sans-serif",
	mono: "\"Space Mono\", ui-monospace, monospace",
	script: "\"Caveat\", \"Segoe Script\", cursive"
};
var plateImages = /* @__PURE__ */ new Map();
function loadPlate(src) {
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
function whenPlate(src) {
	if (!src) return Promise.resolve();
	const img = loadPlate(src);
	if (!img || img.complete && img.naturalWidth > 0) return Promise.resolve();
	if (img.complete) return Promise.resolve();
	return new Promise((resolve) => {
		const done = () => resolve();
		img.addEventListener("load", done, { once: true });
		img.addEventListener("error", done, { once: true });
	});
}
function sourceSize(img) {
	if ("naturalWidth" in img && Number(img.naturalWidth) > 0) return {
		w: Number(img.naturalWidth),
		h: Number(img.naturalHeight)
	};
	if ("width" in img) return {
		w: Number(img.width),
		h: Number(img.height)
	};
	return {
		w: 0,
		h: 0
	};
}
function drawCover(ctx, img, x, y, w, h) {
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
function pixelSize(orientation, bleed) {
	const w = orientation === "landscape" ? TRIM.w : TRIM.h;
	const h = orientation === "landscape" ? TRIM.h : TRIM.w;
	return bleed ? {
		w: w + 72,
		h: h + 72
	} : {
		w,
		h
	};
}
function hashString(s) {
	let h = 2166136261;
	for (let i = 0; i < s.length; i++) {
		h ^= s.charCodeAt(i);
		h = Math.imul(h, 16777619);
	}
	return h >>> 0;
}
function roundPath(ctx, x, y, w, h, r) {
	const rad = Math.max(0, Math.min(r, w / 2, h / 2));
	ctx.beginPath();
	ctx.moveTo(x + rad, y);
	ctx.arcTo(x + w, y, x + w, y + h, rad);
	ctx.arcTo(x + w, y + h, x, y + h, rad);
	ctx.arcTo(x, y + h, x, y, rad);
	ctx.arcTo(x, y, x + w, y, rad);
	ctx.closePath();
}
function expand(x, y, w, h, trimW, trimH, bleed) {
	let rx = bleed + x * trimW;
	let ry = bleed + y * trimH;
	let rw = w * trimW;
	let rh = h * trimH;
	if (x <= .001) {
		rx -= bleed;
		rw += bleed;
	}
	if (y <= .001) {
		ry -= bleed;
		rh += bleed;
	}
	if (x + w >= .999) rw += bleed;
	if (y + h >= .999) rh += bleed;
	return {
		x: rx,
		y: ry,
		w: rw,
		h: rh
	};
}
function drawOp(ctx, op, trimW, trimH, bleed, fullW, fullH, skipText) {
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
		for (let y = op.gap / 2; y < fullH; y += op.gap) for (let x = op.gap / 2; x < fullW; x += op.gap) {
			ctx.beginPath();
			ctx.arc(x, y, op.rad, 0, Math.PI * 2);
			ctx.fill();
		}
	} else if (op.op === "diag") {
		ctx.translate(fullW / 2, fullH / 2);
		ctx.rotate(-.55);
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
			const y = y0 + Math.sin(x / trimW * op.cycles * Math.PI * 2) * op.amp * trimH;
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
		if (op.align === "center" && op.x < .2) {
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
function drawAvatar(ctx, x, y, w, h, seed) {
	const n = hashString(seed);
	const skins = [
		"#F6D3B8",
		"#E0A57A",
		"#C68642",
		"#8D5524",
		"#F1C6A8",
		"#A86B45"
	];
	const hairs = [
		"#111111",
		"#3A2A22",
		"#FFC93C",
		"#5C3317",
		"#2A2A2A",
		"#6E3B2E"
	];
	const shirts = [
		"#FF4D3D",
		"#8FA8FF",
		"#5EE6A8",
		"#FFC93C",
		"#111111",
		"#FFF4E0"
	];
	const skin = skins[n % skins.length];
	const hair = hairs[(n >> 3) % hairs.length];
	const shirt = shirts[(n >> 6) % shirts.length];
	ctx.fillStyle = "#F4E2C4";
	ctx.fillRect(x, y, w, h);
	ctx.fillStyle = shirt;
	ctx.beginPath();
	ctx.ellipse(x + w / 2, y + h * 1.05, w * .46, h * .38, 0, Math.PI, 0);
	ctx.fill();
	ctx.fillStyle = skin;
	ctx.fillRect(x + w * .42, y + h * .58, w * .16, h * .14);
	ctx.beginPath();
	ctx.ellipse(x + w / 2, y + h * .4, w * .24, h * .26, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = hair;
	ctx.beginPath();
	ctx.ellipse(x + w / 2, y + h * .28, w * .26, h * .18, 0, Math.PI, 0, true);
	ctx.fill();
	if ((n >> 9) % 3 === 0) ctx.fillRect(x + w * .28, y + h * .18, w * .44, h * .08);
	ctx.fillStyle = "#111111";
	const eye = Math.max(1.5, w * .03);
	ctx.fillRect(x + w * .4, y + h * .4, eye, eye);
	ctx.fillRect(x + w * .55, y + h * .4, eye, eye);
	if ((n >> 8) % 3 === 0) {
		ctx.strokeStyle = "#111111";
		ctx.lineWidth = Math.max(1, w * .012);
		ctx.strokeRect(x + w * .34, y + h * .36, w * .14, h * .08);
		ctx.strokeRect(x + w * .52, y + h * .36, w * .14, h * .08);
	}
	ctx.strokeStyle = "#111111";
	ctx.lineWidth = Math.max(1.2, w * .014);
	ctx.beginPath();
	ctx.arc(x + w / 2, y + h * .46, w * .07, .15 * Math.PI, .85 * Math.PI);
	ctx.stroke();
}
function drawPhoto(ctx, img, frame, tr) {
	const iw = "width" in img ? Number(img.width) : 0;
	const ih = "height" in img ? Number(img.height) : 0;
	if (!iw || !ih) return;
	const scale = Math.max(frame.w / iw, frame.h / ih) * Math.max(1, tr.zoom);
	const dw = iw * scale;
	const dh = ih * scale;
	const spareX = Math.max(0, dw - frame.w);
	const spareY = Math.max(0, dh - frame.h);
	const cx = frame.x + frame.w / 2 + tr.panX * spareX * .5;
	const cy = frame.y + frame.h / 2 + tr.panY * spareY * .5;
	ctx.save();
	ctx.translate(cx, cy);
	ctx.rotate(tr.rot * Math.PI / 180);
	ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
	ctx.restore();
}
function wrapLines(ctx, text, maxW, maxLines) {
	if (maxLines <= 1) return {
		lines: [text],
		ok: ctx.measureText(text).width <= maxW + .5
	};
	const words = text.split(/\s+/).filter(Boolean);
	const lines = [];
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
	return {
		lines: lines.slice(0, maxLines),
		ok: lines.length <= maxLines && lines.every((ln) => ctx.measureText(ln).width <= maxW + .5)
	};
}
function drawFieldText(ctx, field, raw, box, cardH, muted) {
	const shown = field.upper ? raw.toUpperCase() : raw;
	ctx.save();
	ctx.beginPath();
	ctx.rect(box.x, box.y, box.w, box.h);
	ctx.clip();
	const spacing = ctx;
	spacing.letterSpacing = "0px";
	ctx.globalAlpha = muted ? .38 : 1;
	const align = field.align || "left";
	const x = align === "center" ? box.x + box.w / 2 : align === "right" ? box.x + box.w : box.x;
	let top = box.y;
	if (field.kicker) {
		const ks = Math.max(8, cardH * .026);
		ctx.font = `700 ${ks}px ${FONT.mono}`;
		ctx.fillStyle = field.kickerColor || field.color;
		ctx.textAlign = align;
		ctx.textBaseline = "top";
		ctx.fillText(field.kicker.toLowerCase(), x, box.y);
		top += ks * 1.25;
	}
	if (field.font === "script") {
		ctx.globalAlpha = .85;
		ctx.strokeStyle = field.color;
		ctx.lineWidth = Math.max(1, cardH * .003);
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
	const min = cardH * .02;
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
		size *= .92;
	}
	if (!drawn) {
		ctx.font = `${weight} ${min}px ${family}`;
		ctx.fillText(shown, x, top);
	}
	ctx.restore();
}
function sameText(a, b) {
	return a.trim().toLowerCase() === b.trim().toLowerCase();
}
/** Cover baked sample type on a plate, then draw what the buyer actually typed. */
function drawPlateFields(ctx, input, trimW, trimH, bleed) {
	const fields = input.template.fields.filter((f) => f.side === input.side);
	for (const field of fields) {
		const typed = (input.fields[field.id] || "").trim();
		if (!typed || sameText(typed, field.sample)) continue;
		const box = layoutField(field, 0, 1, input.orientation, trimW, trimH, bleed);
		if (field.wipe) {
			ctx.save();
			ctx.fillStyle = field.wipe;
			const pad = Math.max(1, trimH * .004);
			ctx.fillRect(box.x - pad, box.y - pad, box.w + pad * 2, box.h + pad * 2);
			ctx.restore();
		}
		if (!typed) continue;
		drawFieldText(ctx, {
			...field,
			kicker: void 0
		}, typed, box, trimH, false);
	}
}
function portraitPhoto(photo) {
	return {
		x: .28,
		y: .045,
		w: .44,
		h: .26,
		rad: photo.rad
	};
}
function layoutField(field, index, count, orientation, trimW, trimH, bleed) {
	if (orientation === "landscape") return {
		x: bleed + field.x * trimW,
		y: bleed + field.y * trimH,
		w: field.w * trimW,
		h: field.h * trimH
	};
	if (field.font === "script") return {
		x: bleed + .1 * trimW,
		y: bleed + .7 * trimH,
		w: .8 * trimW,
		h: .12 * trimH
	};
	const gap = Math.min(.085, .42 / Math.max(1, count));
	const y = .34 + index * gap;
	return {
		x: bleed + .08 * trimW,
		y: bleed + y * trimH,
		w: .84 * trimW,
		h: gap * .9 * trimH
	};
}
function drawBarcode(ctx, x, y, w, h, seed) {
	let n = hashString(seed || "card");
	ctx.fillStyle = "#fffaf2";
	ctx.fillRect(x, y, w, h);
	const bars = 46;
	const bw = w / bars;
	for (let i = 0; i < bars; i++) {
		n = Math.imul(n, 1664525) + 1013904223 >>> 0;
		if (n % 3 === 0) continue;
		ctx.fillStyle = "#111111";
		const wide = n % 5 === 0;
		ctx.fillRect(x + i * bw, y + h * .08, wide ? bw * .92 : bw * .45, h * .84);
	}
}
function drawQr(ctx, x, y, w, h, seed) {
	const size = Math.min(w, h);
	ctx.fillStyle = "#fffaf2";
	ctx.fillRect(x, y, size, size);
	const nCells = 21;
	const cell = size / nCells;
	let n = hashString(seed || "qr");
	const finder = (fx, fy) => {
		ctx.fillStyle = "#111111";
		ctx.fillRect(x + fx * cell, y + fy * cell, cell * 7, cell * 7);
		ctx.fillStyle = "#fffaf2";
		ctx.fillRect(x + (fx + 1) * cell, y + (fy + 1) * cell, cell * 5, cell * 5);
		ctx.fillStyle = "#111111";
		ctx.fillRect(x + (fx + 2) * cell, y + (fy + 2) * cell, cell * 3, cell * 3);
	};
	finder(0, 0);
	finder(14, 0);
	finder(0, 14);
	ctx.fillStyle = "#111111";
	for (let gy = 0; gy < nCells; gy++) for (let gx = 0; gx < nCells; gx++) {
		if (gx < 8 && gy < 8 || gx > 12 && gy < 8 || gx < 8 && gy > 12) continue;
		n = Math.imul(n, 1103515245) + 12345 >>> 0;
		if (n % 2 === 0) ctx.fillRect(x + gx * cell, y + gy * cell, cell * .92, cell * .92);
	}
}
function drawHolo(ctx, cx, cy, s) {
	ctx.save();
	ctx.beginPath();
	ctx.arc(cx, cy, s / 2, 0, Math.PI * 2);
	ctx.clip();
	const g = ctx.createLinearGradient(cx - s / 2, cy - s / 2, cx + s / 2, cy + s / 2);
	g.addColorStop(0, "#FFF4E0");
	g.addColorStop(.25, "#5EE6A8");
	g.addColorStop(.5, "#8FA8FF");
	g.addColorStop(.75, "#FFC93C");
	g.addColorStop(1, "#FF4D3D");
	ctx.fillStyle = g;
	ctx.fillRect(cx - s / 2, cy - s / 2, s, s);
	ctx.strokeStyle = "rgba(255,255,255,0.85)";
	ctx.lineWidth = Math.max(1, s * .04);
	ctx.beginPath();
	ctx.arc(cx, cy, s * .38, 0, Math.PI * 2);
	ctx.stroke();
	ctx.fillStyle = "#111111";
	ctx.font = `700 ${Math.max(8, s * .22)}px ${FONT.mono}`;
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
	ctx.fillText("PVC", cx, cy);
	ctx.restore();
	ctx.strokeStyle = "rgba(17,17,17,0.45)";
	ctx.lineWidth = Math.max(1, s * .03);
	ctx.beginPath();
	ctx.arc(cx, cy, s / 2, 0, Math.PI * 2);
	ctx.stroke();
}
function markBox(mark, orientation, index, trimW, trimH, bleed) {
	if (orientation === "landscape") return {
		x: bleed + mark.x * trimW,
		y: bleed + mark.y * trimH,
		w: mark.w * trimW,
		h: mark.h * trimH
	};
	if (mark.kind === "qr") {
		const s = trimW * .22;
		return {
			x: bleed + trimW - s - trimW * .08,
			y: bleed + trimH * .84,
			w: s,
			h: s
		};
	}
	return {
		x: bleed + trimW * (index ? .08 : .08),
		y: bleed + trimH * .9,
		w: trimW * .5,
		h: trimH * .045
	};
}
function holoScreenBox(template, orientation) {
	if (orientation === "portrait") return {
		x: .8,
		y: .28,
		s: .16
	};
	return {
		x: template.holo.x,
		y: template.holo.y,
		s: template.holo.s
	};
}
function paintCard(ctx, destW, destH, input) {
	const orientation = input.orientation;
	const trimW = orientation === "landscape" ? TRIM.w : TRIM.h;
	const trimH = orientation === "landscape" ? TRIM.h : TRIM.w;
	const bleed = input.bleed ? 36 : 0;
	const fullW = trimW + bleed * 2;
	const fullH = trimH + bleed * 2;
	ctx.setTransform(destW / fullW, 0, 0, destH / fullH, 0, 0);
	ctx.imageSmoothingEnabled = true;
	ctx.imageSmoothingQuality = "high";
	ctx.clearRect(0, 0, fullW, fullH);
	ctx.fillStyle = input.side === "front" ? input.template.frontBg : input.template.backBg;
	ctx.fillRect(0, 0, fullW, fullH);
	if (input.side === "front" && input.template.plate && input.template.plate) {
		const img = loadPlate(input.template.plate);
		if (img) drawCover(ctx, img, 0, 0, fullW, fullH);
		if (input.photo && input.template.photo.w > .05) {
			const p = input.template.photo;
			const fr = {
				x: bleed + p.x * trimW,
				y: bleed + p.y * trimH,
				w: p.w * trimW,
				h: p.h * trimH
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
			rad: p.rad * (orientation === "landscape" ? TRIM.w : trimW)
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
		ctx.lineWidth = Math.max(2, trimW * .004);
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
		const box = layoutField(field, field.font === "script" ? 0 : stack.indexOf(field), stack.length, orientation, trimW, trimH, bleed);
		const typed = (input.fields[field.id] || "").trim();
		drawFieldText(ctx, field, typed || (input.placeholders ? field.sample : ""), box, trimH, !typed && input.placeholders);
	});
	input.template.marks.filter((m) => m.side === input.side).forEach((mark, i) => {
		const box = markBox(mark, orientation, i, trimW, trimH, bleed);
		const seed = mark.field && input.fields[mark.field] || input.template.id;
		if (mark.kind === "barcode") drawBarcode(ctx, box.x, box.y, box.w, box.h, seed);
		else drawQr(ctx, box.x, box.y, box.w, box.h, seed);
	});
	if (input.template.holo.side === input.side) {
		const h = orientation === "portrait" ? {
			x: .8,
			y: .28,
			s: .16
		} : input.template.holo;
		drawHolo(ctx, bleed + h.x * trimW, bleed + h.y * trimH, h.s * trimW);
	}
	ctx.restore();
	ctx.save();
	ctx.strokeStyle = "rgba(255, 214, 140, 0.75)";
	ctx.lineWidth = 2;
	const inset = 12;
	const radius = orientation === "landscape" ? 34 : 34;
	roundPath(ctx, bleed + inset, bleed + inset, trimW - 24, trimH - 24, radius);
	ctx.stroke();
	ctx.restore();
}
function renderCanvas(canvas, cssW, cssH, input) {
	const dpr = Math.min(2, typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1);
	const w = Math.max(2, Math.round(cssW * dpr));
	const h = Math.max(2, Math.round(cssH * dpr));
	if (canvas.width !== w) canvas.width = w;
	if (canvas.height !== h) canvas.height = h;
	const ctx = canvas.getContext("2d");
	if (!ctx) return;
	paintCard(ctx, w, h, input);
}
function renderThumb(input, width = 420) {
	const size = pixelSize(input.orientation, false);
	const canvas = document.createElement("canvas");
	canvas.width = width;
	canvas.height = Math.round(width * (size.h / size.w));
	const ctx = canvas.getContext("2d");
	if (!ctx) return "";
	paintCard(ctx, canvas.width, canvas.height, {
		...input,
		bleed: false,
		placeholders: false
	});
	return canvas.toDataURL("image/jpeg", .72);
}
async function renderPrint(input, bleed) {
	const size = pixelSize(input.orientation, bleed);
	const canvas = document.createElement("canvas");
	canvas.width = size.w;
	canvas.height = size.h;
	const ctx = canvas.getContext("2d");
	if (!ctx) throw new Error("canvas unavailable");
	if (input.side === "front") await whenPlate(input.template.plate);
	paintCard(ctx, size.w, size.h, {
		...input,
		bleed,
		placeholders: false
	});
	return await new Promise((resolve, reject) => {
		canvas.toBlob((b) => b ? resolve(b) : reject(/* @__PURE__ */ new Error("could not export png")), "image/png");
	});
}
function downloadBlob(blob, filename) {
	const a = document.createElement("a");
	const url = URL.createObjectURL(blob);
	a.href = url;
	a.download = filename;
	document.body.appendChild(a);
	a.click();
	a.remove();
	setTimeout(() => URL.revokeObjectURL(url), 4e3);
}
var lastFiles = [];
function setLastFiles(files) {
	lastFiles = files;
}
function getLastFiles() {
	return lastFiles;
}
async function filesForItem(item, template, photo) {
	const files = [];
	for (const side of ["front", "back"]) for (const bleed of [false, true]) {
		const blob = await renderPrint({
			template,
			side,
			orientation: item.orientation,
			fields: item.fields,
			photo,
			transform: item.transform,
			bleed,
			placeholders: false
		}, bleed);
		const tag = bleed ? "bleed" : "trim";
		files.push({
			name: `${template.id}-${item.orientation}-${side}-${tag}.png`,
			blob
		});
	}
	return files;
}
function crc32(data) {
	let c = -1;
	for (let i = 0; i < data.length; i++) {
		c ^= data[i];
		for (let k = 0; k < 8; k++) c = c >>> 1 ^ 3988292384 & -(c & 1);
	}
	return ~c >>> 0;
}
async function zipFiles(files) {
	const parts = [];
	const central = [];
	let offset = 0;
	const enc = new TextEncoder();
	const asPart = (bytes) => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
	for (const file of files) {
		const name = enc.encode(file.name);
		const data = new Uint8Array(await file.blob.arrayBuffer());
		const crc = crc32(data);
		const local = /* @__PURE__ */ new DataView(/* @__PURE__ */ new ArrayBuffer(30));
		local.setUint32(0, 67324752, true);
		local.setUint16(4, 20, true);
		local.setUint32(14, crc, true);
		local.setUint32(18, data.length, true);
		local.setUint32(22, data.length, true);
		local.setUint16(26, name.length, true);
		parts.push(local.buffer, asPart(name), asPart(data));
		const cen = /* @__PURE__ */ new DataView(/* @__PURE__ */ new ArrayBuffer(46));
		cen.setUint32(0, 33639248, true);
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
	for (const chunk of central) centralSize += chunk instanceof ArrayBuffer ? chunk.byteLength : chunk.size;
	const end = /* @__PURE__ */ new DataView(/* @__PURE__ */ new ArrayBuffer(22));
	end.setUint32(0, 101010256, true);
	end.setUint16(8, files.length, true);
	end.setUint16(10, files.length, true);
	end.setUint32(12, centralSize, true);
	end.setUint32(16, offset, true);
	return new Blob([
		...parts,
		...central,
		end.buffer
	], { type: "application/zip" });
}
async function downloadFiles(files, orderId) {
	const zipBlob = await zipFiles(files);
	const zip = {
		name: `${orderId}-print-files.zip`,
		blob: zipBlob
	};
	downloadBlob(zip.blob, zip.name);
	setLastFiles([zip, ...files]);
	return zip;
}
function orderSummary(opts) {
	const items = opts.lines.map((line, i) => `${i + 1}. ${line.title} · ${line.variant} · ${line.orientation} · x${line.qty} · ${inr(line.line)}`).join("\n");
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
		"made to order. i've checked spelling and photo."
	].join("\n");
}
function whatsappUrl(text) {
	return `https://wa.me/${CONFIG.whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}
function F(f) {
	return f;
}
var none = {
	x: 0,
	y: 0,
	w: 0,
	h: 0,
	rad: 0
};
var TEMPLATES = [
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
			{
				op: "rect",
				x: 0,
				y: 0,
				w: 1,
				h: .18,
				c: "#1e3a32"
			},
			{
				op: "text",
				text: "IF ASKED",
				x: .06,
				y: .045,
				size: .07,
				c: "#efe6d4",
				font: "display"
			},
			{
				op: "text",
				text: "the front is the credential. this side is what you actually say.",
				x: .06,
				y: .24,
				size: .03,
				c: "#1e3a32",
				font: "sans"
			}
		],
		photo: {
			x: .074,
			y: .157,
			w: .268,
			h: .54,
			rad: .002
		},
		holo: {
			x: .86,
			y: .48,
			s: .11,
			side: "back"
		},
		marks: [{
			kind: "barcode",
			x: .06,
			y: .84,
			w: .55,
			h: .09,
			side: "back",
			field: "serial"
		}],
		fields: [
			F({
				id: "name",
				label: "name",
				sample: "Ren Sato",
				max: 24,
				side: "front",
				x: .536,
				y: .368,
				w: .39,
				h: .078,
				size: .046,
				color: "#1e3a32",
				font: "sans",
				upper: true,
				wipe: "#f4efe6"
			}),
			F({
				id: "serial",
				label: "serial",
				sample: "QOB-4419-F",
				max: 16,
				side: "front",
				x: .536,
				y: .249,
				w: .39,
				h: .078,
				size: .042,
				color: "#1e3a32",
				font: "mono",
				upper: true,
				wipe: "#f4efe6"
			}),
			F({
				id: "note",
				label: "if asked",
				sample: "lilies, no witnesses",
				max: 48,
				side: "front",
				x: .536,
				y: .606,
				w: .39,
				h: .066,
				size: .032,
				color: "#1e3a32",
				font: "sans",
				wipe: "#f4efe6"
			}),
			F({
				id: "sign",
				label: "signature",
				sample: "Ren",
				max: 22,
				side: "back",
				x: .52,
				y: .46,
				w: .28,
				h: .15,
				size: .065,
				color: "#1e3a32",
				font: "script",
				kicker: "signed",
				kickerColor: "#5d6b62"
			})
		]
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
			{
				op: "rect",
				x: 0,
				y: 0,
				w: .045,
				h: 1,
				c: "#6b2a1a"
			},
			{
				op: "text",
				text: "THE TAB",
				x: .1,
				y: .06,
				size: .08,
				c: "#6b2a1a",
				font: "display"
			},
			{
				op: "text",
				text: "copper clears when the quarry does. it does not.",
				x: .1,
				y: .22,
				size: .03,
				c: "#3a2418",
				font: "sans"
			}
		],
		photo: none,
		holo: {
			x: .86,
			y: .46,
			s: .11,
			side: "back"
		},
		marks: [{
			kind: "barcode",
			x: .1,
			y: .84,
			w: .55,
			h: .09,
			side: "back",
			field: "number"
		}],
		fields: [
			F({
				id: "name",
				label: "name",
				sample: "Toren Vale",
				max: 24,
				side: "back",
				x: .1,
				y: .32,
				w: .58,
				h: .14,
				size: .048,
				color: "#3a2418",
				font: "display",
				kicker: "debtor",
				kickerColor: "#6b2a1a"
			}),
			F({
				id: "number",
				label: "chit no.",
				sample: "LH-C-2204",
				max: 14,
				side: "back",
				x: .1,
				y: .48,
				w: .4,
				h: .13,
				size: .038,
				color: "#3a2418",
				font: "mono",
				upper: true,
				kicker: "no.",
				kickerColor: "#6b2a1a"
			}),
			F({
				id: "sign",
				label: "signature",
				sample: "Toren",
				max: 22,
				side: "back",
				x: .54,
				y: .46,
				w: .28,
				h: .15,
				size: .065,
				color: "#6b2a1a",
				font: "script",
				kicker: "signed",
				kickerColor: "#6b2a1a"
			}),
			F({
				id: "note",
				label: "quarry",
				sample: "rats, slimes, unpaid",
				max: 42,
				side: "back",
				x: .1,
				y: .64,
				w: .62,
				h: .16,
				size: .03,
				color: "#3a2418",
				font: "sans",
				lines: 2,
				kicker: "against",
				kickerColor: "#6b2a1a"
			})
		]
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
			{
				op: "rect",
				x: 0,
				y: 0,
				w: 1,
				h: .16,
				c: "#d7c39a"
			},
			{
				op: "text",
				text: "STUDENT FILE",
				x: .06,
				y: .04,
				size: .065,
				c: "#101a30",
				font: "display"
			},
			{
				op: "text",
				text: "summoning stays revoked until the ceiling is empty.",
				x: .06,
				y: .24,
				size: .028,
				c: "#d7c39a",
				font: "sans"
			}
		],
		photo: {
			x: .688,
			y: .236,
			w: .263,
			h: .57,
			rad: .004
		},
		holo: {
			x: .86,
			y: .8,
			s: .1,
			side: "back"
		},
		marks: [{
			kind: "qr",
			x: .7,
			y: .34,
			w: .22,
			h: .34,
			side: "back",
			field: "number"
		}],
		fields: [
			F({
				id: "name",
				label: "name",
				sample: "Aoi Minase",
				max: 24,
				side: "front",
				x: .168,
				y: .247,
				w: .48,
				h: .14,
				size: .072,
				color: "#e6d3a4",
				font: "display",
				upper: true,
				wipe: "#0e1830"
			}),
			F({
				id: "number",
				label: "id",
				sample: "SKA-1C-088",
				max: 14,
				side: "front",
				x: .205,
				y: .826,
				w: .28,
				h: .06,
				size: .034,
				color: "#e6d3a4",
				font: "mono",
				upper: true,
				wipe: "#0e1830"
			}),
			F({
				id: "note",
				label: "homeroom",
				sample: "1-C, containment",
				max: 36,
				side: "front",
				x: .205,
				y: .439,
				w: .42,
				h: .06,
				size: .03,
				color: "#e6d3a4",
				font: "sans",
				wipe: "#0e1830"
			}),
			F({
				id: "sign",
				label: "signature",
				sample: "Aoi",
				max: 22,
				side: "back",
				x: .06,
				y: .74,
				w: .42,
				h: .12,
				size: .06,
				color: "#f3ead8",
				font: "script",
				kicker: "signed",
				kickerColor: "#9aa6c8"
			})
		]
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
			{
				op: "rect",
				x: 0,
				y: 0,
				w: 1,
				h: .2,
				c: "#1a1a1a"
			},
			{
				op: "text",
				text: "CLERK COPY",
				x: .05,
				y: .05,
				size: .075,
				c: "#efe2c4",
				font: "display"
			},
			{
				op: "text",
				text: "thermal temporary. do not laminate. it already knows.",
				x: .05,
				y: .26,
				size: .028,
				c: "#1a1a1a",
				font: "sans"
			}
		],
		photo: {
			x: .732,
			y: .389,
			w: .216,
			h: .426,
			rad: .002
		},
		holo: {
			x: .88,
			y: .48,
			s: .1,
			side: "back"
		},
		marks: [{
			kind: "barcode",
			x: .05,
			y: .84,
			w: .55,
			h: .09,
			side: "back",
			field: "number"
		}],
		fields: [
			F({
				id: "name",
				label: "name",
				sample: "Fogell L",
				max: 22,
				side: "front",
				x: .139,
				y: .358,
				w: .32,
				h: .048,
				size: .03,
				color: "#1a1a1a",
				font: "sans",
				upper: true,
				wipe: "#d9c7a0"
			}),
			F({
				id: "number",
				label: "no.",
				sample: "HK-2008-441",
				max: 16,
				side: "front",
				x: .117,
				y: .52,
				w: .36,
				h: .046,
				size: .028,
				color: "#1a1a1a",
				font: "mono",
				upper: true,
				wipe: "#d9c7a0"
			}),
			F({
				id: "note",
				label: "class",
				sample: "Class provisional, island roads only",
				max: 42,
				side: "front",
				x: .05,
				y: .598,
				w: .55,
				h: .046,
				size: .026,
				color: "#1a1a1a",
				font: "sans",
				wipe: "#d9c7a0"
			}),
			F({
				id: "sign",
				label: "signature",
				sample: "Fogell",
				max: 22,
				side: "back",
				x: .58,
				y: .32,
				w: .28,
				h: .15,
				size: .06,
				color: "#1a1a1a",
				font: "script",
				kicker: "clerk",
				kickerColor: "#5c564c"
			})
		]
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
			{
				op: "rect",
				x: 0,
				y: 0,
				w: 1,
				h: .14,
				c: "#c4b48a"
			},
			{
				op: "text",
				text: "NIGHT DESK",
				x: .05,
				y: .035,
				size: .065,
				c: "#14241e",
				font: "display"
			},
			{
				op: "text",
				text: "do not duplicate. the thing in the hall is not a guest.",
				x: .05,
				y: .22,
				size: .028,
				c: "#e7dcc4",
				font: "sans"
			}
		],
		photo: none,
		holo: {
			x: .86,
			y: .36,
			s: .11,
			side: "back"
		},
		marks: [{
			kind: "barcode",
			x: .05,
			y: .84,
			w: .52,
			h: .09,
			side: "back",
			field: "room"
		}],
		fields: [
			F({
				id: "name",
				label: "guest",
				sample: "still checked in",
				max: 28,
				side: "back",
				x: .05,
				y: .32,
				w: .62,
				h: .13,
				size: .044,
				color: "#f3ead8",
				font: "display",
				kicker: "status",
				kickerColor: "#c4b48a"
			}),
			F({
				id: "room",
				label: "room",
				sample: "217",
				max: 8,
				side: "back",
				x: .05,
				y: .48,
				w: .28,
				h: .14,
				size: .064,
				color: "#f3ead8",
				font: "display",
				kicker: "room",
				kickerColor: "#c4b48a"
			}),
			F({
				id: "note",
				label: "desk note",
				sample: "ice on 2. do not knock.",
				max: 42,
				side: "back",
				x: .36,
				y: .48,
				w: .36,
				h: .16,
				size: .03,
				color: "#e7dcc4",
				font: "sans",
				lines: 2,
				kicker: "note",
				kickerColor: "#c4b48a"
			}),
			F({
				id: "sign",
				label: "signature",
				sample: "night desk",
				max: 22,
				side: "back",
				x: .05,
				y: .66,
				w: .45,
				h: .14,
				size: .058,
				color: "#c4b48a",
				font: "script",
				kicker: "signed",
				kickerColor: "#8a8474"
			})
		]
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
			{
				op: "rect",
				x: 0,
				y: 0,
				w: 1,
				h: .12,
				c: "#8e1d1d"
			},
			{
				op: "text",
				text: "UNBRIEFED",
				x: .05,
				y: .025,
				size: .065,
				c: "#f4efe2",
				font: "display"
			},
			{
				op: "text",
				text: "do not wave at the cameras. they remember cousins.",
				x: .05,
				y: .2,
				size: .028,
				c: "#f4efe2",
				font: "sans"
			}
		],
		photo: {
			x: .04,
			y: .52,
			w: .25,
			h: .38,
			rad: .002
		},
		holo: {
			x: .88,
			y: .46,
			s: .1,
			side: "back"
		},
		marks: [{
			kind: "barcode",
			x: .05,
			y: .84,
			w: .55,
			h: .09,
			side: "back",
			field: "name"
		}],
		fields: [
			F({
				id: "name",
				label: "name",
				sample: "Danny Ruiz",
				max: 24,
				side: "front",
				x: .326,
				y: .575,
				w: .6,
				h: .11,
				size: .052,
				color: "#f4efe2",
				font: "display",
				upper: true,
				wipe: "#111111"
			}),
			F({
				id: "note",
				label: "access",
				sample: "linen. service elevator. no carpet.",
				max: 48,
				side: "front",
				x: .4,
				y: .71,
				w: .55,
				h: .04,
				size: .022,
				color: "#d0d0d0",
				font: "sans",
				wipe: "#111111"
			}),
			F({
				id: "role",
				label: "cover",
				sample: "inside man's cousin",
				max: 32,
				side: "back",
				x: .05,
				y: .46,
				w: .7,
				h: .12,
				size: .032,
				color: "#f4efe2",
				font: "sans",
				kicker: "cover",
				kickerColor: "#9a9a9a"
			}),
			F({
				id: "sign",
				label: "signature",
				sample: "Danny",
				max: 22,
				side: "back",
				x: .6,
				y: .3,
				w: .22,
				h: .14,
				size: .058,
				color: "#f4efe2",
				font: "script"
			})
		]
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
			{
				op: "rect",
				x: 0,
				y: 0,
				w: 1,
				h: .16,
				c: "#c6b48a"
			},
			{
				op: "text",
				text: "MUNICIPAL",
				x: .05,
				y: .04,
				size: .07,
				c: "#1c1b18",
				font: "display"
			},
			{
				op: "text",
				text: "no capes in municipal buildings. the revolving door remembers.",
				x: .05,
				y: .24,
				size: .026,
				c: "#e7dcc4",
				font: "sans"
			}
		],
		photo: {
			x: .65,
			y: .07,
			w: .33,
			h: .6,
			rad: .012
		},
		holo: {
			x: .86,
			y: .8,
			s: .1,
			side: "back"
		},
		marks: [{
			kind: "qr",
			x: .68,
			y: .34,
			w: .22,
			h: .32,
			side: "back",
			field: "number"
		}],
		fields: [
			F({
				id: "name",
				label: "bearer",
				sample: "Maya Sen",
				max: 24,
				side: "front",
				x: .158,
				y: .236,
				w: .42,
				h: .06,
				size: .036,
				color: "#f4efe2",
				font: "display",
				upper: true,
				wipe: "#1c1b18"
			}),
			F({
				id: "number",
				label: "civic no.",
				sample: "D4-2291",
				max: 12,
				side: "front",
				x: .158,
				y: .334,
				w: .42,
				h: .055,
				size: .03,
				color: "#f4efe2",
				font: "mono",
				upper: true,
				wipe: "#1c1b18"
			}),
			F({
				id: "note",
				label: "alias",
				sample: "not the one from the group chat",
				max: 42,
				side: "front",
				x: .156,
				y: .528,
				w: .44,
				h: .05,
				size: .024,
				color: "#e7dcc4",
				font: "sans",
				wipe: "#1c1b18"
			}),
			F({
				id: "sign",
				label: "signature",
				sample: "Maya",
				max: 22,
				side: "back",
				x: .05,
				y: .76,
				w: .4,
				h: .1,
				size: .055,
				color: "#c6b48a",
				font: "script"
			})
		]
	}
];
if (typeof window !== "undefined") {
	for (const template of TEMPLATES) if (template.plate) loadPlate(template.plate);
}
function getTemplate(id) {
	return TEMPLATES.find((t) => t.id === id) ?? null;
}
function sampleFields(template) {
	const fields = {};
	for (const field of template.fields) fields[field.id] = field.sample;
	return fields;
}
function emptyFields(template) {
	const fields = {};
	for (const field of template.fields) fields[field.id] = "";
	return fields;
}
var DEFAULT_TRANSFORM = {
	zoom: 1,
	panX: 0,
	panY: 0,
	rot: 0
};
function CardStage({ template, fields, photo = null, transform = DEFAULT_TRANSFORM, orientation = "landscape", flipped = false, hoverFlip = false, tilt = false, glow = "none", placeholders = false, showBack = true, floatClass, developKey = 0, tickKey = 0, className }) {
	const slotRef = (0, import_react.useRef)(null);
	const frontRef = (0, import_react.useRef)(null);
	const backRef = (0, import_react.useRef)(null);
	const tiltRef = (0, import_react.useRef)(null);
	const fieldKey = JSON.stringify(fields || {});
	const trKey = `${transform.zoom}|${transform.panX}|${transform.panY}|${transform.rot}`;
	(0, import_react.useEffect)(() => {
		const slot = slotRef.current;
		const front = frontRef.current;
		const back = backRef.current;
		if (!slot || !front) return;
		let dead = false;
		const paint = () => {
			if (dead) return;
			const face = front.parentElement;
			if (!face) return;
			const w = face.clientWidth;
			const h = face.clientHeight;
			if (w < 20 || h < 20) return;
			const base = {
				template,
				orientation,
				fields: fields || {},
				photo,
				transform,
				bleed: false,
				placeholders
			};
			renderCanvas(front, w, h, {
				...base,
				side: "front"
			});
			if (back && showBack) renderCanvas(back, w, h, {
				...base,
				side: "back"
			});
		};
		let raf = 0;
		const schedule = () => {
			cancelAnimationFrame(raf);
			raf = requestAnimationFrame(paint);
		};
		if (template.plate) {
			const img = loadPlate(template.plate);
			if (img && !img.complete) img.addEventListener("load", schedule, { once: true });
		}
		const ro = new ResizeObserver(schedule);
		ro.observe(slot);
		document.fonts?.ready.then(schedule);
		schedule();
		return () => {
			dead = true;
			cancelAnimationFrame(raf);
			ro.disconnect();
		};
	}, [
		template,
		orientation,
		fieldKey,
		trKey,
		photo,
		placeholders,
		showBack
	]);
	(0, import_react.useEffect)(() => {
		const layer = tiltRef.current;
		const slot = slotRef.current;
		if (!layer || !slot || !tilt) return;
		if (document.documentElement.classList.contains("lite-motion")) return;
		if (document.documentElement.classList.contains("reduce-motion")) return;
		const max = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--tilt-max")) || 12;
		const cur = {
			rx: 0,
			ry: 0,
			sx: 0,
			sy: 0
		};
		const target = {
			rx: 0,
			ry: 0,
			sx: 0,
			sy: 0
		};
		let raf = 0;
		const loop = () => {
			cur.rx += (target.rx - cur.rx) * .18;
			cur.ry += (target.ry - cur.ry) * .18;
			cur.sx += (target.sx - cur.sx) * .18;
			cur.sy += (target.sy - cur.sy) * .18;
			layer.style.transform = `rotateX(${cur.rx}deg) rotateY(${cur.ry}deg)`;
			slot.style.setProperty("--sx", cur.sx.toFixed(3));
			slot.style.setProperty("--sy", cur.sy.toFixed(3));
			if (Math.abs(target.rx - cur.rx) > .05 || Math.abs(target.ry - cur.ry) > .05) raf = requestAnimationFrame(loop);
			else {
				raf = 0;
				layer.style.willChange = "auto";
			}
		};
		const kick = () => {
			layer.style.willChange = "transform";
			if (!raf) raf = requestAnimationFrame(loop);
		};
		const move = (e) => {
			const r = slot.getBoundingClientRect();
			const px = (e.clientX - r.left) / r.width - .5;
			const py = (e.clientY - r.top) / r.height - .5;
			target.ry = px * 2 * max;
			target.rx = -py * 2 * max;
			target.sx = px;
			target.sy = py;
			kick();
		};
		const leave = () => {
			target.rx = 0;
			target.ry = 0;
			target.sx = 0;
			target.sy = 0;
			kick();
		};
		slot.addEventListener("pointermove", move);
		slot.addEventListener("pointerleave", leave);
		return () => {
			slot.removeEventListener("pointermove", move);
			slot.removeEventListener("pointerleave", leave);
			cancelAnimationFrame(raf);
		};
	}, [tilt, template.id]);
	(0, import_react.useEffect)(() => {
		const slot = slotRef.current;
		if (!slot || !tickKey) return;
		slot.classList.remove("do-tick");
		slot.offsetWidth;
		slot.classList.add("do-tick");
	}, [tickKey]);
	(0, import_react.useEffect)(() => {
		const slot = slotRef.current;
		if (!slot || !developKey) return;
		const canvas = slot.querySelector(".face.front");
		const flash = slot.querySelector(".flash");
		canvas?.classList.remove("do-develop");
		flash?.classList.remove("on");
		slot.offsetWidth;
		canvas?.classList.add("do-develop");
		flash?.classList.add("on");
	}, [developKey]);
	const holo = holoScreenBox(template, orientation);
	const holoStyle = {
		left: `${holo.x * 100}%`,
		top: `${holo.y * 100}%`,
		width: `${holo.s * 100}%`
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		ref: slotRef,
		className: [
			"card-slot",
			orientation === "portrait" ? "is-portrait" : "",
			flipped ? "is-flipped" : "",
			hoverFlip ? "hover-flip" : "",
			glow === "hover" ? "glow-hover" : "",
			glow === "always" ? "glow-always" : "",
			floatClass || "",
			className || ""
		].filter(Boolean).join(" "),
		"data-glow": template.glow,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "glow",
			"aria-hidden": true
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "tilt-layer",
			ref: tiltRef,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "card-shadow",
				"aria-hidden": true
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flip-scene",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flip-inner",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "face front",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", { ref: frontRef }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "sheen" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "metal" }),
							template.holo.side === "front" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "holo-fx",
								style: holoStyle
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "flash" })
						]
					}), showBack ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "face back",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", { ref: backRef }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "sheen" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "metal" }),
							template.holo.side === "back" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "holo-fx",
								style: holoStyle
							}) : null
						]
					}) : null]
				})
			})]
		})]
	});
}
function Confetti({ fire }) {
	const ref = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (!fire) return;
		if (document.documentElement.classList.contains("reduce-motion")) return;
		const canvas = ref.current;
		if (!canvas) return;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		const dpr = Math.min(2, window.devicePixelRatio || 1);
		canvas.width = Math.floor(window.innerWidth * dpr);
		canvas.height = Math.floor(window.innerHeight * dpr);
		const colors = [
			"#FFC93C",
			"#FF4D3D",
			"#5EE6A8",
			"#8FA8FF",
			"#111111",
			"#FFF4E0"
		];
		const parts = Array.from({ length: 60 }, () => ({
			x: canvas.width * (.35 + Math.random() * .3),
			y: canvas.height * .38,
			vx: (Math.random() - .5) * 11 * dpr,
			vy: (-Math.random() * 10 - 2) * dpr,
			g: .22 * dpr,
			w: (5 + Math.random() * 7) * dpr,
			h: (3 + Math.random() * 4) * dpr,
			r: Math.random() * Math.PI,
			vr: (Math.random() - .5) * .2,
			c: colors[Math.floor(Math.random() * colors.length)] || "#FFC93C"
		}));
		const start = performance.now();
		let raf = 0;
		const frame = (t) => {
			const k = (t - start) / 2e3;
			ctx.clearRect(0, 0, canvas.width, canvas.height);
			for (const p of parts) {
				p.vy += p.g;
				p.x += p.vx;
				p.y += p.vy;
				p.r += p.vr;
				ctx.save();
				ctx.translate(p.x, p.y);
				ctx.rotate(p.r);
				ctx.globalAlpha = Math.max(0, 1 - k);
				ctx.fillStyle = p.c;
				ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
				ctx.restore();
			}
			if (k < 1) raf = requestAnimationFrame(frame);
			else ctx.clearRect(0, 0, canvas.width, canvas.height);
		};
		raf = requestAnimationFrame(frame);
		return () => cancelAnimationFrame(raf);
	}, [fire]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
		ref,
		className: "confetti",
		"aria-hidden": true
	});
}
var CODE_KEY = "tcb-code";
function useShipCode() {
	const [code, setCode] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		try {
			setCode(sessionStorage.getItem(CODE_KEY) || "");
		} catch {}
	}, []);
	return {
		code,
		setCode: (value) => {
			setCode(value);
			try {
				sessionStorage.setItem(CODE_KEY, value);
			} catch {}
		}
	};
}
function CartPage() {
	const items = useCart((s) => s.items);
	const remove = useCart((s) => s.remove);
	const setQty = useCart((s) => s.setQty);
	const notice = useCart((s) => s.notice);
	const used = useCart((s) => s.freeshipUsed);
	const { code, setCode } = useShipCode();
	const q = quote(items.reduce((sum, item) => sum + item.unitPrice * item.qty, 0), code, used, items.length > 0);
	if (!items.length) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "empty",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "display",
				children: "your cart is empty."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "pick a card, flip it, then bring it back here." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				className: "btn tomato",
				href: "#/shop",
				children: "browse cards"
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cart-layout",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "display",
				style: { fontSize: "clamp(40px, 6vw, 64px)" },
				children: "cart"
			}),
			items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Line, {
				item,
				onQty: setQty,
				onRemove: remove
			}, item.id)),
			notice ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "warn",
				children: notice
			}) : null
		] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
			className: "buybox",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShipMeter, {
					q,
					code,
					setCode
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					className: "btn tomato",
					href: "#/checkout",
					children: "checkout"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mono",
					children: [
						"made to order · ",
						CONFIG.madeDays,
						". no refunds except damage on arrival, unboxing video, reported within 24 hours."
					]
				})
			]
		})]
	});
}
function Line({ item, onQty, onRemove }) {
	const template = getTemplate(item.templateId);
	const name = item.fields.name || template?.name || "card";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "line",
		children: [item.thumb ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src: item.thumb,
			alt: ""
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "thumb-fallback" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: template?.name || "card" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mono",
				children: [
					item.variant,
					" · ",
					item.orientation,
					" · ",
					name
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "row",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "qty",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"aria-label": "fewer",
								disabled: item.qty <= 1,
								onClick: () => onQty(item.id, item.qty - 1),
								children: "−"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: item.qty }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"aria-label": "more",
								disabled: item.qty >= 20,
								onClick: () => onQty(item.id, item.qty + 1),
								children: "+"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mono",
						children: inr(item.unitPrice * item.qty)
					}),
					item.variant === "custom" && template ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: `#/customise/${template.id}?item=${item.id}`,
						children: "edit"
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "btn small",
						type: "button",
						onClick: () => onRemove(item.id),
						children: "remove"
					})
				]
			})
		] })]
	});
}
function ShipMeter({ q, code, setCode }) {
	const label = q.fee === 0 ? "shipping is free." : `${inr(q.away)} away from free shipping.`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "totals",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "subtotal" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: inr(q.subtotal) })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "shipping" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: q.fee === 0 ? "free" : inr(q.fee) })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grand",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "total" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "odo",
					children: inr(q.total).split("").map((ch, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "odo-ch",
						children: ch
					}, `${q.total}-${i}`))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mono",
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "bar",
				"aria-hidden": true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { width: `${q.progress * 100}%` } })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "lbl",
				children: ["discount code", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					value: code,
					onChange: (e) => setCode(e.target.value),
					placeholder: "FREESHIP",
					"aria-label": "discount code"
				})]
			}),
			q.rejected ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "err",
				children: "that code isn't active."
			}) : null,
			q.usedAlready ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "warn",
				children: "freeship was already used on this browser."
			}) : null,
			q.codeOk ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "warn",
				children: "freeship is on. shipping drops off this order."
			}) : null
		]
	});
}
var emptyBuyer = {
	name: "",
	phone: "",
	email: "",
	address: "",
	pincode: ""
};
function CheckoutPage() {
	const items = useCart((s) => s.items);
	const clear = useCart((s) => s.clear);
	const used = useCart((s) => s.freeshipUsed);
	const mark = useCart((s) => s.markFreeship);
	const { code, setCode } = useShipCode();
	const [buyer, setBuyer] = (0, import_react.useState)(emptyBuyer);
	const [error, setError] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const q = quote(items.reduce((sum, item) => sum + item.unitPrice * item.qty, 0), code, used, items.length > 0);
	if (!items.length) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "empty",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "display",
			children: "nothing to check out."
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
			className: "btn tomato",
			href: "#/shop",
			children: "browse cards"
		})]
	});
	async function submit(event) {
		event.preventDefault();
		const problems = validate(buyer);
		if (problems) {
			setError(problems);
			return;
		}
		setError("");
		if (CONFIG.checkoutMode === "razorpay" && !CONFIG.razorpayLink) {
			setError("the payment link isn't set yet.");
			return;
		}
		if (CONFIG.checkoutMode === "form" && !CONFIG.formEndpoint) {
			setError("the form endpoint isn't set yet.");
			return;
		}
		if (CONFIG.checkoutMode === "whatsapp" && CONFIG.whatsappNumber.replace(/\D/g, "").length < 8) {
			setError("the whatsapp number isn't set yet.");
			return;
		}
		const popup = openCheckoutWindow();
		setBusy(true);
		try {
			const files = [];
			const warnings = [];
			for (const item of items) {
				const template = getTemplate(item.templateId);
				if (!template) continue;
				let photo = null;
				if (item.photoKey) try {
					const blob = await idbGet(item.photoKey);
					if (blob) photo = await createImageBitmap(blob);
					else warnings.push(`${template.name} is missing its photo in this browser. the original portrait stays in the file.`);
				} catch {
					warnings.push(`${template.name}'s photo couldn't be read. the original portrait stays in the file.`);
				}
				const made = await filesForItem(item, template, photo);
				photo?.close();
				files.push(...made);
			}
			if (!files.length) throw new Error("nothing to print. add a card and try again.");
			const id = orderId();
			await downloadFiles(files, id);
			const summary = orderSummary({
				id,
				buyer,
				lines: items.map((item) => ({
					title: getTemplate(item.templateId)?.name || "card",
					variant: item.variant,
					qty: item.qty,
					line: item.unitPrice * item.qty,
					orientation: item.orientation
				})),
				shipping: q.fee,
				total: q.total,
				code: q.codeOk ? CONFIG.freeShipCode : ""
			});
			if (CONFIG.checkoutMode === "form") {
				if (!(await fetch(CONFIG.formEndpoint, {
					method: "POST",
					headers: {
						"Content-Type": "application/json",
						Accept: "application/json"
					},
					body: JSON.stringify({
						summary,
						total: q.total
					})
				})).ok) throw new Error("the form didn't accept the order.");
			}
			const payUrl = checkoutUrl(summary);
			const opened = revealCheckout(popup, payUrl);
			const first = items[0];
			const record = {
				id,
				summary,
				buyer,
				total: q.total,
				warnings,
				payUrl,
				payOpened: opened,
				templateId: first?.templateId,
				fields: first?.fields || {},
				orientation: first?.orientation || "landscape",
				when: Date.now()
			};
			try {
				sessionStorage.setItem("tcb-last-order", JSON.stringify(record));
			} catch {}
			if (q.codeOk) mark();
			setCode("");
			clear();
			window.location.hash = "#/thanks";
		} catch (err) {
			if (popup && !popup.closed) popup.close();
			setError(err instanceof Error ? err.message : "the order didn't go through. try again.");
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "checkout-grid",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			className: "controls",
			noValidate: true,
			onSubmit: (e) => {
				submit(e);
			},
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "display",
					style: { fontSize: "clamp(40px, 6vw, 64px)" },
					children: "checkout"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "where should we send the cards? we'll download the print files on this device as you place the order." }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "lbl",
					children: ["name", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: buyer.name,
						onChange: (e) => setBuyer({
							...buyer,
							name: e.target.value
						}),
						autoComplete: "name",
						required: true
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "lbl",
					children: ["phone", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: buyer.phone,
						onChange: (e) => setBuyer({
							...buyer,
							phone: e.target.value
						}),
						autoComplete: "tel",
						inputMode: "tel",
						required: true
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "lbl",
					children: ["email", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "email",
						value: buyer.email,
						onChange: (e) => setBuyer({
							...buyer,
							email: e.target.value
						}),
						autoComplete: "email",
						required: true
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "lbl",
					children: ["address", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						value: buyer.address,
						onChange: (e) => setBuyer({
							...buyer,
							address: e.target.value
						}),
						autoComplete: "street-address",
						required: true
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "lbl",
					children: ["pincode", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: buyer.pincode,
						onChange: (e) => setBuyer({
							...buyer,
							pincode: e.target.value
						}),
						inputMode: "numeric",
						autoComplete: "postal-code",
						required: true
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mono",
					children: [
						"made to order · ",
						CONFIG.madeDays,
						". no returns or refunds except if it arrives damaged. you'll need an unboxing video, and you report it within 24 hours."
					]
				}),
				CONFIG.whatsappNumber.includes("9999999999") && CONFIG.checkoutMode === "whatsapp" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "warn",
					children: "demo line: this opens whatsapp to the number in the shop config. swap it before you take real orders."
				}) : null,
				error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "err",
					role: "alert",
					children: error
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "btn tomato",
					type: "submit",
					disabled: busy,
					children: busy ? "preparing print files…" : "place order"
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
			className: "buybox",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShipMeter, {
				q,
				code,
				setCode
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mono",
				children: items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					getTemplate(item.templateId)?.name,
					" · ",
					item.variant,
					" · x",
					item.qty
				] }, item.id))
			})]
		})]
	});
}
function validate(buyer) {
	if (buyer.name.trim().length < 2) return "add the name we should print on the parcel.";
	const digits = buyer.phone.replace(/\D/g, "");
	if (!(digits.length === 10 || digits.length === 12 && digits.startsWith("91") || digits.length === 11 && digits.startsWith("0"))) return "that phone number looks short.";
	if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(buyer.email.trim())) return "add a real email. we only use it about this order.";
	if (buyer.address.trim().length < 6) return "add the address, including the flat or house.";
	if (!/^\d{6}$/.test(buyer.pincode.trim())) return "pincode should be 6 digits.";
	return "";
}
function orderId() {
	return `TCB-${Date.now().toString(36).slice(-4).toUpperCase()}${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
}
function openCheckoutWindow() {
	if (CONFIG.checkoutMode === "form") return null;
	if (CONFIG.checkoutMode === "razorpay" && !CONFIG.razorpayLink) return null;
	if (CONFIG.checkoutMode === "whatsapp" && CONFIG.whatsappNumber.replace(/\D/g, "").length < 8) return null;
	return window.open("about:blank", "_blank");
}
function checkoutUrl(summary) {
	if (CONFIG.checkoutMode === "razorpay") return CONFIG.razorpayLink;
	if (CONFIG.checkoutMode === "form") return "";
	return whatsappUrl(summary);
}
function revealCheckout(popup, url) {
	if (CONFIG.checkoutMode === "form") return true;
	if (!url) return false;
	if (popup && !popup.closed) try {
		popup.location.href = url;
		return true;
	} catch {
		popup.close();
	}
	return false;
}
function ThanksPage() {
	const [order, setOrder] = (0, import_react.useState)(() => readLastOrder());
	const [fire, setFire] = (0, import_react.useState)(0);
	const files = (0, import_react.useMemo)(() => getLastFiles(), [order]);
	(0, import_react.useEffect)(() => {
		setOrder(readLastOrder());
		setFire(1);
	}, []);
	const template = getTemplate(order?.templateId || "quiet");
	if (!order) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "empty",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "display",
			children: "no order in this browser."
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
			className: "btn",
			href: "#/shop",
			children: "browse cards"
		})]
	});
	const zip = files.find((file) => file.name.endsWith(".zip"));
	const pngs = files.filter((file) => !file.name.endsWith(".zip"));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Confetti, { fire }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "thanks-stage spin-once",
			children: [template ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardStage, {
				template,
				fields: order.fields && Object.keys(order.fields).length ? order.fields : sampleFields(template),
				orientation: order.orientation || "landscape",
				glow: "always"
			}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "stamp",
				children: "order placed"
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "display",
			style: { fontSize: "clamp(42px, 7vw, 72px)" },
			children: "order placed."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mono",
			children: [
				order.id,
				" · ",
				inr(order.total)
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "a zip of the print files should be in your downloads. it has front and back, trim and bleed, at 300 dpi. send those pngs in the chat. if the download didn't start, grab it again before you refresh." }),
		order.payUrl && !order.payOpened ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "warn",
			children: "the chat tab was blocked. open it from here, then send the zip."
		}) : null,
		order.warnings?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "warn",
			children: order.warnings.join(" ")
		}) : null,
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "row",
			children: [zip ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "btn tomato",
				type: "button",
				onClick: () => saveFile(zip),
				children: "download print files"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mono",
				children: "refresh cleared the files. place the order again if you still need them."
			}), order.payUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				className: "btn",
				href: order.payUrl,
				target: "_blank",
				rel: "noreferrer",
				children: CONFIG.checkoutMode === "razorpay" ? "open payment" : "open whatsapp"
			}) : null]
		}),
		pngs.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "row",
			style: { marginTop: 12 },
			children: pngs.map((file) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "btn small",
				type: "button",
				onClick: () => saveFile(file),
				children: file.name
			}, file.name))
		}) : null,
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
			className: "panel",
			style: {
				whiteSpace: "pre-wrap",
				marginTop: 16
			},
			children: order.summary
		})
	] });
}
function readLastOrder() {
	try {
		const raw = sessionStorage.getItem("tcb-last-order");
		return raw ? JSON.parse(raw) : null;
	} catch {
		return null;
	}
}
function saveFile(file) {
	const url = URL.createObjectURL(file.blob);
	const a = document.createElement("a");
	a.href = url;
	a.download = file.name;
	document.body.appendChild(a);
	a.click();
	a.remove();
	window.setTimeout(() => URL.revokeObjectURL(url), 4e3);
}
async function readPhoto(file) {
	if (!file || file.size <= 0) throw new Error("that file is empty.");
	if (file.size > CONFIG.maxUploadBytes) throw new Error("that file is over 15 MB. try a smaller one.");
	let bitmap;
	try {
		bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
	} catch {
		throw new Error("this browser couldn't read that file. try jpg, png or webp.");
	}
	const scale = Math.min(1, 4096 / Math.max(bitmap.width, bitmap.height));
	const w = Math.max(1, Math.round(bitmap.width * scale));
	const h = Math.max(1, Math.round(bitmap.height * scale));
	const canvas = document.createElement("canvas");
	canvas.width = w;
	canvas.height = h;
	const ctx = canvas.getContext("2d");
	if (!ctx) {
		bitmap.close();
		throw new Error("could not read that image.");
	}
	ctx.drawImage(bitmap, 0, 0, w, h);
	bitmap.close();
	const keepPng = /png|webp/i.test(file.type);
	const blob = await new Promise((resolve, reject) => {
		canvas.toBlob((b) => b ? resolve(b) : reject(/* @__PURE__ */ new Error("could not read that image.")), keepPng ? "image/png" : "image/jpeg", .92);
	});
	const out = await createImageBitmap(blob);
	return {
		blob,
		bitmap: out,
		width: out.width,
		height: out.height,
		low: out.width < CONFIG.minPhotoW || out.height < CONFIG.minPhotoH
	};
}
function same(a, b) {
	return JSON.stringify(a) === JSON.stringify(b);
}
function Editor({ templateId, itemId }) {
	const template = getTemplate(templateId);
	if (!template) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Missing, {});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EditorBody, {
		template,
		itemId
	});
}
function Missing() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "empty",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "display",
			children: "that card isn't on the table."
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
			className: "btn tomato",
			href: "#/shop",
			children: "back to shop"
		})]
	});
}
function EditorBody({ template, itemId }) {
	const hydrated = useCart((s) => s.hydrated);
	const items = useCart((s) => s.items);
	const add = useCart((s) => s.add);
	const notice = useCart((s) => s.notice);
	const initial = (0, import_react.useRef)({
		fields: emptyFields(template),
		tr: { ...DEFAULT_TRANSFORM },
		orientation: "landscape"
	});
	const [snap, setSnap] = (0, import_react.useState)(initial.current);
	const past = (0, import_react.useRef)([]);
	const future = (0, import_react.useRef)([]);
	const committed = (0, import_react.useRef)(initial.current);
	const live = (0, import_react.useRef)(initial.current);
	const timer = (0, import_react.useRef)(null);
	const [hist, setHist] = (0, import_react.useState)({
		undo: 0,
		redo: 0
	});
	const [side, setSide] = (0, import_react.useState)("front");
	const [photo, setPhoto] = (0, import_react.useState)(null);
	const [photoError, setPhotoError] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [checked, setChecked] = (0, import_react.useState)(false);
	const [qty, setQty] = (0, import_react.useState)(1);
	const [note, setNote] = (0, import_react.useState)("");
	const [tick, setTick] = (0, import_react.useState)(0);
	const [develop, setDevelop] = (0, import_react.useState)(0);
	const cartId = (0, import_react.useRef)(itemId || crypto.randomUUID());
	const loadedItem = (0, import_react.useRef)(null);
	const drag = (0, import_react.useRef)(null);
	const stageRef = (0, import_react.useRef)(null);
	const syncHist = () => setHist({
		undo: past.current.length,
		redo: future.current.length
	});
	const apply = (next) => {
		live.current = next;
		setSnap(next);
	};
	const flush = () => {
		if (timer.current == null) return;
		window.clearTimeout(timer.current);
		timer.current = null;
		past.current.push(committed.current);
		if (past.current.length > 40) past.current.shift();
		committed.current = live.current;
		future.current = [];
		syncHist();
	};
	const stage = (next, immediate = false) => {
		apply(next);
		if (immediate) {
			if (timer.current) window.clearTimeout(timer.current);
			timer.current = null;
			if (!same(committed.current, next)) {
				past.current.push(committed.current);
				if (past.current.length > 40) past.current.shift();
				committed.current = next;
				future.current = [];
			}
			syncHist();
			return;
		}
		if (timer.current) window.clearTimeout(timer.current);
		timer.current = window.setTimeout(() => {
			timer.current = null;
			if (!same(committed.current, live.current)) {
				past.current.push(committed.current);
				if (past.current.length > 40) past.current.shift();
				committed.current = live.current;
				future.current = [];
				syncHist();
			}
		}, 320);
	};
	const undo = () => {
		flush();
		const prev = past.current.pop();
		if (!prev) return;
		future.current.push(committed.current);
		committed.current = prev;
		apply(prev);
		syncHist();
	};
	const redo = () => {
		flush();
		const next = future.current.pop();
		if (!next) return;
		past.current.push(committed.current);
		committed.current = next;
		apply(next);
		syncHist();
	};
	const undoRef = (0, import_react.useRef)(undo);
	const redoRef = (0, import_react.useRef)(redo);
	undoRef.current = undo;
	redoRef.current = redo;
	(0, import_react.useEffect)(() => {
		const onKey = (e) => {
			if (!(e.metaKey || e.ctrlKey)) return;
			const target = e.target;
			if (target instanceof HTMLElement && target.closest("input, textarea, select, [contenteditable='true']")) return;
			const key = e.key.toLowerCase();
			if (key === "z" && !e.shiftKey) {
				e.preventDefault();
				undoRef.current();
			} else if (key === "z" && e.shiftKey || key === "y") {
				e.preventDefault();
				redoRef.current();
			}
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, []);
	(0, import_react.useEffect)(() => {
		if (!hydrated || !itemId || loadedItem.current === itemId) return;
		const item = items.find((entry) => entry.id === itemId && entry.templateId === template.id);
		loadedItem.current = itemId;
		if (!item) return;
		cartId.current = item.id;
		const next = {
			fields: {
				...emptyFields(template),
				...item.fields
			},
			tr: { ...item.transform },
			orientation: item.orientation
		};
		committed.current = next;
		live.current = next;
		past.current = [];
		future.current = [];
		setSnap(next);
		setQty(item.qty);
		setChecked(true);
		if (item.photoKey) {
			const key = item.photoKey;
			(async () => {
				try {
					const blob = await idbGet(key);
					if (!blob) return;
					const bitmap = await createImageBitmap(blob);
					setPhoto({
						blob,
						bitmap,
						width: bitmap.width,
						height: bitmap.height,
						low: bitmap.width < CONFIG.minPhotoW || bitmap.height < CONFIG.minPhotoH
					});
				} catch {
					setPhotoError("the saved photo couldn't be opened. upload it again.");
				}
			})();
		}
	}, [
		hydrated,
		itemId,
		items,
		template
	]);
	(0, import_react.useEffect)(() => {
		const node = stageRef.current;
		if (!node) return;
		const onWheel = (e) => {
			if (!photo) return;
			if (!e.ctrlKey && !e.metaKey) return;
			e.preventDefault();
			const nextZoom = Math.min(3, Math.max(1, live.current.tr.zoom + (e.deltaY > 0 ? -.06 : .06)));
			stage({
				...live.current,
				tr: {
					...live.current.tr,
					zoom: nextZoom
				}
			});
		};
		node.addEventListener("wheel", onWheel, { passive: false });
		return () => node.removeEventListener("wheel", onWheel);
	}, [photo]);
	async function onFile(file) {
		if (!file) return;
		setPhotoError("");
		setBusy(true);
		try {
			const loaded = await readPhoto(file);
			setPhoto((prev) => {
				prev?.bitmap.close();
				return loaded;
			});
			setDevelop((n) => n + 1);
			stage({
				...live.current,
				tr: { ...DEFAULT_TRANSFORM }
			}, true);
		} catch (err) {
			setPhotoError(err instanceof Error ? err.message : "that file didn't open.");
		} finally {
			setBusy(false);
		}
	}
	async function addToCart() {
		if (!checked) {
			setNote("tick the check first. made-to-order cards can't be changed later.");
			return;
		}
		if (template.photo.w > .05 && !template.plate && !photo) {
			setNote("add a photo first. custom cards print your picture, not the stand-in.");
			return;
		}
		setBusy(true);
		const id = cartId.current;
		await whenPlate(template.plate);
		const thumb = renderThumb({
			template,
			side: "front",
			orientation: snap.orientation,
			fields: snap.fields,
			photo: photo?.bitmap ?? null,
			transform: snap.tr,
			bleed: false,
			placeholders: false
		});
		const result = await add({
			id,
			templateId: template.id,
			variant: "custom",
			orientation: snap.orientation,
			fields: snap.fields,
			transform: snap.tr,
			photoKey: photo ? `photo-${id}` : null,
			photoW: photo?.width || 0,
			photoH: photo?.height || 0,
			qty,
			unitPrice: template.priceCustom,
			thumb
		}, photo?.blob ?? null);
		setBusy(false);
		if (result === "full") {
			setNote(useCart.getState().notice || "this browser's storage is full. remove a card and try again.");
			return;
		}
		const card = stageRef.current?.querySelector(".card-slot");
		if (card instanceof HTMLElement) fly(card);
		window.setTimeout(() => {
			window.location.hash = "#/cart";
		}, 680);
	}
	async function downloadPreview() {
		downloadBlob(await renderPrint({
			template,
			side,
			orientation: snap.orientation,
			fields: snap.fields,
			photo: photo?.bitmap ?? null,
			transform: snap.tr,
			bleed: false,
			placeholders: false
		}, false), `${template.id}-${side}-preview.png`);
	}
	const price = template.priceCustom * qty;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "editor",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `editor-stage ${snap.orientation === "portrait" ? "is-portrait" : ""}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "tabletop",
					ref: stageRef,
					onPointerDown: (e) => {
						if (!photo) return;
						if (e.target.closest("button,a,input,label")) return;
						drag.current = {
							x: e.clientX,
							y: e.clientY,
							panX: live.current.tr.panX,
							panY: live.current.tr.panY,
							active: false,
							type: e.pointerType
						};
					},
					onPointerMove: (e) => {
						const start = drag.current;
						if (!start) return;
						const mdx = e.clientX - start.x;
						const mdy = e.clientY - start.y;
						if (!start.active) {
							if (Math.hypot(mdx, mdy) < 8) return;
							if (start.type === "touch" && Math.abs(mdy) > Math.abs(mdx)) {
								drag.current = null;
								return;
							}
							start.active = true;
							flush();
							try {
								e.currentTarget.setPointerCapture(e.pointerId);
							} catch {}
						}
						const dx = mdx / Math.max(1, e.currentTarget.clientWidth);
						const dy = mdy / Math.max(1, e.currentTarget.clientHeight);
						const portrait = live.current.orientation === "portrait";
						apply({
							...live.current,
							tr: {
								...live.current.tr,
								panX: clamp(start.panX + (portrait ? dy : dx) * 2.2, -1, 1),
								panY: clamp(start.panY + (portrait ? -dx : dy) * 2.2, -1, 1)
							}
						});
					},
					onPointerUp: () => {
						if (!drag.current?.active) {
							drag.current = null;
							return;
						}
						drag.current = null;
						stage(live.current, true);
					},
					onPointerCancel: () => {
						drag.current = null;
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "tape-left",
							"aria-hidden": true
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "tape-right",
							"aria-hidden": true
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardStage, {
							template,
							fields: snap.fields,
							photo: photo?.bitmap ?? null,
							transform: snap.tr,
							orientation: snap.orientation,
							flipped: side === "back",
							tilt: true,
							glow: "hover",
							placeholders: true,
							developKey: develop,
							tickKey: tick
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "row",
					style: { marginTop: 12 },
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "btn small",
						type: "button",
						onClick: () => setSide((s) => s === "front" ? "back" : "front"),
						"aria-pressed": side === "back",
						children: "flip"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "mono",
						children: [side, template.plate ? "" : ` · ${snap.orientation}`]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "controls",
				onSubmit: (e) => {
					e.preventDefault();
					addToCart();
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mono",
							children: ["custom · ", template.name]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "display",
							style: { fontSize: 48 },
							children: "make it yours."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: template.plate ? template.photo.w > .05 ? "type over a line to replace it. leave it blank and the original type stays. a photo replaces the portrait." : "type over a line to replace it. leave it blank and the original type stays on the card." : "type it. it lands on the card. grey text is a placeholder and will not print." })
					] }),
					template.photo.w > .05 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "control-block",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "display",
								style: { fontSize: 28 },
								children: "photo"
							}),
							template.plate ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mono",
								children: "optional. it covers the portrait on the front."
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "drop",
								onDragOver: (e) => e.preventDefault(),
								onDrop: (e) => {
									e.preventDefault();
									onFile(e.dataTransfer.files[0]);
								},
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "lbl",
									children: ["upload jpg, png, webp or heic · max 15 MB", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "file",
										accept: "image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif",
										onChange: (e) => {
											onFile(e.target.files?.[0]);
											e.target.value = "";
										}
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mono",
									children: busy ? "reading the photo…" : "or drop it here. it stays in this browser."
								})]
							}),
							photoError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "err",
								role: "alert",
								children: photoError
							}) : null,
							photo?.low ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "warn",
								role: "status",
								children: "low resolution, may print blurry"
							}) : null,
							photo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								className: "btn small",
								type: "button",
								onClick: () => {
									setPhoto((prev) => {
										prev?.bitmap.close();
										return null;
									});
									stage({
										...live.current,
										tr: { ...DEFAULT_TRANSFORM }
									}, true);
								},
								children: "remove photo"
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "lbl",
								children: [
									"zoom ",
									snap.tr.zoom.toFixed(2),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "range",
										min: 1,
										max: 3,
										step: .01,
										value: snap.tr.zoom,
										"aria-label": "photo zoom",
										onChange: (e) => stage({
											...live.current,
											tr: {
												...live.current.tr,
												zoom: Number(e.target.value)
											}
										})
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "lbl",
								children: [
									"rotate ",
									Math.round(snap.tr.rot),
									"°",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "range",
										min: -180,
										max: 180,
										step: 1,
										value: snap.tr.rot,
										"aria-label": "photo rotation",
										onChange: (e) => stage({
											...live.current,
											tr: {
												...live.current.tr,
												rot: Number(e.target.value)
											}
										})
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mono",
								children: "drag the card to pan. pinch, or the slider, to zoom. scrolling the page still works."
							})
						]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "control-block",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "display",
								style: { fontSize: 28 },
								children: "layout"
							}),
							template.plate ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "seg",
								role: "group",
								"aria-label": "orientation",
								children: ["landscape", "portrait"].map((value) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									className: "variant",
									type: "button",
									"aria-checked": snap.orientation === value,
									onClick: () => stage({
										...live.current,
										orientation: value
									}, true),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: value })
								}, value))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "row",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										className: "btn small",
										type: "button",
										onClick: undo,
										disabled: hist.undo === 0,
										children: "undo"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										className: "btn small",
										type: "button",
										onClick: redo,
										disabled: hist.redo === 0,
										children: "redo"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										className: "btn small",
										type: "button",
										onClick: () => stage({
											fields: emptyFields(template),
											tr: { ...DEFAULT_TRANSFORM },
											orientation: "landscape"
										}, true),
										children: "reset"
									})
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "control-block",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "display",
							style: { fontSize: 28 },
							children: "words"
						}), template.fields.map((field) => {
							const value = snap.fields[field.id] || "";
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "lbl",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "row",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: field.label }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "counter",
										children: [
											value.length,
											"/",
											field.max
										]
									})]
								}), field.lines && field.lines > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									maxLength: field.max,
									value,
									placeholder: field.sample,
									"aria-label": field.label,
									onFocus: () => setSide(field.side),
									onBlur: () => setTick((n) => n + 1),
									onChange: (e) => stage({
										...live.current,
										fields: {
											...live.current.fields,
											[field.id]: e.target.value.slice(0, field.max)
										}
									})
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									maxLength: field.max,
									value,
									placeholder: field.sample,
									"aria-label": field.label,
									onFocus: () => setSide(field.side),
									onBlur: () => setTick((n) => n + 1),
									onChange: (e) => stage({
										...live.current,
										fields: {
											...live.current.fields,
											[field.id]: e.target.value.slice(0, field.max)
										}
									})
								})]
							}, field.id);
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "control-block",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "display",
								style: { fontSize: 28 },
								children: "order"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "row",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "mono",
										children: "quantity"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "qty",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												"aria-label": "fewer",
												disabled: qty <= 1,
												onClick: () => setQty((q) => Math.max(1, q - 1)),
												children: "−"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: qty }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												"aria-label": "more",
												disabled: qty >= 20,
												onClick: () => setQty((q) => Math.min(20, q + 1)),
												children: "+"
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
										className: "odo",
										"aria-label": inr(price),
										children: inr(price).split("").map((ch, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "odo-ch",
											children: ch
										}, `${ch}-${i}-${price}`))
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "check",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked,
									onChange: (e) => setChecked(e.target.checked)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "i've checked spelling and photo. made-to-order cards can't be changed." })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mono",
								children: [
									"made to order · ",
									CONFIG.madeDays,
									" · no refunds except damage on arrival, with an unboxing video, reported within 24 hours."
								]
							}),
							note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "warn",
								role: "status",
								children: note
							}) : null,
							notice && !note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "warn",
								role: "status",
								children: notice
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "row",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									className: "btn tomato",
									type: "submit",
									disabled: busy,
									children: "add to cart"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									className: "btn",
									type: "button",
									onClick: () => void downloadPreview(),
									children: "download preview"
								})]
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sticky-cta",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					className: "btn tomato",
					type: "button",
					disabled: busy,
					onClick: () => void addToCart(),
					children: ["add to cart · ", inr(price)]
				})
			})
		]
	});
}
function clamp(n, min, max) {
	return Math.min(max, Math.max(min, n));
}
function fly(from) {
	if (document.documentElement.classList.contains("reduce-motion")) return;
	const cart = document.getElementById("cart-btn");
	const canvas = from.querySelector(".face.front canvas");
	if (!cart || !(canvas instanceof HTMLCanvasElement)) return;
	const img = document.createElement("img");
	try {
		img.src = canvas.toDataURL("image/jpeg", .7);
	} catch {
		return;
	}
	const a = from.getBoundingClientRect();
	const b = cart.getBoundingClientRect();
	img.style.position = "fixed";
	img.style.left = `${a.left}px`;
	img.style.top = `${a.top}px`;
	img.style.width = `${a.width}px`;
	img.style.height = `${a.height}px`;
	img.style.zIndex = "90";
	img.style.pointerEvents = "none";
	img.style.border = "3px solid #111";
	img.style.borderRadius = "10px";
	img.style.objectFit = "cover";
	document.body.appendChild(img);
	const dx = b.left + b.width / 2 - (a.left + a.width / 2);
	const dy = b.top + b.height / 2 - (a.top + a.height / 2);
	const anim = img.animate([
		{
			transform: "translate(0,0) scale(1)",
			opacity: 1
		},
		{
			transform: `translate(${dx * .55}px, ${dy * .15 - 36}px) scale(0.7) rotate(-8deg)`,
			opacity: 1,
			offset: .5
		},
		{
			transform: `translate(${dx}px, ${dy}px) scale(0.08)`,
			opacity: .15
		}
	], {
		duration: 700,
		easing: "cubic-bezier(0.22, 1, 0.36, 1)",
		fill: "forwards"
	});
	anim.onfinish = () => img.remove();
}
var FAQ = [
	{
		q: "plastic or paper?",
		a: "plastic. premium pvc, the same heavy feel as a bank card. not paper, not a sticker sheet."
	},
	{
		q: "what size is it?",
		a: "cr80. 85.6 × 54 mm, 3.370 × 2.125 inches, landscape. rounded corners, about 3 mm. the same size as a bank card."
	},
	{
		q: "how long does it take?",
		a: "made to order. 5–8 days from when we have your print files and the order is confirmed."
	},
	{
		q: "can i cancel?",
		a: "before it hits the printer, message us and we'll stop it. once printing starts, the card is yours. these aren't stocked on a shelf."
	},
	{
		q: "what if it arrives damaged?",
		a: "film the unboxing. if the card is damaged, send that video within 24 hours and we reprint it. that's the only refund or replacement. no change-of-mind returns."
	},
	{
		q: "what photo should i use?",
		a: "jpg, png, webp, or heic if your browser can read it. under 15 MB. at least 1011 × 638 pixels or it may print soft. the file stays in your browser until you send it with the order."
	},
	{
		q: "do you keep my photo?",
		a: "no server on our side sees it. checkout downloads print files to your phone, then you send those files yourself."
	}
];
function HomePage() {
	const [offset, setOffset] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		if (document.documentElement.classList.contains("reduce-motion")) return;
		const id = window.setInterval(() => setOffset((n) => (n + 1) % TEMPLATES.length), 4200);
		return () => window.clearInterval(id);
	}, []);
	const stack = [
		0,
		1,
		2
	].map((i) => TEMPLATES[(offset + i) % TEMPLATES.length]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "hero",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "depth",
				style: { "--depth": .045 },
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "display",
						children: "make a card people actually keep."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "tagline",
						children: CONFIG.tagline
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "lede",
						style: { marginTop: 16 },
						children: [
							"premium pvc. your photo, your lines, both sides. from ",
							inr(229),
							"."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "hero-actions",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							className: "btn tomato",
							href: "#/product/quiet",
							children: "make yours"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							className: "btn",
							href: "#/shop",
							children: "browse cards"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "stickers",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "sticker mustard",
							children: "made to order"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "sticker tomato",
							children: "premium pvc"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "scroll-cue",
						"aria-hidden": true,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}), " scroll"]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "hero-stack depth",
				style: { "--depth": .11 },
				"aria-hidden": true,
				children: stack.map((template, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "floater",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardStage, {
						template,
						fields: sampleFields(template),
						glow: i === 2 ? "always" : "none",
						showBack: false,
						floatClass: [
							"float-a",
							"float-b",
							"float-c"
						][i]
					})
				}, `${template.id}-${i}`))
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "banner",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				style: { margin: 0 },
				children: [
					"first order? code ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "FREESHIP" }),
					" drops the shipping."
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				className: "btn small mustard",
				href: "#/shop",
				children: "see the cards"
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "section",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "display wipe",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "how it works" })
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "steps",
				style: { marginTop: 20 },
				children: [
					[
						"01",
						"pick a card",
						"seven designs, one size. flip them. the back is yours."
					],
					[
						"02",
						"upload and edit",
						"drop a photo, type the details, watch it land."
					],
					[
						"03",
						"we print and ship",
						`made to order. ${CONFIG.madeDays}. arrives ready for a wallet.`
					]
				].map(([n, t, d], i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "step",
					"data-rise": true,
					style: { transitionDelay: `${i * 60}ms` },
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "num",
						children: n
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "display",
						children: t
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						style: { margin: 0 },
						children: d
					})] })]
				}, n))
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "section",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "display wipe",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "the boring good stuff" })
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "trust",
				style: { marginTop: 20 },
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: "trust-card",
						"data-rise": true,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mono",
								children: "stock"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "display",
								children: "premium pvc"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "same weight and finish as a card you already trust in your wallet. both sides printed." })
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: "trust-card",
						"data-rise": true,
						style: { transitionDelay: "60ms" },
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mono",
								children: "size"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "display",
								children: "credit-card size"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "scale-row",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "scale-card",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "bank card" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "scale-card ours",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "this card" })
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mono",
								style: { marginTop: 8 },
								children: "both cr80 · 85.6 × 54 mm"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: "trust-card",
						"data-rise": true,
						style: { transitionDelay: "120ms" },
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mono",
								children: "timing"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "display",
								children: CONFIG.madeDays
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "nothing is pre-printed. we make it after you order. payment happens in the checkout you pick." })
						]
					})
				]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "section",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "display wipe",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "start here" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid-cards",
					style: { marginTop: 20 },
					children: TEMPLATES.slice(0, 4).map((template, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						template,
						index: i
					}, template.id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					style: { marginTop: 16 },
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						className: "btn",
						href: "#/shop",
						children: "all cards"
					})
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "section",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "display wipe",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "people kept them" })
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "quotes four",
				style: { marginTop: 20 },
				children: [
					[
						"ordered the bureau credential for a desk that asks too many questions. the pvc feels heavy and the print is sharp.",
						"meher s.",
						"pune"
					],
					[
						"the cedarline key stays in the wallet. people read 217 and then stop talking.",
						"arjun d.",
						"mumbai"
					],
					[
						"district 4 replaced a paper slip. six days, the portrait is sharp, no drama.",
						"nabila k.",
						"kochi"
					],
					[
						"i checked the back twice. glad i did. the card showed up exactly like the preview.",
						"dev p.",
						"jaipur"
					]
				].map(([text, name, city], i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("blockquote", {
					className: "quote",
					"data-rise": true,
					style: { transitionDelay: `${i * 60}ms` },
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"“",
						text,
						"”"
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", { children: [
						name,
						" · ",
						city
					] })]
				}, name))
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "section",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "display wipe",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "out in the wild" })
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "wall",
				style: { marginTop: 24 },
				children: TEMPLATES.slice(0, 6).map((template, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("figure", {
					className: "polaroid",
					"data-rise": true,
					style: { transitionDelay: `${Math.min(i, 8) * 60}ms` },
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "tape",
							"aria-hidden": true
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardStage, {
							template,
							fields: sampleFields(template),
							showBack: false,
							tilt: false
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("figcaption", { children: template.name })
					]
				}, template.id))
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "section",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "display wipe",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "questions" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "faq faq-list",
					style: { marginTop: 16 },
					children: FAQ.slice(0, 4).map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", { children: item.q }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: item.a })] }, item.q))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					style: { marginTop: 16 },
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "#/faq",
						children: "the rest of the faq"
					})
				})
			]
		})
	] });
}
function ShopPage() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "display",
			style: { fontSize: "clamp(48px, 8vw, 80px)" },
			children: "shop"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "lede",
			children: [
				"seven cards. one size. put your photo and your lines on the front. from ",
				inr(229),
				"."
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "stickers",
			style: { margin: "16px 0 28px" },
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "sticker mint",
				children: "5–8 days"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "sticker mustard",
				children: "both sides"
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid-cards shop",
			children: TEMPLATES.map((template, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
				template,
				index: i
			}, template.id))
		})
	] });
}
function Tile({ template, index }) {
	const [flipped, setFlipped] = (0, import_react.useState)(false);
	const fields = (0, import_react.useMemo)(() => sampleFields(template), [template]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "product-tile",
		"data-rise": true,
		style: { transitionDelay: `${Math.min(index, 8) * 60}ms` },
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "pose",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				onClick: (e) => {
					if (e.target.closest("a,button")) return;
					window.location.hash = `#/product/${template.id}`;
				},
				onKeyDown: (e) => {
					if (e.key === "Enter" || e.key === " ") {
						e.preventDefault();
						window.location.hash = `#/product/${template.id}`;
					}
				},
				role: "link",
				tabIndex: 0,
				"aria-label": `${template.name}, open`,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardStage, {
					template,
					fields,
					hoverFlip: true,
					tilt: true,
					glow: "hover",
					flipped
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "btn small flip-btn",
				type: "button",
				"aria-pressed": flipped,
				onClick: () => setFlipped((f) => !f),
				children: "flip"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "tile-copy",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "display",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: `#/product/${template.id}`,
						children: template.name
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: template.blurb }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "price",
					children: [
						"from ",
						inr(template.priceReady),
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "sticker",
							style: { marginLeft: 8 },
							children: template.sticker
						})
					]
				})
			]
		})]
	});
}
function ProductPage({ id }) {
	const template = getTemplate(id);
	const add = useCart((s) => s.add);
	const [variant, setVariant] = (0, import_react.useState)("custom");
	const [flipped, setFlipped] = (0, import_react.useState)(false);
	const [qty, setQty] = (0, import_react.useState)(1);
	const [checked, setChecked] = (0, import_react.useState)(false);
	const [note, setNote] = (0, import_react.useState)("");
	const fields = (0, import_react.useMemo)(() => template ? sampleFields(template) : {}, [template]);
	if (!template) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "empty",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "display",
			children: "that card isn't here."
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
			className: "btn",
			href: "#/shop",
			children: "back to shop"
		})]
	});
	const price = variant === "ready" ? template.priceReady : template.priceCustom;
	const card = template;
	async function addReady() {
		if (!checked) {
			setNote("tick the check. once it's in print, the words stay.");
			return;
		}
		const id = crypto.randomUUID();
		if (card.plate) await whenPlate(card.plate);
		const thumb = renderThumb({
			template: card,
			side: "front",
			orientation: "landscape",
			fields,
			photo: null,
			transform: DEFAULT_TRANSFORM,
			bleed: false,
			placeholders: false
		});
		if (await add({
			id,
			templateId: card.id,
			variant: "ready",
			orientation: "landscape",
			fields,
			transform: DEFAULT_TRANSFORM,
			photoKey: null,
			photoW: 0,
			photoH: 0,
			qty,
			unitPrice: card.priceReady,
			thumb
		}, null) === "full") {
			setNote("this browser's storage is full. remove a card and try again.");
			return;
		}
		setNote("in the cart.");
		window.location.hash = "#/cart";
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "product-layout",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardStage, {
				template,
				fields,
				flipped,
				tilt: true,
				glow: "hover"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "btn small flip-btn",
				type: "button",
				"aria-pressed": flipped,
				onClick: () => setFlipped((f) => !f),
				children: "flip"
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "buybox",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mono",
						children: ["cr80 · both sides · ", CONFIG.madeDays]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "display",
						style: { fontSize: "clamp(40px, 6vw, 64px)" },
						children: template.name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: template.blurb }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "seg",
						role: "radiogroup",
						"aria-label": "variant",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							className: "variant",
							type: "button",
							role: "radio",
							"aria-checked": variant === "ready",
							onClick: () => setVariant("ready"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "ready-made" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [inr(template.priceReady), " · printed as shown"] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							className: "variant",
							type: "button",
							role: "radio",
							"aria-checked": variant === "custom",
							onClick: () => setVariant("custom"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "custom" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								inr(template.priceCustom),
								" · ",
								template.photo.w > .05 ? "your portrait and your lines, on the card" : "your lines on the back"
							] })]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "row",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mono",
								children: "quantity"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "qty",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"aria-label": "fewer",
										disabled: qty <= 1,
										onClick: () => setQty((q) => Math.max(1, q - 1)),
										children: "−"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: qty }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"aria-label": "more",
										disabled: qty >= 20,
										onClick: () => setQty((q) => Math.min(20, q + 1)),
										children: "+"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: inr(price * qty) })
						]
					}),
					variant === "ready" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "check",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked,
							onChange: (e) => setChecked(e.target.checked)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "i've checked this card. made-to-order cards can't be changed." })]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mono",
						children: "made to order. no refunds except damage on arrival, with an unboxing video, reported within 24 hours."
					}),
					note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "warn",
						role: "status",
						children: note
					}) : null,
					variant === "ready" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "btn tomato",
						type: "button",
						onClick: () => void addReady(),
						children: "add to cart"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						className: "btn tomato",
						href: `#/customise/${template.id}`,
						children: "customise"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sticky-cta",
				children: variant === "custom" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
					className: "btn tomato",
					href: `#/customise/${template.id}`,
					children: ["customise · ", inr(template.priceCustom)]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					className: "btn tomato",
					type: "button",
					onClick: () => void addReady(),
					children: ["add · ", inr(template.priceReady)]
				})
			})
		]
	});
}
function FaqPage() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "display",
			style: { fontSize: "clamp(48px, 8vw, 80px)" },
			children: "faq"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "lede",
			children: "short answers. the long version is still short."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "faq faq-list",
			style: { marginTop: 24 },
			children: FAQ.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
				open: true,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", { children: item.q }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: item.a })]
			}, item.q))
		})
	] });
}
function PoliciesPage() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "controls",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "display",
				style: { fontSize: "clamp(48px, 8vw, 80px)" },
				children: "policies"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "policy",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "display",
						style: { fontSize: 36 },
						children: "shipping"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"every card is made to order. nothing ships from a pile. production plus delivery is ",
						CONFIG.madeDays,
						" inside India, after we have your print files and the order is confirmed."
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"shipping is ",
						inr(CONFIG.shipping),
						". it's free over ",
						inr(CONFIG.freeShipAt),
						", or with code ",
						CONFIG.freeShipCode,
						" on the first order from this browser."
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "you'll get a zip on your own device at checkout. inside are the print-ready pngs: front and back, at 300 dpi (1011 × 638 px), plus a 3 mm bleed version of each. send those files in the order chat." })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "policy",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "display",
						style: { fontSize: 36 },
						children: "refunds"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "no returns and no refunds for change of mind, spelling, or a photo you wish was different. check the preview before you order. the customiser asks you to confirm that." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "if the card arrives damaged, film the unboxing and report it within 24 hours. we reprint or refund that order. that's the only exception." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "you can cancel before printing starts. message us as soon as you know. after printing, the card is made and the sale stands." })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "policy",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "display",
					style: { fontSize: 36 },
					children: "photos"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "your photo is read in the browser. it is not uploaded to a shop server. at checkout we build the print files locally and download them, so you can send them with the order." })]
			})
		]
	});
}
function useRoute() {
	const [route, setRoute] = (0, import_react.useState)({ name: "home" });
	(0, import_react.useLayoutEffect)(() => {
		const read = () => setRoute(parseHash(window.location.hash));
		read();
		window.addEventListener("hashchange", read);
		return () => window.removeEventListener("hashchange", read);
	}, []);
	const key = routeKey(route);
	(0, import_react.useEffect)(() => {
		document.title = titleFor(route);
		window.scrollTo({
			top: 0,
			left: 0,
			behavior: "instant"
		});
	}, [key, route]);
	return route;
}
function useMotionFlags() {
	(0, import_react.useEffect)(() => {
		const lite = window.matchMedia("(pointer: coarse)").matches || (navigator.hardwareConcurrency || 8) <= 4;
		const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
		const apply = () => {
			document.documentElement.classList.toggle("lite-motion", lite);
			document.documentElement.classList.toggle("reduce-motion", reduce.matches);
		};
		apply();
		reduce.addEventListener("change", apply);
		return () => reduce.removeEventListener("change", apply);
	}, []);
}
function useSpotlight() {
	(0, import_react.useEffect)(() => {
		const root = document.documentElement;
		if (root.classList.contains("lite-motion") || root.classList.contains("reduce-motion")) return;
		const el = document.querySelector(".spotlight");
		if (!(el instanceof HTMLElement)) return;
		let raf = 0;
		let tx = 50;
		let ty = 20;
		let cx = 50;
		let cy = 20;
		const tick = () => {
			raf = 0;
			cx += (tx - cx) * .15;
			cy += (ty - cy) * .15;
			el.style.setProperty("--mx", `${cx}%`);
			el.style.setProperty("--my", `${cy}%`);
			if (Math.abs(tx - cx) > .2 || Math.abs(ty - cy) > .2) raf = requestAnimationFrame(tick);
		};
		const move = (e) => {
			tx = e.clientX / window.innerWidth * 100;
			ty = e.clientY / window.innerHeight * 100;
			if (!raf) raf = requestAnimationFrame(tick);
		};
		window.addEventListener("pointermove", move);
		return () => {
			window.removeEventListener("pointermove", move);
			cancelAnimationFrame(raf);
		};
	}, []);
}
function useScrollFx() {
	(0, import_react.useEffect)(() => {
		const root = document.documentElement;
		const header = document.querySelector(".site-header");
		let raf = 0;
		const apply = () => {
			raf = 0;
			const y = window.scrollY || 0;
			const max = Math.max(1, root.scrollHeight - window.innerHeight);
			root.style.setProperty("--scroll", String(Math.min(1, y / max)));
			root.style.setProperty("--scroll-y", `${y}px`);
			header?.classList.toggle("is-scrolled", y > 12);
		};
		const onScroll = () => {
			if (!raf) raf = requestAnimationFrame(apply);
		};
		apply();
		window.addEventListener("scroll", onScroll, { passive: true });
		window.addEventListener("resize", onScroll);
		return () => {
			window.removeEventListener("scroll", onScroll);
			window.removeEventListener("resize", onScroll);
			cancelAnimationFrame(raf);
		};
	}, []);
}
function useRise(key) {
	(0, import_react.useEffect)(() => {
		const nodes = Array.from(document.querySelectorAll("[data-rise], .wipe"));
		if (document.documentElement.classList.contains("reduce-motion")) {
			nodes.forEach((n) => n.classList.add("is-in"));
			return;
		}
		const io = new IntersectionObserver((entries) => {
			for (const entry of entries) {
				if (!entry.isIntersecting) continue;
				entry.target.classList.add("is-in");
				io.unobserve(entry.target);
			}
		}, { threshold: .12 });
		nodes.forEach((n) => io.observe(n));
		const fallback = window.setTimeout(() => nodes.forEach((n) => n.classList.add("is-in")), 800);
		return () => {
			io.disconnect();
			window.clearTimeout(fallback);
		};
	}, [key]);
}
function App() {
	const route = useRoute();
	const hydrate = useCart((s) => s.hydrate);
	const count = useCart((s) => s.items.reduce((n, item) => n + item.qty, 0));
	const [badgeOn, setBadgeOn] = (0, import_react.useState)(false);
	useMotionFlags();
	useSpotlight();
	useScrollFx();
	useRise(routeKey(route));
	(0, import_react.useEffect)(() => {
		hydrate();
		const t = window.setTimeout(() => setBadgeOn(true), 400);
		return () => window.clearTimeout(t);
	}, [hydrate]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "site",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grain",
				"aria-hidden": true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "spotlight",
				"aria-hidden": true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				className: "skip",
				href: "#content",
				children: "skip to content"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "site-header",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "scroll-progress",
					"aria-hidden": true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "header-inner",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						className: "logo",
						href: "#/",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: CONFIG.brand }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: CONFIG.tagline })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
						className: "nav",
						"aria-label": "shop",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: "#/shop",
								"aria-current": route.name === "shop" ? "page" : void 0,
								children: "shop"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: "#/faq",
								"aria-current": route.name === "faq" ? "page" : void 0,
								children: "faq"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: "#/policies",
								"aria-current": route.name === "policies" ? "page" : void 0,
								children: "policies"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: "#/cart",
								id: "cart-btn",
								"aria-current": route.name === "cart" ? "page" : void 0,
								children: ["cart", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: badgeOn ? "badge pop" : "badge",
									children: count
								}, badgeOn ? count : "boot")]
							})
						]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Marquee, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				id: "content",
				className: route.name === "product" || route.name === "edit" ? "has-sticky wrap" : "wrap",
				children: [
					route.name === "home" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HomePage, {}) : null,
					route.name === "shop" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShopPage, {}) : null,
					route.name === "product" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProductPage, { id: route.id }, route.id) : null,
					route.name === "edit" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Editor, {
						templateId: route.id,
						itemId: route.item
					}, `${route.id}:${route.item || ""}`) : null,
					route.name === "cart" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartPage, {}) : null,
					route.name === "checkout" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckoutPage, {}) : null,
					route.name === "thanks" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThanksPage, {}) : null,
					route.name === "faq" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FaqPage, {}) : null,
					route.name === "policies" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PoliciesPage, {}) : null,
					route.name === "missing" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "empty",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "display",
								children: "that page isn't here."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "the link doesn't match a card or a page in the shop." }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								className: "btn tomato",
								href: "#/shop",
								children: "browse cards"
							})
						]
					}) : null
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("footer", {
				className: "site-footer",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "wrap footer-grid",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: CONFIG.brand }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: CONFIG.tagline }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "fine",
							children: [
								"made to order pvc cards. ",
								CONFIG.madeDays,
								". no refunds once printing starts, except damage on arrival with an unboxing video reported within 24 hours."
							]
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
						className: "nav",
						"aria-label": "footer",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: "#/shop",
								children: "shop"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: "#/faq",
								children: "faq"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: "#/policies",
								children: "policies"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: "#/cart",
								children: "cart"
							})
						]
					})]
				})
			})
		]
	});
}
function Marquee() {
	const bits = [
		"premium pvc",
		"cr80",
		"both sides",
		"5–8 days",
		"from ₹229",
		"your photo",
		"your lines",
		"made to order"
	];
	const row = [...bits, ...bits];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "marquee",
		"aria-hidden": true,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "marquee-track",
			children: [row.map((bit, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: bit }, `${bit}-${i}`)), row.map((bit, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: bit }, `${bit}-b-${i}`))]
		})
	});
}
var SplitComponent = App;
//#endregion
export { SplitComponent as component };
