import { useEffect, useMemo, useState, type FormEvent } from "react";
import { CONFIG, inr } from "@/lib/bureau/config";
import { idbGet } from "@/lib/bureau/idb";
import { downloadFiles, filesForItem, orderSummary, whatsappUrl, type PrintFile } from "@/lib/bureau/order";
import { getLastFiles } from "@/lib/bureau/render";
import { quote, useCart } from "@/lib/bureau/store";
import { getTemplate, sampleFields } from "@/lib/bureau/templates";
import type { CartItem } from "@/lib/bureau/types";
import { CardStage } from "./card-stage";
import { Confetti } from "./confetti";

const CODE_KEY = "tcb-code";

function useShipCode() {
  const [code, setCode] = useState("");
  useEffect(() => {
    try {
      setCode(sessionStorage.getItem(CODE_KEY) || "");
    } catch {
      /* ignore */
    }
  }, []);
  return {
    code,
    setCode: (value: string) => {
      setCode(value);
      try {
        sessionStorage.setItem(CODE_KEY, value);
      } catch {
        /* ignore */
      }
    },
  };
}

export function CartPage() {
  const items = useCart((s) => s.items);
  const remove = useCart((s) => s.remove);
  const setQty = useCart((s) => s.setQty);
  const notice = useCart((s) => s.notice);
  const used = useCart((s) => s.freeshipUsed);
  const { code, setCode } = useShipCode();
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
  const q = quote(subtotal, code, used, items.length > 0);

  if (!items.length) {
    return (
      <div className="empty">
        <h1 className="display">your cart is empty.</h1>
        <p>pick a card, flip it, then bring it back here.</p>
        <a className="btn tomato" href="#/shop">browse cards</a>
      </div>
    );
  }

  return (
    <div className="cart-layout">
      <div>
        <h1 className="display" style={{ fontSize: "clamp(40px, 6vw, 64px)" }}>cart</h1>
        {items.map((item) => (
          <Line key={item.id} item={item} onQty={setQty} onRemove={remove} />
        ))}
        {notice ? <p className="warn">{notice}</p> : null}
      </div>
      <aside className="buybox">
        <ShipMeter q={q} code={code} setCode={setCode} />
        <a className="btn tomato" href="#/checkout">checkout</a>
        <p className="mono">made to order · {CONFIG.madeDays}. no refunds except damage on arrival, unboxing video, reported within 24 hours.</p>
      </aside>
    </div>
  );
}

function Line({ item, onQty, onRemove }: { item: CartItem; onQty: (id: string, qty: number) => void; onRemove: (id: string) => void }) {
  const template = getTemplate(item.templateId);
  const name = item.fields.name || template?.name || "card";
  return (
    <div className="line">
      {item.thumb ? <img src={item.thumb} alt="" /> : <div className="thumb-fallback" />}
      <div>
        <strong>{template?.name || "card"}</strong>
        <p className="mono">
          {item.variant} · {item.orientation} · {name}
        </p>
        <div className="row">
          <div className="qty">
            <button type="button" aria-label="fewer" disabled={item.qty <= 1} onClick={() => onQty(item.id, item.qty - 1)}>−</button>
            <span>{item.qty}</span>
            <button type="button" aria-label="more" disabled={item.qty >= 20} onClick={() => onQty(item.id, item.qty + 1)}>+</button>
          </div>
          <span className="mono">{inr(item.unitPrice * item.qty)}</span>
          {item.variant === "custom" && template ? (
            <a href={`#/customise/${template.id}?item=${item.id}`}>edit</a>
          ) : null}
          <button className="btn small" type="button" onClick={() => onRemove(item.id)}>remove</button>
        </div>
      </div>
    </div>
  );
}

