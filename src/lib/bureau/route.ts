export type Route =
  | { name: "home" }
  | { name: "shop" }
  | { name: "product"; id: string }
  | { name: "edit"; id: string; item: string | null }
  | { name: "cart" }
  | { name: "checkout" }
  | { name: "thanks" }
  | { name: "faq" }
  | { name: "policies" }
  | { name: "missing" };

export function parseHash(hash: string): Route {
  const raw = (hash || "").replace(/^#/, "") || "/";
  const [path, query = ""] = raw.split("?");
  const parts = path.split("/").filter(Boolean).map((p) => decodeURIComponent(p));
  const params = new URLSearchParams(query);
  if (parts.length === 0) return { name: "home" };
  if (parts[0] === "shop") return { name: "shop" };
  if (parts[0] === "product" && parts[1]) return { name: "product", id: parts[1] };
  if (parts[0] === "customise" && parts[1]) return { name: "edit", id: parts[1], item: params.get("item") };
  if (parts[0] === "cart") return { name: "cart" };
  if (parts[0] === "checkout") return { name: "checkout" };
  if (parts[0] === "thanks") return { name: "thanks" };
  if (parts[0] === "faq") return { name: "faq" };
  if (parts[0] === "policies") return { name: "policies" };
  return { name: "missing" };
}

export function routeKey(route: Route) {
  if (route.name === "product" || route.name === "edit") return `${route.name}:${route.id}:${"item" in route ? route.item : ""}`;
  return route.name;
}

export function titleFor(route: Route) {
  const brand = "THE CARD BUREAU";
  switch (route.name) {
    case "home":
      return brand;
    case "shop":
      return `shop · ${brand}`;
    case "product":
      return `card · ${brand}`;
    case "edit":
      return `customise · ${brand}`;
    case "cart":
      return `cart · ${brand}`;
    case "checkout":
      return `checkout · ${brand}`;
    case "thanks":
      return `order placed · ${brand}`;
    case "faq":
      return `faq · ${brand}`;
    case "policies":
      return `policies · ${brand}`;
    case "missing":
      return `not found · ${brand}`;
    default:
      return brand;
  }
}
