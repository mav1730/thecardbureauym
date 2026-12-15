import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { CONFIG, inr } from "@/lib/bureau/config";
import { renderThumb, whenPlate } from "@/lib/bureau/render";
import { useCart } from "@/lib/bureau/store";
import { sampleFields, TEMPLATES, getTemplate } from "@/lib/bureau/templates";
import { DEFAULT_TRANSFORM, type Template } from "@/lib/bureau/types";
import { CardStage } from "./card-stage";

const FAQ = [
  {
    q: "plastic or paper?",
    a: "plastic. premium pvc, the same heavy feel as a bank card. not paper, not a sticker sheet.",
  },
  {
    q: "what size is it?",
    a: "cr80. 85.6 × 54 mm, 3.370 × 2.125 inches, landscape. rounded corners, about 3 mm. the same size as a bank card.",
  },
  {
    q: "how long does it take?",
    a: "made to order. 5–8 days from when we have your print files and the order is confirmed.",
  },
  {
    q: "can i cancel?",
    a: "before it hits the printer, message us and we'll stop it. once printing starts, the card is yours. these aren't stocked on a shelf.",
  },
  {
    q: "what if it arrives damaged?",
    a: "film the unboxing. if the card is damaged, send that video within 24 hours and we reprint it. that's the only refund or replacement. no change-of-mind returns.",
  },
  {
    q: "what photo should i use?",
    a: "jpg, png, webp, or heic if your browser can read it. under 15 MB. at least 1011 × 638 pixels or it may print soft. the file stays in your browser until you send it with the order.",
  },
  {
    q: "do you keep my photo?",
    a: "no server on our side sees it. checkout downloads print files to your phone, then you send those files yourself.",
  },
];

