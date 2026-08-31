import { getProductBySlug } from "../lib/server/firestore.mjs";

/**
 * Serves product pages with their meta tags already filled in.
 *
 * Products live in Firestore, so the browser renders them after loading. But
 * WhatsApp, Facebook and Instagram crawlers do not run JavaScript, and would
 * otherwise show a shared product link with no image or title. This function
 * injects the real title, description, preview image and structured data into
 * the HTML before it is sent, then lets the app take over as normal.
 */

let templateCache = null;

async function getTemplate(host) {
  if (templateCache) return templateCache;
  const protocol = host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https";
  const response = await fetch(`${protocol}://${host}/index.html`);
  if (!response.ok) throw new Error(`Could not load page shell: ${response.status}`);
  templateCache = await response.text();
  return templateCache;
}

function escapeHtml(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function escapeAttr(value) {
  return escapeHtml(value).replaceAll('"', "&quot;");
}

function replaceMeta(html, meta) {
  return html
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(meta.title)}</title>`)
    .replace(
      /<meta name="description" content="[^"]*"\s*\/?>/,
      `<meta name="description" content="${escapeAttr(meta.description)}" />`,
    )
    .replace(
      /<link rel="canonical" href="[^"]*"\s*\/?>/,
      `<link rel="canonical" href="${escapeAttr(meta.url)}" />`,
    )
    .replace(
      /<meta property="og:title" content="[^"]*"\s*\/?>/,
      `<meta property="og:title" content="${escapeAttr(meta.title)}" />`,
    )
    .replace(
      /<meta property="og:description" content="[^"]*"\s*\/?>/,
      `<meta property="og:description" content="${escapeAttr(meta.description)}" />`,
    )
    .replace(
      /<meta property="og:url" content="[^"]*"\s*\/?>/,
      `<meta property="og:url" content="${escapeAttr(meta.url)}" />`,
    )
    .replace(
      /<meta property="og:image" content="[^"]*"\s*\/?>/,
      `<meta property="og:image" content="${escapeAttr(meta.image)}" />`,
    )
    .replace(
      /<meta property="og:type" content="[^"]*"\s*\/?>/,
      `<meta property="og:type" content="product" />`,
    )
    .replace(
      /<meta name="twitter:title" content="[^"]*"\s*\/?>/,
      `<meta name="twitter:title" content="${escapeAttr(meta.title)}" />`,
    )
    .replace(
      /<meta name="twitter:description" content="[^"]*"\s*\/?>/,
      `<meta name="twitter:description" content="${escapeAttr(meta.description)}" />`,
    )
    .replace(
      /<meta name="twitter:image" content="[^"]*"\s*\/?>/,
      `<meta name="twitter:image" content="${escapeAttr(meta.image)}" />`,
    );
}

function absolute(origin, value) {
  if (!value) return `${origin}/og-default.webp`;
  return value.startsWith("http") ? value : `${origin}${value}`;
}

export default async function handler(req, res) {
  const host = req.headers["x-forwarded-host"] || req.headers.host;
  const origin = process.env.VITE_SITE_URL?.replace(/\/$/, "") || `https://${host}`;

  const path = (req.url || "").split("?")[0];
  const slug = decodeURIComponent(path.replace(/^\/products\//, "").replace(/\/$/, ""));

  let html;
  try {
    html = await getTemplate(host);
  } catch (error) {
    res.statusCode = 500;
    res.setHeader("Content-Type", "text/plain");
    return res.end(error.message);
  }

  let product = null;
  let lookupFailed = false;
  try {
    product = slug ? await getProductBySlug(slug) : null;
  } catch (error) {
    // A Firestore hiccup must not turn a real product into a 404, which would
    // drop the page out of search results. Serve the app shell instead and let
    // the client render from live or bundled data.
    lookupFailed = true;
    console.error("product-meta lookup failed", error);
  }

  res.setHeader("Content-Type", "text/html; charset=utf-8");

  if (!product) {
    res.setHeader("Cache-Control", "public, s-maxage=60");
    res.statusCode = lookupFailed ? 200 : 404;
    return res.end(html);
  }

  const url = `${origin}/products/${product.slug}`;
  const price = product.salePrice && product.price && product.salePrice < product.price ? product.salePrice : product.price;

  // Sizes may cost different amounts, and the offer percentage comes off each
  // one. Mirrors `effectivePriceForSize` on the client.
  const ratio =
    product.offerPercent > 0 && product.offerPercent < 100
      ? product.offerPercent / 100
      : product.price && product.salePrice && product.salePrice < product.price
        ? (product.price - product.salePrice) / product.price
        : 0;
  const sizeAmounts = (product.sizes?.length ? product.sizes : [undefined])
    .map((size) => (size && product.sizePrices?.[size] != null ? product.sizePrices[size] : product.price))
    .filter((amount) => amount != null)
    .map((amount) => Math.round(amount * (1 - ratio)));
  const lowPrice = sizeAmounts.length ? Math.min(...sizeAmounts) : null;
  const highPrice = sizeAmounts.length ? Math.max(...sizeAmounts) : null;

  const meta = {
    title: product.seoTitle || `${product.name} | Zela Sri Lanka`,
    description:
      product.seoDescription ||
      product.description ||
      `${product.name} by Zela — women's office and casual wear made in Sri Lanka. Order via WhatsApp.`,
    url,
    image: absolute(origin, product.images?.[0]),
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: meta.description,
    image: (product.images || []).map((image) => absolute(origin, image)),
    brand: { "@type": "Brand", name: "Zela" },
    url,
  };

  if (product.status !== "coming-soon" && price != null) {
    const common = {
      url,
      priceCurrency: product.currency || "LKR",
      availability:
        product.status === "available" ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
    };

    jsonLd.offers =
      lowPrice !== highPrice
        ? {
            ...common,
            "@type": "AggregateOffer",
            lowPrice,
            highPrice,
            offerCount: product.sizes?.length || 1,
          }
        : { ...common, "@type": "Offer", price };
  }

  const output = replaceMeta(html, meta).replace(
    "</head>",
    `<script type="application/ld+json">${JSON.stringify(jsonLd).replaceAll("<", "\\u003c")}</script></head>`,
  );

  res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=86400");
  res.statusCode = 200;
  return res.end(output);
}
