import { getAllProducts, getCategories } from "../lib/server/firestore.mjs";

const STATIC_PATHS = [
  "/",
  "/collection",
  "/new-arrivals",
  "/offers",
  "/coming-soon",
  "/size-guide",
  "/about",
];

export default async function handler(req, res) {
  const host = req.headers["x-forwarded-host"] || req.headers.host;
  const origin = process.env.VITE_SITE_URL?.replace(/\/$/, "") || `https://${host}`;
  const today = new Date().toISOString().slice(0, 10);

  let productPaths = [];
  let categoryPaths = [];
  try {
    const [products, categories] = await Promise.all([getAllProducts(), getCategories()]);
    productPaths = products.filter((product) => product.slug).map((product) => `/products/${product.slug}`);
    categoryPaths = categories
      .filter((category) => category.slug)
      .map((category) => `/collections/${category.slug}`);
  } catch (error) {
    console.error("sitemap lookup failed", error);
  }

  const urls = [...STATIC_PATHS, ...categoryPaths, ...productPaths]
    .map(
      (path) =>
        `  <url><loc>${origin}${path}</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>${
          path === "/" ? "1.0" : "0.8"
        }</priority></url>`,
    )
    .join("\n");

  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
  res.statusCode = 200;
  res.end(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
}
