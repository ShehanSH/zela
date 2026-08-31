/**
 * Zela site configuration.
 *
 * Update WhatsApp, social links, and the live domain here.
 * Product catalogue lives in `src/data/products.ts`.
 */

export const SITE_URL = (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/$/, "") || "https://zelaonline.vercel.app";

export const SITE_NAME = "Zela";
export const SITE_TAGLINE = "Office & Casual Wear";
export const SITE_COUNTRY = "Sri Lanka";

export const WHATSAPP_NUMBER = "94743546774";

export const SOCIAL = {
  instagram: "https://www.instagram.com/zelaonlinestore",
  facebook: "https://www.facebook.com/share/1AoemmbRtA/?mibextid=wwXIfr",
  tiktok: "https://www.tiktok.com/@zelaonline",
} as const;

export const BRAND = {
  madeIn: "All clothes are made in Sri Lanka.",
  delivery: "All Island Delivery Available (delivery charges will be added).",
  storyHeading: "Style made for every day.",
  story:
    "Zela designs women's office and casual wear for real days — pieces you can wear to work, then keep on for everything after.",
} as const;

export const SIZE_GUIDE = {
  note: "Measurements are in inches.",
  tagline: "Where confidence meets everyday elegance.",
  sizes: [
    { size: "S", bust: "32–34", waist: "28", hip: "36", shoulder: "14" },
    { size: "M", bust: "34–36", waist: "30", hip: "38", shoulder: "14" },
    { size: "L", bust: "36–38", waist: "32", hip: "40", shoulder: "14.5" },
    { size: "XL", bust: "38–40", waist: "34", hip: "42", shoulder: "15" },
  ],
} as const;
