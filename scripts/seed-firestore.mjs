/**
 * One-time upload of the products in `src/data/products.json` into Firestore.
 *
 * Run with:  npm run seed
 *
 * It signs in with your Firebase admin email and password, so it obeys the same
 * security rules as the dashboard. Nothing is deleted; products with the same
 * id are overwritten.
 */
import { readFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createInterface } from "node:readline";
import { initializeApp } from "firebase/app";
import { getAuth, signInWithEmailAndPassword } from "firebase/auth";
import { doc, getFirestore, setDoc } from "firebase/firestore";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

function loadEnvFile() {
  const file = join(root, ".env.local");
  if (!existsSync(file)) return {};
  const out = {};
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (match) out[match[1]] = match[2].replace(/^["']|["']$/g, "");
  }
  return out;
}

function ask(question, { hidden = false } = {}) {
  const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
  return new Promise((resolvePrompt) => {
    if (hidden) {
      rl._writeToOutput = function (text) {
        if (text.includes(question)) rl.output.write(text);
        else rl.output.write("*");
      };
    }
    rl.question(question, (answer) => {
      rl.output.write("\n");
      rl.close();
      resolvePrompt(answer.trim());
    });
  });
}

const env = { ...loadEnvFile(), ...process.env };

const config = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
};

if (!config.apiKey || !config.projectId) {
  console.error("Missing Firebase settings. Copy .env.example to .env.local and fill it in first.");
  process.exit(1);
}

const email = env.SEED_ADMIN_EMAIL || (await ask("Admin email: "));
const password = env.SEED_ADMIN_PASSWORD || (await ask("Admin password: ", { hidden: true }));

const app = initializeApp(config);
const auth = getAuth(app);
const db = getFirestore(app);

try {
  await signInWithEmailAndPassword(auth, email, password);
} catch (error) {
  console.error(`Sign in failed: ${error.code || error.message}`);
  process.exit(1);
}

const products = JSON.parse(readFileSync(join(root, "src", "data", "products.json"), "utf8"));
const base = Date.now();

for (const [index, product] of products.entries()) {
  const payload = {
    slug: product.slug,
    name: product.name,
    price: product.price ?? null,
    salePrice: null,
    offerLabel: null,
    currency: product.currency ?? "LKR",
    color: product.color ?? null,
    material: product.material ?? null,
    sizes: product.sizes ?? [],
    images: product.images ?? [],
    categories: product.categories ?? [],
    status: product.status,
    isNewArrival: Boolean(product.isNewArrival),
    featuredLabel: product.featuredLabel ?? null,
    description: product.description ?? null,
    seoTitle: product.seoTitle ?? null,
    seoDescription: product.seoDescription ?? null,
    alt: product.alt,
    // Keeps the existing order, and leaves room above for products added later.
    displayOrder: base - index * 1000,
  };

  await setDoc(doc(db, "products", product.id), payload, { merge: true });
  console.log(`  uploaded ${product.name}`);
}

await setDoc(doc(db, "settings", "promo"), { enabled: false, text: "", link: "" }, { merge: true });

const categories = JSON.parse(readFileSync(join(root, "src", "data", "collections.json"), "utf8"));
await setDoc(doc(db, "settings", "categories"), { items: categories }, { merge: true });

console.log(`\nDone. ${products.length} products are now in Firestore. Categories seeded.`);
process.exit(0);
