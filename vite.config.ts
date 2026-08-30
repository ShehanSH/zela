import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { adminApi } from "./plugins/adminApi";

const root = dirname(fileURLToPath(import.meta.url));

function seoStaticPlugin(): Plugin {
  return {
    name: "zela-seo-static",
    apply: "build",
    closeBundle() {
      const dist = resolve(root, "dist");
      const indexPath = join(dist, "index.html");
      if (!existsSync(indexPath)) return;

      const indexHtml = readFileSync(indexPath, "utf8");

      const { SITE_URL, collections } = loadSeoData();

      const origin = SITE_URL.replace(/\/$/, "");

      const routes: Array<{
        path: string;
        title: string;
        description: string;
        image?: string;
        type?: string;
      }> = [
        {
          path: "/",
          title: "Zela | Women's Office & Casual Wear in Sri Lanka",
          description:
            "Discover timeless office and casual wear designed for comfort, confidence and you. Browse Zela and order via WhatsApp.",
          image: "/hero-banner-small.webp",
        },
        {
          path: "/collection",
          title: "Women's Clothing Collection | Zela Sri Lanka",
          description:
            "Browse Zela's full collection of women's office wear, casual wear, blouses, tops and dresses. Order via WhatsApp.",
          image: "/images/item4/1.webp",
        },
        {
          path: "/new-arrivals",
          title: "New Arrivals | Zela Sri Lanka",
          description:
            "See the latest Zela styles. Fresh women's office and casual wear, made in Sri Lanka. Order via WhatsApp.",
          image: "/images/item7/1.webp",
        },
        {
          path: "/offers",
          title: "Offers & Sale | Zela Sri Lanka",
          description:
            "Current offers on Zela women's office and casual wear. Reduced prices while stocks last. Order via WhatsApp.",
          image: "/images/item5/1.webp",
        },
        {
          path: "/coming-soon",
          title: "Coming Soon | Zela Sri Lanka",
          description:
            "Something beautiful is on the way. Preview upcoming Zela styles and follow us for launch updates.",
        },
        {
          path: "/size-guide",
          title: "Size Guide | Zela Sri Lanka",
          description:
            "Zela size guide for women's office and casual wear. Measurements in inches for sizes S, M, L and XL.",
          image: "/images/sizechart.webp",
        },
        {
          path: "/wishlist",
          title: "Wishlist | Zela",
          description: "Your saved Zela pieces. Wishlist is saved on this device — no account needed.",
        },
        {
          path: "/cart",
          title: "Your Cart | Zela",
          description: "Review your selected Zela pieces, then send your order on WhatsApp.",
        },
        {
          path: "/about",
          title: "About Zela | Women's Clothing Made in Sri Lanka",
          description:
            "Zela designs women's office and casual wear for real days. All clothes are made in Sri Lanka, with island-wide delivery.",
          image: "/images/item3/1.webp",
        },
        {
          path: "/admin",
          title: "Zela Admin",
          description: "Product dashboard for Zela staff.",
        },
      ];

      // Every client route needs an entry above, otherwise it 404s in
      // production: Vercel serves files from disk and there is no catch-all
      // fallback, which is what keeps unknown URLs returning a real 404.

      for (const collection of collections) {
        routes.push({
          path: `/collections/${collection.slug}`,
          title: collection.seoTitle,
          description: collection.seoDescription,
          image: collection.image,
        });
      }

      // Product pages are deliberately NOT prerendered. They come from
      // Firestore and are served by `api/product-meta.js`, which fills in the
      // meta tags per request. Writing files here would shadow that function,
      // because Vercel serves matching static files before applying rewrites.

      for (const route of routes) {
        if (route.path === "/") continue;
        const html = injectMeta(indexHtml, {
          title: route.title,
          description: route.description,
          url: `${origin}${route.path}`,
          image: route.image ? `${origin}${route.image}` : `${origin}/logo.png`,
          type: route.type ?? "website",
        });
        const file =
          route.path === "/"
            ? join(dist, "index.html")
            : join(dist, route.path.replace(/^\//, ""), "index.html");
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, html);
      }

      writeFileSync(
        join(dist, "index.html"),
        injectMeta(indexHtml, {
          title: "Zela | Women's Office & Casual Wear in Sri Lanka",
          description:
            "Discover timeless office and casual wear designed for comfort, confidence and you. Browse Zela and order via WhatsApp.",
          url: `${origin}/`,
          image: `${origin}/hero-banner-small.webp`,
          type: "website",
        }),
      );

      // sitemap.xml is generated per request by `api/sitemap.js` so newly added
      // products appear without a redeploy. It must not exist as a static file.

      writeFileSync(
        join(dist, "robots.txt"),
        `User-agent: *
Allow: /
Disallow: /admin
Disallow: /cart
Disallow: /wishlist

Sitemap: ${origin}/sitemap.xml
`,
      );

      writeFileSync(
        join(dist, "404.html"),
        injectMeta(indexHtml, {
          title: "Page Not Found | Zela",
          description: "The style you're looking for may have moved. Explore the Zela collection.",
          url: `${origin}/404`,
          image: `${origin}/logo.png`,
          type: "website",
        }),
      );
    },
  };
}

function injectMeta(
  html: string,
  meta: { title: string; description: string; url: string; image: string; type: string },
) {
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
    .replace(/<meta property="og:title" content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${escapeAttr(meta.title)}" />`)
    .replace(
      /<meta property="og:description" content="[^"]*"\s*\/?>/,
      `<meta property="og:description" content="${escapeAttr(meta.description)}" />`,
    )
    .replace(/<meta property="og:url" content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${escapeAttr(meta.url)}" />`)
    .replace(/<meta property="og:image" content="[^"]*"\s*\/?>/, `<meta property="og:image" content="${escapeAttr(meta.image)}" />`)
    .replace(/<meta property="og:type" content="[^"]*"\s*\/?>/, `<meta property="og:type" content="${escapeAttr(meta.type)}" />`)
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

function escapeHtml(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function escapeAttr(value: string) {
  return escapeHtml(value).replaceAll('"', "&quot;");
}

type SeoCollection = { slug: string; seoTitle: string; seoDescription: string; image: string };

/**
 * Categories are fixed, so their pages are prerendered at build time.
 * Product pages are handled per request by `api/product-meta.js`.
 */
function loadSeoData() {
  const SITE_URL = process.env.VITE_SITE_URL || "https://zelaonline.vercel.app";

  const collections = JSON.parse(
    readFileSync(join(root, "src", "data", "collections.json"), "utf8"),
  ) as SeoCollection[];

  return { SITE_URL, collections };
}

export default defineConfig(({ mode }) => {
  // Server-only secrets (Blob token, admin allowlist) are not exposed to the
  // browser by Vite, so load them into process.env for the dev middleware.
  Object.assign(process.env, loadEnv(mode, root, ""));

  return {
    plugins: [react(), adminApi(), seoStaticPlugin()],
    resolve: {
      alias: {
        "@": resolve(root, "src"),
      },
    },
    build: {
      sourcemap: false,
      cssCodeSplit: true,
      rollupOptions: {
        output: {
          manualChunks: {
            router: ["react-router-dom"],
          },
        },
      },
    },
  };
});
