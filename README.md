# Zela — Office & Casual Wear

A fashion catalogue for Zela. Customers browse and order through WhatsApp.
There is no customer login, no checkout and no online payment.

React + TypeScript + Vite, with Firebase for the product catalogue and Vercel
for hosting and image storage.

## How it fits together

| Piece                | Where it lives                                                       |
| -------------------- | -------------------------------------------------------------------- |
| Products and offers  | Firestore, edited from `/admin`                                       |
| Product images       | Vercel Blob, uploaded from `/admin`                                   |
| Admin login          | Firebase Authentication (email + password)                            |
| Wishlist and cart    | The customer's own browser (localStorage) — no account needed         |
| Ordering and payment | WhatsApp                                                              |

Adding a product in the dashboard puts it on the live site immediately. No git
commit and no redeploy.

Customers read the catalogue over Firestore's REST API rather than the Firebase
SDK, which keeps the page weight small. The SDK loads only on `/admin`.

## First-time setup

### 1. Firebase

1. **Firestore Database** → Create database → **production mode** → region
   **asia-south1 (Mumbai)**.
2. **Authentication** → Get started → enable **Email/Password**.
3. **Authentication → Users → Add user** → your admin email and a strong
   password.
4. Copy that user's **UID**, then in Firestore create a collection called
   `admins` with a document whose **ID is that UID**. Add one field:
   `role` = `admin`. This is what the security rules check.
5. **Firestore → Rules** → paste the contents of `firestore.rules` → Publish.
6. **Project settings → General → Your apps → Web app** → copy the config
   values into `.env.local`.
7. **Authentication → Settings → Authorized domains** → add your Vercel domain
   and your custom domain.

Stay on the free **Spark** plan. Images go to Vercel Blob, so Firebase Storage
(which now requires a credit card) is not used.

### 2. Vercel

1. **Storage → Create → Blob store**, then copy the read/write token.
2. **Settings → Environment Variables**, add everything from `.env.example`:
   all six `VITE_FIREBASE_*` values, `BLOB_READ_WRITE_TOKEN`, `ADMIN_EMAILS`
   and `VITE_SITE_URL`.

`VITE_SITE_URL` is the live address (currently `https://zelaonline.vercel.app`). It is
used for canonical URLs, the sitemap and social share previews, so it must match
the domain people actually visit. Update it here, in `.env.local` and in
`index.html` if you later move to a custom domain.

`ADMIN_EMAILS` is a comma-separated list of the Firebase accounts allowed to
upload images. It is checked on the server, so it cannot be bypassed from the
browser.

### 3. Locally

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

Open http://localhost:5173 for the site, `/admin` for the dashboard.

### 4. Load the existing products into Firestore (once)

```bash
npm run seed
```

It asks for your admin email and password, then uploads the seven products from
`src/data/products.json`.

## Day-to-day: adding a product

1. Open `/admin` on the live site (or locally) and sign in.
2. Fill in name, price, categories, sizes and description.
3. Upload photos — they are shrunk and converted to WebP in your browser before
   being stored, so large phone photos are fine.
4. To run an offer, set an **offer price**. The product then shows the old price
   crossed out with a discount badge and appears in the Offers section.
5. Click **Add product**. It is live immediately.

Set availability to **Sold out** or **Coming soon** at any time by editing the
product. The announcement banner at the top of the site is edited on the same
page.

## Commands

| Command                   | What it does                                        |
| ------------------------- | --------------------------------------------------- |
| `npm run dev`             | Runs the site and dashboard locally                 |
| `npm run build`           | Builds the deployable site into `dist/`             |
| `npm run preview`         | Previews the built site                             |
| `npm run seed`            | Uploads `products.json` into Firestore              |
| `npm run optimize-images` | Re-converts the original photos in `images/`\*      |

\* `images/` holds the original full-size photos and is deliberately not in git,
to keep the repository small. Keep your own backup of that folder. Products
added through the dashboard do not need it — their images go to Vercel Blob.

## SEO

Product data is dynamic, but WhatsApp, Facebook and Instagram crawlers do not
run JavaScript. So `/products/:slug` is served by `api/product-meta.js`, which
looks the product up in Firestore and writes the real title, description,
preview image and structured data into the HTML before sending it. Shared links
therefore show a proper preview.

`sitemap.xml` is generated the same way by `api/sitemap.js`, so new products are
listed without a redeploy. Category and static pages are prerendered at build
time.

## Where things live

```
api/                  Vercel functions (image upload, product meta, sitemap)
lib/server/           Server-side helpers (admin token check, Firestore reads)
public/images/        Optimised images for the original seven products
images/               Original full-size photos — local only, not in git
src/data/             Categories, site settings, catalogue loading
src/pages/            One file per page
src/components/       Reusable UI
firestore.rules       Security rules to paste into Firebase
```

WhatsApp number, social links and brand text are in `src/data/site.ts`.

## Security notes

- The Firebase config values in `.env.local` are public by design. Real
  protection comes from `firestore.rules` and `ADMIN_EMAILS`.
- `BLOB_READ_WRITE_TOKEN` is a genuine secret. It has no `VITE_` prefix, so it
  is never sent to the browser. Never commit `.env.local`.
- Only accounts listed in the `admins` Firestore collection can change
  products, and only emails in `ADMIN_EMAILS` can upload images.
