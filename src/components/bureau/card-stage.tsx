import { useEffect, useRef } from "react";
import { holoScreenBox, loadPlate, renderCanvas } from "@/lib/bureau/render";
import { DEFAULT_TRANSFORM, type DrawInput, type Orientation, type Template, type Transform } from "@/lib/bureau/types";

type Props = {
  template: Template;
  fields?: Record<string, string>;
  photo?: CanvasImageSource | null;
  transform?: Transform;
  orientation?: Orientation;
  flipped?: boolean;
  hoverFlip?: boolean;
  tilt?: boolean;
  glow?: "none" | "hover" | "always";
  placeholders?: boolean;
  showBack?: boolean;
  floatClass?: string;
  developKey?: number;
  tickKey?: number;
  className?: string;
};

export function CardStage({
  template,
  fields,
  photo = null,
  transform = DEFAULT_TRANSFORM,
  orientation = "landscape",
  flipped = false,
  hoverFlip = false,
  tilt = false,
  glow = "none",
  placeholders = false,
  showBack = true,
  floatClass,
  developKey = 0,
  tickKey = 0,
  className,
}: Props) {
  const slotRef = useRef<HTMLDivElement>(null);
  const frontRef = useRef<HTMLCanvasElement>(null);
  const backRef = useRef<HTMLCanvasElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);

  const fieldKey = JSON.stringify(fields || {});
  const trKey = `${transform.zoom}|${transform.panX}|${transform.panY}|${transform.rot}`;

  useEffect(() => {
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
      const base: Omit<DrawInput, "side"> = {
        template,
        orientation,
        fields: fields || {},
        photo,
        transform,
        bleed: false,
        placeholders,
      };
      renderCanvas(front, w, h, { ...base, side: "front" });
      if (back && showBack) renderCanvas(back, w, h, { ...base, side: "back" });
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
    void document.fonts?.ready.then(schedule);
    schedule();
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [template, orientation, fieldKey, trKey, photo, placeholders, showBack]);

  useEffect(() => {
    const layer = tiltRef.current;
    const slot = slotRef.current;
    if (!layer || !slot || !tilt) return;
    if (document.documentElement.classList.contains("lite-motion")) return;
    if (document.documentElement.classList.contains("reduce-motion")) return;
    const max = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--tilt-max")) || 12;
    const cur = { rx: 0, ry: 0, sx: 0, sy: 0 };
    const target = { rx: 0, ry: 0, sx: 0, sy: 0 };
    let raf = 0;
    const loop = () => {
      cur.rx += (target.rx - cur.rx) * 0.18;
      cur.ry += (target.ry - cur.ry) * 0.18;
      cur.sx += (target.sx - cur.sx) * 0.18;
      cur.sy += (target.sy - cur.sy) * 0.18;
      layer.style.transform = `rotateX(${cur.rx}deg) rotateY(${cur.ry}deg)`;
      slot.style.setProperty("--sx", cur.sx.toFixed(3));
      slot.style.setProperty("--sy", cur.sy.toFixed(3));
      if (Math.abs(target.rx - cur.rx) > 0.05 || Math.abs(target.ry - cur.ry) > 0.05) raf = requestAnimationFrame(loop);
      else {
        raf = 0;
        layer.style.willChange = "auto";
      }
    };
    const kick = () => {
      layer.style.willChange = "transform";
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const move = (e: PointerEvent) => {
      const r = slot.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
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

  useEffect(() => {
    const slot = slotRef.current;
    if (!slot || !tickKey) return;
    slot.classList.remove("do-tick");
    void slot.offsetWidth;
    slot.classList.add("do-tick");
  }, [tickKey]);

  useEffect(() => {
    const slot = slotRef.current;
    if (!slot || !developKey) return;
    const canvas = slot.querySelector(".face.front");
    const flash = slot.querySelector(".flash");
    canvas?.classList.remove("do-develop");
    flash?.classList.remove("on");
    void slot.offsetWidth;
    canvas?.classList.add("do-develop");
    flash?.classList.add("on");
  }, [developKey]);

  const holo = holoScreenBox(template, orientation);
  const holoStyle = {
    left: `${holo.x * 100}%`,
    top: `${holo.y * 100}%`,
    width: `${holo.s * 100}%`,
  };

  return (
    <div
      ref={slotRef}
      className={[
        "card-slot",
        orientation === "portrait" ? "is-portrait" : "",
        flipped ? "is-flipped" : "",
        hoverFlip ? "hover-flip" : "",
        glow === "hover" ? "glow-hover" : "",
        glow === "always" ? "glow-always" : "",
        floatClass || "",
        className || "",
      ]
        .filter(Boolean)
        .join(" ")}
      data-glow={template.glow}
    >
      <div className="glow" aria-hidden />
      <div className="tilt-layer" ref={tiltRef}>
        <div className="card-shadow" aria-hidden />
        <div className="flip-scene">
          <div className="flip-inner">
            <div className="face front">
              <canvas ref={frontRef} />
              <div className="sheen" />
              <div className="metal" />
              {template.holo.side === "front" ? <div className="holo-fx" style={holoStyle} /> : null}
              <div className="flash" />
            </div>
            {showBack ? (
              <div className="face back">
                <canvas ref={backRef} />
                <div className="sheen" />
                <div className="metal" />
                {template.holo.side === "back" ? <div className="holo-fx" style={holoStyle} /> : null}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
