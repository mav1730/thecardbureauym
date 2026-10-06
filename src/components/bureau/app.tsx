import { useEffect, useLayoutEffect, useState } from "react";
import { CONFIG } from "@/lib/bureau/config";
import { parseHash, routeKey, titleFor, type Route } from "@/lib/bureau/route";
import { useCart } from "@/lib/bureau/store";
import { CartPage, CheckoutPage, ThanksPage } from "./cart-page";
import { Editor } from "./editor";
import { FaqPage, HomePage, PoliciesPage, ProductPage, ShopPage } from "./pages";

function useRoute() {
  const [route, setRoute] = useState<Route>({ name: "home" });
  useLayoutEffect(() => {
    const read = () => setRoute(parseHash(window.location.hash));
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  const key = routeKey(route);
  useEffect(() => {
    document.title = titleFor(route);
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [key, route]);
  return route;
}

function useMotionFlags() {
  useEffect(() => {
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
  useEffect(() => {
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
      cx += (tx - cx) * 0.15;
      cy += (ty - cy) * 0.15;
      el.style.setProperty("--mx", `${cx}%`);
      el.style.setProperty("--my", `${cy}%`);
      if (Math.abs(tx - cx) > 0.2 || Math.abs(ty - cy) > 0.2) raf = requestAnimationFrame(tick);
    };
    const move = (e: PointerEvent) => {
      tx = (e.clientX / window.innerWidth) * 100;
      ty = (e.clientY / window.innerHeight) * 100;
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
  useEffect(() => {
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

function useRise(key: string) {
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>("[data-rise], .wipe"));
    const reduce = document.documentElement.classList.contains("reduce-motion");
    if (reduce) {
      nodes.forEach((n) => n.classList.add("is-in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      },
      { threshold: 0.12 },
    );
    nodes.forEach((n) => io.observe(n));
    const fallback = window.setTimeout(() => nodes.forEach((n) => n.classList.add("is-in")), 800);
    return () => {
      io.disconnect();
      window.clearTimeout(fallback);
    };
  }, [key]);
}

export function App() {
  const route = useRoute();
  const hydrate = useCart((s) => s.hydrate);
  const count = useCart((s) => s.items.reduce((n, item) => n + item.qty, 0));
  const [badgeOn, setBadgeOn] = useState(false);
  useMotionFlags();
  useSpotlight();
  useScrollFx();
  useRise(routeKey(route));
  useEffect(() => {
    hydrate();
    const t = window.setTimeout(() => setBadgeOn(true), 400);
    return () => window.clearTimeout(t);
  }, [hydrate]);

  return (
    <div className="site">
      <div className="grain" aria-hidden />
      <div className="spotlight" aria-hidden />
      <a className="skip" href="#content">skip to content</a>
      <header className="site-header">
        <div className="scroll-progress" aria-hidden><span /></div>
        <div className="header-inner">
          <a className="logo" href="#/">
            <strong>{CONFIG.brand}</strong>
            <span>{CONFIG.tagline}</span>
          </a>
          <nav className="nav" aria-label="shop">
            <a href="#/shop" aria-current={route.name === "shop" ? "page" : undefined}>shop</a>
            <a href="#/faq" aria-current={route.name === "faq" ? "page" : undefined}>faq</a>
            <a href="#/policies" aria-current={route.name === "policies" ? "page" : undefined}>policies</a>
            <a href="#/cart" id="cart-btn" aria-current={route.name === "cart" ? "page" : undefined}>
              cart
              <span className={badgeOn ? "badge pop" : "badge"} key={badgeOn ? count : "boot"}>{count}</span>
            </a>
          </nav>
        </div>
      </header>
      <Marquee />
      <main id="content" className={route.name === "product" || route.name === "edit" ? "has-sticky wrap" : "wrap"}>
        {route.name === "home" ? <HomePage /> : null}
        {route.name === "shop" ? <ShopPage /> : null}
        {route.name === "product" ? <ProductPage key={route.id} id={route.id} /> : null}
        {route.name === "edit" ? <Editor key={`${route.id}:${route.item || ""}`} templateId={route.id} itemId={route.item} /> : null}
        {route.name === "cart" ? <CartPage /> : null}
        {route.name === "checkout" ? <CheckoutPage /> : null}
        {route.name === "thanks" ? <ThanksPage /> : null}
        {route.name === "faq" ? <FaqPage /> : null}
        {route.name === "policies" ? <PoliciesPage /> : null}
        {route.name === "missing" ? (
          <div className="empty">
            <h1 className="display">that page isn't here.</h1>
            <p>the link doesn't match a card or a page in the shop.</p>
            <a className="btn tomato" href="#/shop">browse cards</a>
          </div>
        ) : null}
      </main>
      <footer className="site-footer">
        <div className="wrap footer-grid">
          <div>
            <strong>{CONFIG.brand}</strong>
            <p>{CONFIG.tagline}</p>
            <p className="fine">made to order pvc cards. {CONFIG.madeDays}. no refunds once printing starts, except damage on arrival with an unboxing video reported within 24 hours.</p>
          </div>
          <nav className="nav" aria-label="footer">
            <a href="#/shop">shop</a>
            <a href="#/faq">faq</a>
            <a href="#/policies">policies</a>
            <a href="#/cart">cart</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}

function Marquee() {
  const bits = ["premium pvc", "cr80", "both sides", "5–8 days", "from ₹229", "your photo", "your lines", "made to order"];
  const row = [...bits, ...bits];
  return (
    <div className="marquee" aria-hidden>
      <div className="marquee-track">
        {row.map((bit, i) => (
          <span key={`${bit}-${i}`}>{bit}</span>
        ))}
        {row.map((bit, i) => (
          <span key={`${bit}-b-${i}`}>{bit}</span>
        ))}
      </div>
    </div>
  );
}
