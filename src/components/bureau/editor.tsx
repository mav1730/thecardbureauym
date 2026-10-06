import { useEffect, useRef, useState } from "react";
import { CONFIG, inr } from "@/lib/bureau/config";
import { idbGet } from "@/lib/bureau/idb";
import { readPhoto, type LoadedPhoto } from "@/lib/bureau/photo";
import { downloadBlob, renderPrint, renderThumb, whenPlate } from "@/lib/bureau/render";
import { emptyFields, getTemplate } from "@/lib/bureau/templates";
import { useCart } from "@/lib/bureau/store";
import { DEFAULT_TRANSFORM, type Orientation, type Side, type Template, type Transform } from "@/lib/bureau/types";
import { CardStage } from "./card-stage";

type Snap = { fields: Record<string, string>; tr: Transform; orientation: Orientation };

function same(a: Snap, b: Snap) {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function Editor({ templateId, itemId }: { templateId: string; itemId: string | null }) {
  const template = getTemplate(templateId);
  if (!template) return <Missing />;
  return <EditorBody template={template} itemId={itemId} />;
}

function Missing() {
  return (
    <div className="empty">
      <h1 className="display">that card isn't on the table.</h1>
      <a className="btn tomato" href="#/shop">back to shop</a>
    </div>
  );
}

function EditorBody({ template, itemId }: { template: Template; itemId: string | null }) {
  const hydrated = useCart((s) => s.hydrated);
  const items = useCart((s) => s.items);
  const add = useCart((s) => s.add);
  const notice = useCart((s) => s.notice);
  const initial = useRef<Snap>({ fields: emptyFields(template), tr: { ...DEFAULT_TRANSFORM }, orientation: "landscape" });
  const [snap, setSnap] = useState<Snap>(initial.current);
  const past = useRef<Snap[]>([]);
  const future = useRef<Snap[]>([]);
  const committed = useRef<Snap>(initial.current);
  const live = useRef<Snap>(initial.current);
  const timer = useRef<number | null>(null);
  const [hist, setHist] = useState({ undo: 0, redo: 0 });
  const [side, setSide] = useState<Side>("front");
  const [photo, setPhoto] = useState<LoadedPhoto | null>(null);
  const [photoError, setPhotoError] = useState("");
  const [busy, setBusy] = useState(false);
  const [checked, setChecked] = useState(false);
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState("");
  const [tick, setTick] = useState(0);
  const [develop, setDevelop] = useState(0);
  const cartId = useRef(itemId || crypto.randomUUID());
  const loadedItem = useRef<string | null>(null);
  const drag = useRef<{ x: number; y: number; panX: number; panY: number; active: boolean; type: string } | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const syncHist = () => setHist({ undo: past.current.length, redo: future.current.length });

  const apply = (next: Snap) => {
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

  const stage = (next: Snap, immediate = false) => {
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

  const undoRef = useRef(undo);
  const redoRef = useRef(redo);
  undoRef.current = undo;
  redoRef.current = redo;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey)) return;
      const target = e.target;
      if (target instanceof HTMLElement && target.closest("input, textarea, select, [contenteditable='true']")) return;
      const key = e.key.toLowerCase();
      if (key === "z" && !e.shiftKey) {
        e.preventDefault();
        undoRef.current();
      } else if ((key === "z" && e.shiftKey) || key === "y") {
        e.preventDefault();
        redoRef.current();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!hydrated || !itemId || loadedItem.current === itemId) return;
    const item = items.find((entry) => entry.id === itemId && entry.templateId === template.id);
    loadedItem.current = itemId;
    if (!item) return;
    cartId.current = item.id;
    const next = { fields: { ...emptyFields(template), ...item.fields }, tr: { ...item.transform }, orientation: item.orientation };
    committed.current = next;
    live.current = next;
    past.current = [];
    future.current = [];
    setSnap(next);
    setQty(item.qty);
    setChecked(true);
    if (item.photoKey) {
      const key = item.photoKey;
      void (async () => {
        try {
          const blob = await idbGet(key);
          if (!blob) return;
          const bitmap = await createImageBitmap(blob);
          setPhoto({
            blob,
            bitmap,
            width: bitmap.width,
            height: bitmap.height,
            low: bitmap.width < CONFIG.minPhotoW || bitmap.height < CONFIG.minPhotoH,
          });
        } catch {
          setPhotoError("the saved photo couldn't be opened. upload it again.");
        }
      })();
    }
  }, [hydrated, itemId, items, template]);

  useEffect(() => {
    const node = stageRef.current;
    if (!node) return;
    const onWheel = (e: WheelEvent) => {
      if (!photo) return;
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const nextZoom = Math.min(3, Math.max(1, live.current.tr.zoom + (e.deltaY > 0 ? -0.06 : 0.06)));
      stage({ ...live.current, tr: { ...live.current.tr, zoom: nextZoom } });
    };
    node.addEventListener("wheel", onWheel, { passive: false });
    return () => node.removeEventListener("wheel", onWheel);
  }, [photo]);

  async function onFile(file: File | undefined) {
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
      stage({ ...live.current, tr: { ...DEFAULT_TRANSFORM } }, true);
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
    if (template.photo.w > 0.05 && !template.plate && !photo) {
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
      placeholders: false,
    });
    const result = await add(
      {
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
        thumb,
      },
      photo?.blob ?? null,
    );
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
    const blob = await renderPrint(
      {
        template,
        side,
        orientation: snap.orientation,
        fields: snap.fields,
        photo: photo?.bitmap ?? null,
        transform: snap.tr,
        bleed: false,
        placeholders: false,
      },
      false,
    );
    downloadBlob(blob, `${template.id}-${side}-preview.png`);
  }

  const price = template.priceCustom * qty;

  return (
    <div className="editor">
      <div className={`editor-stage ${snap.orientation === "portrait" ? "is-portrait" : ""}`}>
        <div
          className="tabletop"
          ref={stageRef}
          onPointerDown={(e) => {
            if (!photo) return;
            if ((e.target as HTMLElement).closest("button,a,input,label")) return;
            drag.current = { x: e.clientX, y: e.clientY, panX: live.current.tr.panX, panY: live.current.tr.panY, active: false, type: e.pointerType };
          }}
          onPointerMove={(e) => {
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
                (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
              } catch {
                /* pointer already gone */
              }
            }
            const dx = mdx / Math.max(1, e.currentTarget.clientWidth);
            const dy = mdy / Math.max(1, e.currentTarget.clientHeight);
            const portrait = live.current.orientation === "portrait";
            apply({
              ...live.current,
              tr: {
                ...live.current.tr,
                panX: clamp(start.panX + (portrait ? dy : dx) * 2.2, -1, 1),
                panY: clamp(start.panY + (portrait ? -dx : dy) * 2.2, -1, 1),
              },
            });
          }}
          onPointerUp={() => {
            if (!drag.current?.active) {
              drag.current = null;
              return;
            }
            drag.current = null;
            stage(live.current, true);
          }}
          onPointerCancel={() => {
            drag.current = null;
          }}
        >
          <span className="tape-left" aria-hidden />
          <span className="tape-right" aria-hidden />
          <CardStage
            template={template}
            fields={snap.fields}
            photo={photo?.bitmap ?? null}
            transform={snap.tr}
            orientation={snap.orientation}
            flipped={side === "back"}
            tilt
            glow="hover"
            placeholders
            developKey={develop}
            tickKey={tick}
          />
        </div>
        <div className="row" style={{ marginTop: 12 }}>
          <button className="btn small" type="button" onClick={() => setSide((s) => (s === "front" ? "back" : "front"))} aria-pressed={side === "back"}>
            flip
          </button>
          <span className="mono">{side}{template.plate ? "" : ` · ${snap.orientation}`}</span>
        </div>
      </div>

      <form
        className="controls"
        onSubmit={(e) => {
          e.preventDefault();
          void addToCart();
        }}
      >
        <div>
          <p className="mono">custom · {template.name}</p>
          <h1 className="display" style={{ fontSize: 48 }}>make it yours.</h1>
          <p>
            {template.plate
              ? template.photo.w > 0.05
                ? "type over a line to replace it. leave it blank and the original type stays. a photo replaces the portrait."
                : "type over a line to replace it. leave it blank and the original type stays on the card."
              : "type it. it lands on the card. grey text is a placeholder and will not print."}
          </p>
        </div>

        {template.photo.w > 0.05 ? (
        <div className="control-block">
          <h2 className="display" style={{ fontSize: 28 }}>photo</h2>
          {template.plate ? <p className="mono">optional. it covers the portrait on the front.</p> : null}
          <div
            className="drop"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              void onFile(e.dataTransfer.files[0]);
            }}
          >
            <label className="lbl">
              upload jpg, png, webp or heic · max 15 MB
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif"
                onChange={(e) => {
                  void onFile(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </label>
            <p className="mono">{busy ? "reading the photo…" : "or drop it here. it stays in this browser."}</p>
          </div>
          {photoError ? <p className="err" role="alert">{photoError}</p> : null}
          {photo?.low ? <p className="warn" role="status">low resolution, may print blurry</p> : null}
          {photo ? (
            <button
              className="btn small"
              type="button"
              onClick={() => {
                setPhoto((prev) => {
                  prev?.bitmap.close();
                  return null;
                });
                stage({ ...live.current, tr: { ...DEFAULT_TRANSFORM } }, true);
              }}
            >
              remove photo
            </button>
          ) : null}
          <label className="lbl">
            zoom {snap.tr.zoom.toFixed(2)}
            <input
              type="range"
              min={1}
              max={3}
              step={0.01}
              value={snap.tr.zoom}
              aria-label="photo zoom"
              onChange={(e) => stage({ ...live.current, tr: { ...live.current.tr, zoom: Number(e.target.value) } })}
            />
          </label>
          <label className="lbl">
            rotate {Math.round(snap.tr.rot)}°
            <input
              type="range"
              min={-180}
              max={180}
              step={1}
              value={snap.tr.rot}
              aria-label="photo rotation"
              onChange={(e) => stage({ ...live.current, tr: { ...live.current.tr, rot: Number(e.target.value) } })}
            />
          </label>
          <p className="mono">drag the card to pan. pinch, or the slider, to zoom. scrolling the page still works.</p>
        </div>
        ) : null}

        <div className="control-block">
          <h2 className="display" style={{ fontSize: 28 }}>layout</h2>
          {template.plate ? null : (
          <div className="seg" role="group" aria-label="orientation">
            {(["landscape", "portrait"] as Orientation[]).map((value) => (
              <button
                key={value}
                className="variant"
                type="button"
                aria-checked={snap.orientation === value}
                onClick={() => stage({ ...live.current, orientation: value }, true)}
              >
                <b>{value}</b>
              </button>
            ))}
          </div>
          )}
          <div className="row">
            <button className="btn small" type="button" onClick={undo} disabled={hist.undo === 0}>undo</button>
            <button className="btn small" type="button" onClick={redo} disabled={hist.redo === 0}>redo</button>
            <button
              className="btn small"
              type="button"
              onClick={() => stage({ fields: emptyFields(template), tr: { ...DEFAULT_TRANSFORM }, orientation: "landscape" }, true)}
            >
              reset
            </button>
          </div>
        </div>

        <div className="control-block">
          <h2 className="display" style={{ fontSize: 28 }}>words</h2>
          {template.fields.map((field) => {
            const value = snap.fields[field.id] || "";
            return (
              <label className="lbl" key={field.id}>
                <span className="row">
                  <span>{field.label}</span>
                  <span className="counter">{value.length}/{field.max}</span>
                </span>
                {field.lines && field.lines > 1 ? (
                  <textarea
                    maxLength={field.max}
                    value={value}
                    placeholder={field.sample}
                    aria-label={field.label}
                    onFocus={() => setSide(field.side)}
                    onBlur={() => setTick((n) => n + 1)}
                    onChange={(e) => stage({ ...live.current, fields: { ...live.current.fields, [field.id]: e.target.value.slice(0, field.max) } })}
                  />
                ) : (
                  <input
                    type="text"
                    maxLength={field.max}
                    value={value}
                    placeholder={field.sample}
                    aria-label={field.label}
                    onFocus={() => setSide(field.side)}
                    onBlur={() => setTick((n) => n + 1)}
                    onChange={(e) => stage({ ...live.current, fields: { ...live.current.fields, [field.id]: e.target.value.slice(0, field.max) } })}
                  />
                )}
              </label>
            );
          })}
        </div>

        <div className="control-block">
          <h2 className="display" style={{ fontSize: 28 }}>order</h2>
          <div className="row">
            <span className="mono">quantity</span>
            <div className="qty">
              <button type="button" aria-label="fewer" disabled={qty <= 1} onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
              <span>{qty}</span>
              <button type="button" aria-label="more" disabled={qty >= 20} onClick={() => setQty((q) => Math.min(20, q + 1))}>+</button>
            </div>
            <strong className="odo" aria-label={inr(price)}>
              {inr(price).split("").map((ch, i) => (
                <span className="odo-ch" key={`${ch}-${i}-${price}`}>{ch}</span>
              ))}
            </strong>
          </div>
          <label className="check">
            <input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} />
            <span>i've checked spelling and photo. made-to-order cards can't be changed.</span>
          </label>
          <p className="mono">made to order · {CONFIG.madeDays} · no refunds except damage on arrival, with an unboxing video, reported within 24 hours.</p>
          {note ? <p className="warn" role="status">{note}</p> : null}
          {notice && !note ? <p className="warn" role="status">{notice}</p> : null}
          <div className="row">
            <button className="btn tomato" type="submit" disabled={busy}>add to cart</button>
            <button className="btn" type="button" onClick={() => void downloadPreview()}>download preview</button>
          </div>
        </div>
      </form>
      <div className="sticky-cta">
        <button className="btn tomato" type="button" disabled={busy} onClick={() => void addToCart()}>
          add to cart · {inr(price)}
        </button>
      </div>
    </div>
  );
}

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function fly(from: HTMLElement) {
  if (document.documentElement.classList.contains("reduce-motion")) return;
  const cart = document.getElementById("cart-btn");
  const canvas = from.querySelector(".face.front canvas");
  if (!cart || !(canvas instanceof HTMLCanvasElement)) return;
  const img = document.createElement("img");
  try {
    img.src = canvas.toDataURL("image/jpeg", 0.7);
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
  const anim = img.animate(
    [
      { transform: "translate(0,0) scale(1)", opacity: 1 },
      { transform: `translate(${dx * 0.55}px, ${dy * 0.15 - 36}px) scale(0.7) rotate(-8deg)`, opacity: 1, offset: 0.5 },
      { transform: `translate(${dx}px, ${dy}px) scale(0.08)`, opacity: 0.15 },
    ],
    { duration: 700, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" },
  );
  anim.onfinish = () => img.remove();
}
