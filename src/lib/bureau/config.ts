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
export const CONFIG = {
  brand: "THE CARD BUREAU",
  tagline: "Your story, issued as a card.",
  checkoutMode: "whatsapp" as "whatsapp" | "razorpay" | "form",
  /** Digits only, country code included, no plus sign. Replace before launch. */
  whatsappNumber: "919999999999",
  razorpayLink: "",
  formEndpoint: "",
  shipping: 49,
  freeShipAt: 599,
  freeShipCode: "FREESHIP",
  madeDays: "5–8 days",
  maxUploadBytes: 15 * 1024 * 1024,
  minPhotoW: 1011,
  minPhotoH: 638,
};

export function inr(n: number) {
  return "₹" + Math.round(n).toLocaleString("en-IN");
}