function ShipMeter({
  q,
  code,
  setCode,
}: {
  q: ReturnType<typeof quote>;
  code: string;
  setCode: (value: string) => void;
}) {
  const label = q.fee === 0
    ? "shipping is free."
    : `${inr(q.away)} away from free shipping.`;
  return (
    <div className="totals">
      <div><span>subtotal</span><span>{inr(q.subtotal)}</span></div>
      <div><span>shipping</span><span>{q.fee === 0 ? "free" : inr(q.fee)}</span></div>
      <div className="grand"><span>total</span><span className="odo">{inr(q.total).split("").map((ch, i) => <span className="odo-ch" key={`${q.total}-${i}`}>{ch}</span>)}</span></div>
      <p className="mono">{label}</p>
      <div className="bar" aria-hidden><span style={{ width: `${q.progress * 100}%` }} /></div>
      <label className="lbl">
        discount code
        <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="FREESHIP" aria-label="discount code" />
      </label>
      {q.rejected ? <p className="err">that code isn't active.</p> : null}
      {q.usedAlready ? <p className="warn">freeship was already used on this browser.</p> : null}
      {q.codeOk ? <p className="warn">freeship is on. shipping drops off this order.</p> : null}
    </div>
  );
}

type Buyer = { name: string; phone: string; email: string; address: string; pincode: string };

const emptyBuyer: Buyer = { name: "", phone: "", email: "", address: "", pincode: "" };

export function CheckoutPage() {
  const items = useCart((s) => s.items);
  const clear = useCart((s) => s.clear);
  const used = useCart((s) => s.freeshipUsed);
  const mark = useCart((s) => s.markFreeship);
  const { code, setCode } = useShipCode();
  const [buyer, setBuyer] = useState<Buyer>(emptyBuyer);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
  const q = quote(subtotal, code, used, items.length > 0);

  if (!items.length) {
    return (
      <div className="empty">
        <h1 className="display">nothing to check out.</h1>
        <a className="btn tomato" href="#/shop">browse cards</a>
      </div>
    );
  }

  async function submit(event: FormEvent) {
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
      const files: PrintFile[] = [];
      const warnings: string[] = [];
      for (const item of items) {
        const template = getTemplate(item.templateId);
        if (!template) continue;
        let photo: ImageBitmap | null = null;
        if (item.photoKey) {
          try {
            const blob = await idbGet(item.photoKey);
            if (blob) photo = await createImageBitmap(blob);
            else warnings.push(`${template.name} is missing its photo in this browser. the original portrait stays in the file.`);
          } catch {
            warnings.push(`${template.name}'s photo couldn't be read. the original portrait stays in the file.`);
          }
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
          orientation: item.orientation,
        })),
        shipping: q.fee,
        total: q.total,
        code: q.codeOk ? CONFIG.freeShipCode : "",
      });
      if (CONFIG.checkoutMode === "form") {
        const res = await fetch(CONFIG.formEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ summary, total: q.total }),
        });
        if (!res.ok) throw new Error("the form didn't accept the order.");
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
        when: Date.now(),
      };
      try {
        sessionStorage.setItem("tcb-last-order", JSON.stringify(record));
      } catch {
        /* thanks page still has the in-memory print files */
      }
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

  return (
    <div className="checkout-grid">
      <form
        className="controls"
        noValidate
        onSubmit={(e) => {
          void submit(e);
        }}
      >
        <h1 className="display" style={{ fontSize: "clamp(40px, 6vw, 64px)" }}>checkout</h1>
        <p>where should we send the cards? we'll download the print files on this device as you place the order.</p>
        <label className="lbl">name<input value={buyer.name} onChange={(e) => setBuyer({ ...buyer, name: e.target.value })} autoComplete="name" required /></label>
        <label className="lbl">phone<input value={buyer.phone} onChange={(e) => setBuyer({ ...buyer, phone: e.target.value })} autoComplete="tel" inputMode="tel" required /></label>
        <label className="lbl">email<input type="email" value={buyer.email} onChange={(e) => setBuyer({ ...buyer, email: e.target.value })} autoComplete="email" required /></label>
        <label className="lbl">address<textarea value={buyer.address} onChange={(e) => setBuyer({ ...buyer, address: e.target.value })} autoComplete="street-address" required /></label>
        <label className="lbl">pincode<input value={buyer.pincode} onChange={(e) => setBuyer({ ...buyer, pincode: e.target.value })} inputMode="numeric" autoComplete="postal-code" required /></label>
        <p className="mono">made to order · {CONFIG.madeDays}. no returns or refunds except if it arrives damaged. you'll need an unboxing video, and you report it within 24 hours.</p>
        {CONFIG.whatsappNumber.includes("9999999999") && CONFIG.checkoutMode === "whatsapp" ? (
          <p className="warn">demo line: this opens whatsapp to the number in the shop config. swap it before you take real orders.</p>
        ) : null}
        {error ? <p className="err" role="alert">{error}</p> : null}
        <button className="btn tomato" type="submit" disabled={busy}>{busy ? "preparing print files…" : "place order"}</button>
      </form>
      <aside className="buybox">
        <ShipMeter q={q} code={code} setCode={setCode} />
        <ul className="mono">
          {items.map((item) => (
            <li key={item.id}>{getTemplate(item.templateId)?.name} · {item.variant} · x{item.qty}</li>
          ))}
        </ul>
      </aside>
    </div>
  );
}