export function HomePage() {
  const [offset, setOffset] = useState(0);
  useEffect(() => {
    if (document.documentElement.classList.contains("reduce-motion")) return;
    const id = window.setInterval(() => setOffset((n) => (n + 1) % TEMPLATES.length), 4200);
    return () => window.clearInterval(id);
  }, []);
  const stack = [0, 1, 2].map((i) => TEMPLATES[(offset + i) % TEMPLATES.length]!);

  return (
    <div>
      <section className="hero">
        <div className="depth" style={{ "--depth": 0.045 } as CSSProperties}>
          <h1 className="display">make a card people actually keep.</h1>
          <p className="tagline">{CONFIG.tagline}</p>
          <p className="lede" style={{ marginTop: 16 }}>premium pvc. your photo, your lines, both sides. from {inr(229)}.</p>
          <div className="hero-actions">
            <a className="btn tomato" href="#/product/quiet">make yours</a>
            <a className="btn" href="#/shop">browse cards</a>
            <a className="btn mustard" href="/spider-man.html">Spider-Man</a>
          </div>
          <div className="stickers">
            <span className="sticker mustard">made to order</span>
            <span className="sticker tomato">premium pvc</span>
          </div>
          <p className="scroll-cue" aria-hidden><i /> scroll</p>
        </div>
        <div className="hero-stack depth" style={{ "--depth": 0.11 } as CSSProperties} aria-hidden>
          {stack.map((template, i) => (
            <div className="floater" key={`${template.id}-${i}`}>
              <CardStage
                template={template}
                fields={sampleFields(template)}
                glow={i === 2 ? "always" : "none"}
                showBack={false}
                floatClass={["float-a", "float-b", "float-c"][i]}
              />
            </div>
          ))}
        </div>
      </section>

      <div className="banner">
        <p style={{ margin: 0 }}>first order? code <strong>FREESHIP</strong> drops the shipping.</p>
        <a className="btn small mustard" href="#/shop">see the cards</a>
      </div>

      <section className="section">
        <h2 className="display wipe"><span>how it works</span></h2>
        <div className="steps" style={{ marginTop: 20 }}>
          {[
            ["01", "pick a card", "seven designs, one size. flip them. the back is yours."],
            ["02", "upload and edit", "drop a photo, type the details, watch it land."],
            ["03", "we print and ship", `made to order. ${CONFIG.madeDays}. arrives ready for a wallet.`],
          ].map(([n, t, d], i) => (
            <article className="step" data-rise key={n} style={{ transitionDelay: `${i * 60}ms` }}>
              <div className="num">{n}</div>
              <div>
                <h3 className="display">{t}</h3>
                <p style={{ margin: 0 }}>{d}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section">
        <h2 className="display wipe"><span>the boring good stuff</span></h2>
        <div className="trust" style={{ marginTop: 20 }}>
          <article className="trust-card" data-rise>
            <p className="mono">stock</p>
            <h3 className="display">premium pvc</h3>
            <p>same weight and finish as a card you already trust in your wallet. both sides printed.</p>
          </article>
          <article className="trust-card" data-rise style={{ transitionDelay: "60ms" }}>
            <p className="mono">size</p>
            <h3 className="display">credit-card size</h3>
            <div className="scale-row">
              <div className="scale-card"><span>bank card</span></div>
              <div className="scale-card ours"><span>this card</span></div>
            </div>
            <p className="mono" style={{ marginTop: 8 }}>both cr80 · 85.6 × 54 mm</p>
          </article>
          <article className="trust-card" data-rise style={{ transitionDelay: "120ms" }}>
            <p className="mono">timing</p>
            <h3 className="display">{CONFIG.madeDays}</h3>
            <p>nothing is pre-printed. we make it after you order. payment happens in the checkout you pick.</p>
          </article>
        </div>
      </section>

      <section className="section">
        <h2 className="display wipe"><span>start here</span></h2>
        <div className="grid-cards" style={{ marginTop: 20 }}>
          {TEMPLATES.slice(0, 4).map((template, i) => (
            <Tile key={template.id} template={template} index={i} />
          ))}
        </div>
        <p style={{ marginTop: 16 }}><a className="btn" href="#/shop">all cards</a></p>
      </section>

      <section className="section">
        <h2 className="display wipe"><span>people kept them</span></h2>
        <div className="quotes four" style={{ marginTop: 20 }}>
          {[
            ["ordered the bureau credential for a desk that asks too many questions. the pvc feels heavy and the print is sharp.", "meher s.", "pune"],
            ["the cedarline key stays in the wallet. people read 217 and then stop talking.", "arjun d.", "mumbai"],
            ["district 4 replaced a paper slip. six days, the portrait is sharp, no drama.", "nabila k.", "kochi"],
            ["i checked the back twice. glad i did. the card showed up exactly like the preview.", "dev p.", "jaipur"],
          ].map(([text, name, city], i) => (
            <blockquote className="quote" data-rise key={name} style={{ transitionDelay: `${i * 60}ms` }}>
              <p>“{text}”</p>
              <footer>{name} · {city}</footer>
            </blockquote>
          ))}
        </div>
      </section>

      <section className="section">
        <h2 className="display wipe"><span>out in the wild</span></h2>
        <div className="wall" style={{ marginTop: 24 }}>
          {TEMPLATES.slice(0, 6).map((template, i) => (
            <figure className="polaroid" data-rise key={template.id} style={{ transitionDelay: `${Math.min(i, 8) * 60}ms` }}>
              <div className="tape" aria-hidden />
              <CardStage template={template} fields={sampleFields(template)} showBack={false} tilt={false} />
              <figcaption>{template.name}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="section">
        <h2 className="display wipe"><span>questions</span></h2>
        <div className="faq faq-list" style={{ marginTop: 16 }}>
          {FAQ.slice(0, 4).map((item) => (
            <details key={item.q}>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
        <p style={{ marginTop: 16 }}><a href="#/faq">the rest of the faq</a></p>
      </section>
    </div>
  );
}

export function ShopPage() {
  return (
    <div>
      <h1 className="display" style={{ fontSize: "clamp(48px, 8vw, 80px)" }}>shop</h1>
      <p className="lede">seven custom designs. one size. put your photo and your lines on the front. from {inr(229)}.</p>
      <div className="stickers" style={{ margin: "16px 0 28px" }}>
        <span className="sticker mint">5–8 days</span>
        <span className="sticker mustard">both sides</span>
      </div>
      <p style={{ marginBottom: 28 }}><a className="btn tomato" href="/spider-man.html">Spider-Man &middot; 6 art cards</a></p>
      <div className="grid-cards shop">
        {TEMPLATES.map((template, i) => (
          <Tile key={template.id} template={template} index={i} />
        ))}
      </div>
    </div>
  );
}

function Tile({ template, index }: { template: Template; index: number }) {
  const [flipped, setFlipped] = useState(false);
  const fields = useMemo(() => sampleFields(template), [template]);
  return (
    <article className="product-tile" data-rise style={{ transitionDelay: `${Math.min(index, 8) * 60}ms` }}>
      <div className="pose">
        <div
          onClick={(e) => {
            if ((e.target as HTMLElement).closest("a,button")) return;
            window.location.hash = `#/product/${template.id}`;
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              window.location.hash = `#/product/${template.id}`;
            }
          }}
          role="link"
          tabIndex={0}
          aria-label={`${template.name}, open`}
        >
          <CardStage template={template} fields={fields} hoverFlip tilt glow="hover" flipped={flipped} />
        </div>
        <button className="btn small flip-btn" type="button" aria-pressed={flipped} onClick={() => setFlipped((f) => !f)}>
          flip
        </button>
      </div>
      <div className="tile-copy">
        <h3 className="display"><a href={`#/product/${template.id}`}>{template.name}</a></h3>
        <p>{template.blurb}</p>
        <p className="price">from {inr(template.priceReady)} <span className="sticker" style={{ marginLeft: 8 }}>{template.sticker}</span></p>
      </div>
    </article>
  );
}

export function ProductPage({ id }: { id: string }) {
  const template = getTemplate(id);
  const add = useCart((s) => s.add);
  const [variant, setVariant] = useState<"ready" | "custom">("custom");
  const [flipped, setFlipped] = useState(false);
  const [qty, setQty] = useState(1);
  const [checked, setChecked] = useState(false);
  const [note, setNote] = useState("");
  const fields = useMemo(() => (template ? sampleFields(template) : {}), [template]);
  if (!template) {
    return (
      <div className="empty">
        <h1 className="display">that card isn't here.</h1>
        <a className="btn" href="#/shop">back to shop</a>
      </div>
    );
  }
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
      placeholders: false,
    });
    const result = await add(
      {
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
        thumb,
      },
      null,
    );
    if (result === "full") {
      setNote("this browser's storage is full. remove a card and try again.");
      return;
    }
    setNote("in the cart.");
    window.location.hash = "#/cart";
  }

  return (
    <div className="product-layout">
      <div>
        <CardStage template={template} fields={fields} flipped={flipped} tilt glow="hover" />
        <button className="btn small flip-btn" type="button" aria-pressed={flipped} onClick={() => setFlipped((f) => !f)}>flip</button>
      </div>
      <div className="buybox">
        <p className="mono">cr80 · both sides · {CONFIG.madeDays}</p>
        <h1 className="display" style={{ fontSize: "clamp(40px, 6vw, 64px)" }}>{template.name}</h1>
        <p>{template.blurb}</p>
        <div className="seg" role="radiogroup" aria-label="variant">
          <button className="variant" type="button" role="radio" aria-checked={variant === "ready"} onClick={() => setVariant("ready")}>
            <b>ready-made</b>
            <span>{inr(template.priceReady)} · printed as shown</span>
          </button>
          <button className="variant" type="button" role="radio" aria-checked={variant === "custom"} onClick={() => setVariant("custom")}>
            <b>custom</b>
            <span>{inr(template.priceCustom)} · {template.photo.w > 0.05 ? "your portrait and your lines, on the card" : "your lines on the back"}</span>
          </button>
        </div>
        <div className="row">
          <span className="mono">quantity</span>
          <div className="qty">
            <button type="button" aria-label="fewer" disabled={qty <= 1} onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
            <span>{qty}</span>
            <button type="button" aria-label="more" disabled={qty >= 20} onClick={() => setQty((q) => Math.min(20, q + 1))}>+</button>
          </div>
          <strong>{inr(price * qty)}</strong>
        </div>
        {variant === "ready" ? (
          <label className="check">
            <input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} />
            <span>i've checked this card. made-to-order cards can't be changed.</span>
          </label>
        ) : null}
        <p className="mono">made to order. no refunds except damage on arrival, with an unboxing video, reported within 24 hours.</p>
        {note ? <p className="warn" role="status">{note}</p> : null}
        {variant === "ready" ? (
          <button className="btn tomato" type="button" onClick={() => void addReady()}>add to cart</button>
        ) : (
          <a className="btn tomato" href={`#/customise/${template.id}`}>customise</a>
        )}
      </div>
      <div className="sticky-cta">
        {variant === "custom" ? (
          <a className="btn tomato" href={`#/customise/${template.id}`}>customise · {inr(template.priceCustom)}</a>
        ) : (
          <button className="btn tomato" type="button" onClick={() => void addReady()}>add · {inr(template.priceReady)}</button>
        )}
      </div>
    </div>
  );
}

export function FaqPage() {
  return (
    <div>
      <h1 className="display" style={{ fontSize: "clamp(48px, 8vw, 80px)" }}>faq</h1>
      <p className="lede">short answers. the long version is still short.</p>
      <div className="faq faq-list" style={{ marginTop: 24 }}>
        {FAQ.map((item) => (
          <details key={item.q} open>
            <summary>{item.q}</summary>
            <p>{item.a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}

export function PoliciesPage() {
  return (
    <div className="controls">
      <h1 className="display" style={{ fontSize: "clamp(48px, 8vw, 80px)" }}>policies</h1>
      <article className="policy">
        <h2 className="display" style={{ fontSize: 36 }}>shipping</h2>
        <p>every card is made to order. nothing ships from a pile. production plus delivery is {CONFIG.madeDays} inside India, after we have your print files and the order is confirmed.</p>
        <p>shipping is {inr(CONFIG.shipping)}. it's free over {inr(CONFIG.freeShipAt)}, or with code {CONFIG.freeShipCode} on the first order from this browser.</p>
        <p>you'll get a zip on your own device at checkout. inside are the print-ready pngs: front and back, at 300 dpi (1011 × 638 px), plus a 3 mm bleed version of each. send those files in the order chat.</p>
      </article>
      <article className="policy">
        <h2 className="display" style={{ fontSize: 36 }}>refunds</h2>
        <p>no returns and no refunds for change of mind, spelling, or a photo you wish was different. check the preview before you order. the customiser asks you to confirm that.</p>
        <p>if the card arrives damaged, film the unboxing and report it within 24 hours. we reprint or refund that order. that's the only exception.</p>
        <p>you can cancel before printing starts. message us as soon as you know. after printing, the card is made and the sale stands.</p>
      </article>
      <article className="policy">
        <h2 className="display" style={{ fontSize: 36 }}>photos</h2>
        <p>your photo is read in the browser. it is not uploaded to a shop server. at checkout we build the print files locally and download them, so you can send them with the order.</p>
      </article>
    </div>
  );
}