function validate(buyer: Buyer) {
  if (buyer.name.trim().length < 2) return "add the name we should print on the parcel.";
  const digits = buyer.phone.replace(/\D/g, "");
  const phoneOk = digits.length === 10 || (digits.length === 12 && digits.startsWith("91")) || (digits.length === 11 && digits.startsWith("0"));
  if (!phoneOk) return "that phone number looks short.";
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

function checkoutUrl(summary: string) {
  if (CONFIG.checkoutMode === "razorpay") return CONFIG.razorpayLink;
  if (CONFIG.checkoutMode === "form") return "";
  return whatsappUrl(summary);
}

function revealCheckout(popup: Window | null, url: string) {
  if (CONFIG.checkoutMode === "form") return true;
  if (!url) return false;
  if (popup && !popup.closed) {
    try {
      popup.location.href = url;
      return true;
    } catch {
      popup.close();
    }
  }
  return false;
}

export function ThanksPage() {
  const [order, setOrder] = useState<LastOrder | null>(() => readLastOrder());
  const [fire, setFire] = useState(0);
  const files = useMemo(() => getLastFiles(), [order]);
  useEffect(() => {
    setOrder(readLastOrder());
    setFire(1);
  }, []);
  const template = getTemplate(order?.templateId || "quiet");
  if (!order) {
    return (
      <div className="empty">
        <h1 className="display">no order in this browser.</h1>
        <a className="btn" href="#/shop">browse cards</a>
      </div>
    );
  }
  const zip = files.find((file) => file.name.endsWith(".zip"));
  const pngs = files.filter((file) => !file.name.endsWith(".zip"));
  return (
    <div>
      <Confetti fire={fire} />
      <div className="thanks-stage spin-once">
        {template ? (
          <CardStage
            template={template}
            fields={order.fields && Object.keys(order.fields).length ? order.fields : sampleFields(template)}
            orientation={order.orientation || "landscape"}
            glow="always"
          />
        ) : null}
        <div className="stamp">order placed</div>
      </div>
      <h1 className="display" style={{ fontSize: "clamp(42px, 7vw, 72px)" }}>order placed.</h1>
      <p className="mono">{order.id} · {inr(order.total)}</p>
      <p>a zip of the print files should be in your downloads. it has front and back, trim and bleed, at 300 dpi. send those pngs in the chat. if the download didn't start, grab it again before you refresh.</p>
      {order.payUrl && !order.payOpened ? (
        <p className="warn">the chat tab was blocked. open it from here, then send the zip.</p>
      ) : null}
      {order.warnings?.length ? <p className="warn">{order.warnings.join(" ")}</p> : null}
      <div className="row">
        {zip ? (
          <button className="btn tomato" type="button" onClick={() => saveFile(zip)}>download print files</button>
        ) : (
          <p className="mono">refresh cleared the files. place the order again if you still need them.</p>
        )}
        {order.payUrl ? (
          <a className="btn" href={order.payUrl} target="_blank" rel="noreferrer">
            {CONFIG.checkoutMode === "razorpay" ? "open payment" : "open whatsapp"}
          </a>
        ) : null}
      </div>
      {pngs.length ? (
        <div className="row" style={{ marginTop: 12 }}>
          {pngs.map((file) => (
            <button key={file.name} className="btn small" type="button" onClick={() => saveFile(file)}>{file.name}</button>
          ))}
        </div>
      ) : null}
      <pre className="panel" style={{ whiteSpace: "pre-wrap", marginTop: 16 }}>{order.summary}</pre>
    </div>
  );
}

type LastOrder = {
  id: string;
  summary: string;
  total: number;
  warnings?: string[];
  templateId?: string;
  fields?: Record<string, string>;
  orientation?: "landscape" | "portrait";
  payUrl?: string;
  payOpened?: boolean;
};

function readLastOrder(): LastOrder | null {
  try {
    const raw = sessionStorage.getItem("tcb-last-order");
    return raw ? (JSON.parse(raw) as LastOrder) : null;
  } catch {
    return null;
  }
}

function saveFile(file: { name: string; blob: Blob }) {
  const url = URL.createObjectURL(file.blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = file.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}
