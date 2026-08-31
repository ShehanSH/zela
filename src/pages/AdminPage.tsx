import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  writeBatch,
} from "firebase/firestore";
import { getDb, getFirebaseAuth } from "../lib/firebase";
import { isFirebaseConfigured } from "../lib/firebaseConfig";
import { defaultCollections } from "../data/collections";
import type { Collection, Product, ProductCategory, ProductStatus, Promo } from "../types/product";
import { compressImage } from "../utils/image";
import { Seo } from "../components/Seo";
import "../styles/admin.css";

const statuses: { value: ProductStatus; label: string }[] = [
  { value: "available", label: "Available" },
  { value: "sold-out", label: "Sold out" },
  { value: "coming-soon", label: "Coming soon" },
];

const allSizes = ["S", "M", "L", "XL"];

type Draft = {
  id: string;
  slug: string;
  name: string;
  price: string;
  /** Percentage off, as typed. Blank means no offer. */
  offerPercent: string;
  offerLabel: string;
  color: string;
  material: string;
  sizes: string[];
  /** Size to price, as typed. Blank means the size costs the normal price. */
  sizePrices: Record<string, string>;
  images: string[];
  categories: ProductCategory[];
  status: ProductStatus;
  isNewArrival: boolean;
  featuredLabel: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
  alt: string;
};

function emptyDraft(): Draft {
  return {
    id: "",
    slug: "",
    name: "",
    price: "",
    offerPercent: "",
    offerLabel: "",
    color: "",
    material: "",
    sizes: [...allSizes],
    sizePrices: {},
    images: [],
    categories: [],
    status: "available",
    isNewArrival: true,
    featuredLabel: "",
    description: "",
    seoTitle: "",
    seoDescription: "",
    alt: "",
  };
}

function toDraft(product: Product): Draft {
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    price: product.price != null ? String(product.price) : "",
    // Products saved before offers were a percentage only have a sale price,
    // so work the percentage back out for the form.
    offerPercent:
      product.offerPercent != null
        ? String(product.offerPercent)
        : product.price && product.salePrice && product.salePrice < product.price
          ? String(Math.round(((product.price - product.salePrice) / product.price) * 100))
          : "",
    offerLabel: product.offerLabel ?? "",
    color: product.color ?? "",
    material: product.material ?? "",
    sizes: product.sizes ?? [],
    sizePrices: Object.fromEntries(
      Object.entries(product.sizePrices ?? {}).map(([size, amount]) => [size, String(amount)]),
    ),
    images: product.images ?? [],
    categories: product.categories ?? [],
    status: product.status,
    isNewArrival: Boolean(product.isNewArrival),
    featuredLabel: product.featuredLabel ?? "",
    description: product.description ?? "",
    seoTitle: product.seoTitle ?? "",
    seoDescription: product.seoDescription ?? "",
    alt: product.alt ?? "",
  };
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

type SeoTouched = { title: boolean; description: boolean; alt: boolean };

function emptySeoTouched(): SeoTouched {
  return { title: false, description: false, alt: false };
}

function suggestedProductSeo(name: string, description: string) {
  const trimmed = name.trim();
  return {
    seoTitle: trimmed ? `${trimmed} | Zela Sri Lanka` : "",
    seoDescription:
      description.trim() ||
      (trimmed
        ? `${trimmed} by Zela — women's office and casual wear made in Sri Lanka. Order via WhatsApp.`
        : ""),
    alt: trimmed ? `Zela ${trimmed.toLowerCase()}` : "",
  };
}

function seoTouchedFromProduct(product: Product): SeoTouched {
  const suggested = suggestedProductSeo(product.name, product.description ?? "");
  return {
    title: Boolean(product.seoTitle?.trim() && product.seoTitle.trim() !== suggested.seoTitle),
    description: Boolean(
      product.seoDescription?.trim() && product.seoDescription.trim() !== suggested.seoDescription,
    ),
    alt: Boolean(product.alt?.trim() && product.alt.trim() !== suggested.alt),
  };
}

function moveImage(images: string[], from: number, to: number) {
  if (to < 0 || to >= images.length || from === to) return images;
  const next = [...images];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

function setMainImage(images: string[], index: number) {
  if (index <= 0 || index >= images.length) return images;
  return moveImage(images, index, 0);
}

type CategoryDraft = {
  editingSlug: string | null;
  name: string;
  slug: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
  image: string;
};

function emptyCategoryDraft(): CategoryDraft {
  return {
    editingSlug: null,
    name: "",
    slug: "",
    description: "",
    seoTitle: "",
    seoDescription: "",
    image: "",
  };
}

function toCategoryDraft(category: Collection): CategoryDraft {
  return {
    editingSlug: category.slug,
    name: category.name,
    slug: category.slug,
    description: category.description,
    seoTitle: category.seoTitle,
    seoDescription: category.seoDescription,
    image: category.image,
  };
}

function moveItem<T>(items: T[], from: number, to: number) {
  if (to < 0 || to >= items.length || from === to) return items;
  const next = [...items];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

export function AdminPage() {
  const [user, setUser] = useState<User | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) {
      setCheckingAuth(false);
      return;
    }
    return onAuthStateChanged(auth, (current) => {
      setUser(current);
      setCheckingAuth(false);
    });
  }, []);

  if (!isFirebaseConfigured) {
    return (
      <div className="admin admin-centered">
        <div className="admin-card">
          <h1>Dashboard not connected</h1>
          <p>
            Firebase details are missing. Copy <code>.env.example</code> to <code>.env.local</code>, paste your
            Firebase web config, then restart the dev server.
          </p>
          <Link className="text-link" to="/">
            Back to site
          </Link>
        </div>
      </div>
    );
  }

  if (checkingAuth) return <div className="admin admin-centered" aria-busy="true" />;
  if (!user) return <LoginScreen />;
  return <Dashboard user={user} />;
}

function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const auth = getFirebaseAuth();
    if (!auth) return;

    setBusy(true);
    setError(null);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch {
      // Deliberately vague: never reveal whether the email exists.
      setError("Email or password is incorrect.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="admin admin-centered">
      <form className="admin-card" onSubmit={handleSubmit}>
        <img src="/newlogo.png" alt="Zela" width="64" height="64" />
        <h1>Admin sign in</h1>
        <p>Only for Zela staff. Customers never need an account.</p>

        <label>
          <span>Email</span>
          <input
            type="email"
            autoComplete="username"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>
        <label>
          <span>Password</span>
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </label>

        {error ? <p className="admin-message is-error">{error}</p> : null}

        <button type="submit" disabled={busy}>
          {busy ? "Signing in…" : "Sign in"}
        </button>
        <Link className="text-link" to="/">
          Back to site
        </Link>
      </form>
    </div>
  );
}

function Dashboard({ user }: { user: User }) {
  const [list, setList] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Collection[]>(defaultCollections);
  const [categoryDraft, setCategoryDraft] = useState<CategoryDraft>(emptyCategoryDraft);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [promo, setPromo] = useState<Promo>({ enabled: false, text: "", link: "" });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [seoTouched, setSeoTouched] = useState<SeoTouched>(emptySeoTouched);
  const fileRef = useRef<HTMLInputElement>(null);
  const categoryFileRef = useRef<HTMLInputElement>(null);

  const isEditing = Boolean(draft.id);
  const isEditingCategory = Boolean(categoryDraft.editingSlug);
  const slug = useMemo(() => draft.slug || slugify(draft.name), [draft.slug, draft.name]);
  const categorySlug = useMemo(
    () => categoryDraft.slug || slugify(categoryDraft.name),
    [categoryDraft.slug, categoryDraft.name],
  );

  // Shows what each size will actually cost, so the discount never has to be
  // worked out by hand before saving.
  const pricePreview = useMemo(() => {
    const base = Number(draft.price);
    if (!draft.price.trim() || !Number.isFinite(base) || base <= 0) return null;

    const percent = Number(draft.offerPercent);
    const ratio =
      draft.offerPercent.trim() && Number.isFinite(percent) && percent > 0 && percent < 100 ? percent / 100 : 0;

    const rows = allSizes
      .filter((size) => draft.sizes.includes(size))
      .map((size) => {
        const typed = draft.sizePrices[size]?.trim();
        const typedAmount = Number(typed);
        const normal = typed && Number.isFinite(typedAmount) && typedAmount > 0 ? typedAmount : base;
        return { size, normal, now: Math.round(normal * (1 - ratio)) };
      });

    return { ratio, rows };
  }, [draft.price, draft.offerPercent, draft.sizes, draft.sizePrices]);

  useEffect(() => {
    const suggested = suggestedProductSeo(draft.name, draft.description);
    setDraft((current) => {
      const next = {
        ...current,
        seoTitle: seoTouched.title ? current.seoTitle : suggested.seoTitle,
        seoDescription: seoTouched.description ? current.seoDescription : suggested.seoDescription,
        alt: seoTouched.alt ? current.alt : suggested.alt,
      };
      if (
        next.seoTitle === current.seoTitle &&
        next.seoDescription === current.seoDescription &&
        next.alt === current.alt
      ) {
        return current;
      }
      return next;
    });
  }, [draft.name, draft.description, seoTouched]);

  function resetProductForm() {
    setDraft(emptyDraft());
    setSeoTouched(emptySeoTouched());
  }

  function beginEditProduct(product: Product) {
    setDraft(toDraft(product));
    setSeoTouched(seoTouchedFromProduct(product));
  }

  function resetSeoToAuto() {
    const suggested = suggestedProductSeo(draft.name, draft.description);
    setSeoTouched(emptySeoTouched());
    setDraft((current) => ({
      ...current,
      seoTitle: suggested.seoTitle,
      seoDescription: suggested.seoDescription,
      alt: suggested.alt,
    }));
  }

  useEffect(() => {
    const db = getDb();
    if (!db) return;

    const unsubscribeProducts = onSnapshot(
      query(collection(db, "products"), orderBy("displayOrder", "desc")),
      (snapshot) => setList(snapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() }) as Product)),
      (error) => setMessage({ kind: "error", text: `Could not load products: ${error.message}` }),
    );

    const unsubscribePromo = onSnapshot(doc(db, "settings", "promo"), (snapshot) => {
      if (snapshot.exists()) setPromo(snapshot.data() as Promo);
    });

    const unsubscribeCategories = onSnapshot(doc(db, "settings", "categories"), (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data() as { items?: Collection[] };
        if (Array.isArray(data.items) && data.items.length) setCategories(data.items);
      }
    });

    return () => {
      unsubscribeProducts();
      unsubscribePromo();
      unsubscribeCategories();
    };
  }, []);

  function update<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function toggle<T>(values: T[], value: T) {
    return values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
  }

  function updateCategory<K extends keyof CategoryDraft>(key: K, value: CategoryDraft[K]) {
    setCategoryDraft((current) => ({ ...current, [key]: value }));
  }

  async function persistCategories(items: Collection[], successText: string) {
    const db = getDb();
    if (!db) return;

    setBusy(true);
    try {
      await setDoc(doc(db, "settings", "categories"), { items });
      setMessage({ kind: "ok", text: successText });
    } catch (error) {
      setMessage({ kind: "error", text: error instanceof Error ? error.message : "Could not save categories" });
    } finally {
      setBusy(false);
    }
  }

  async function handleCategoryImageUpload(files: FileList | null) {
    if (!files?.length) return;

    setBusy(true);
    setMessage(null);
    try {
      const token = await user.getIdToken();
      const file = files[0];
      const { blob, filename } = await compressImage(file);
      const response = await fetch(`/api/upload?filename=${encodeURIComponent(filename)}`, {
        method: "POST",
        headers: { "Content-Type": "image/webp", Authorization: `Bearer ${token}` },
        body: blob,
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Upload failed");
      updateCategory("image", data.url);
      setMessage({ kind: "ok", text: "Category image uploaded." });
    } catch (error) {
      setMessage({ kind: "error", text: error instanceof Error ? error.message : "Upload failed" });
    } finally {
      setBusy(false);
      if (categoryFileRef.current) categoryFileRef.current.value = "";
    }
  }

  async function handleSaveCategory(event: FormEvent) {
    event.preventDefault();

    if (!categoryDraft.name.trim()) {
      return setMessage({ kind: "error", text: "Category name is required." });
    }
    if (!categorySlug) {
      return setMessage({ kind: "error", text: "Category address could not be generated. Use letters or numbers in the name." });
    }

    const clash = categories.find(
      (item) => item.slug === categorySlug && item.slug !== categoryDraft.editingSlug,
    );
    if (clash) {
      return setMessage({ kind: "error", text: `Another category already uses the address "${categorySlug}".` });
    }

    const entry: Collection = {
      slug: categorySlug,
      name: categoryDraft.name.trim(),
      description:
        categoryDraft.description.trim() ||
        `Browse Zela ${categoryDraft.name.trim().toLowerCase()} styles.`,
      seoTitle: categoryDraft.seoTitle.trim() || `${categoryDraft.name.trim()} | Zela Sri Lanka`,
      seoDescription:
        categoryDraft.seoDescription.trim() ||
        `Shop Zela ${categoryDraft.name.trim().toLowerCase()} — women's office and casual wear made in Sri Lanka. Order via WhatsApp.`,
      image: categoryDraft.image.trim() || "/images/item4/1.webp",
    };

    const next = categoryDraft.editingSlug
      ? categories.map((item) => (item.slug === categoryDraft.editingSlug ? entry : item))
      : [...categories, entry];

    await persistCategories(next, isEditingCategory ? "Category updated." : "Category added.");
    setCategoryDraft(emptyCategoryDraft());
  }

  async function handleDeleteCategory(category: Collection) {
    const usedBy = list.filter((product) => product.categories.includes(category.slug));
    if (usedBy.length) {
      const names = usedBy.slice(0, 3).map((product) => product.name).join(", ");
      const more = usedBy.length > 3 ? ` and ${usedBy.length - 3} more` : "";
      if (
        !window.confirm(
          `"${category.name}" is used by ${usedBy.length} product(s) (${names}${more}). Delete anyway? Products will keep the old category tag until you edit them.`,
        )
      ) {
        return;
      }
    } else if (!window.confirm(`Delete "${category.name}"? This removes it from filters and navigation.`)) {
      return;
    }

    const next = categories.filter((item) => item.slug !== category.slug);
    await persistCategories(next, `Deleted ${category.name}.`);
    if (categoryDraft.editingSlug === category.slug) setCategoryDraft(emptyCategoryDraft());
  }

  async function handleMoveCategory(index: number, direction: -1 | 1) {
    const next = moveItem(categories, index, index + direction);
    if (next === categories) return;
    await persistCategories(next, "Category order updated.");
  }

  async function handleUpload(files: FileList | null) {
    if (!files?.length) return;

    setBusy(true);
    setMessage(null);
    try {
      const token = await user.getIdToken();
      const uploaded: string[] = [];

      for (const file of files) {
        const { blob, filename } = await compressImage(file);
        const response = await fetch(`/api/upload?filename=${encodeURIComponent(filename)}`, {
          method: "POST",
          headers: { "Content-Type": "image/webp", Authorization: `Bearer ${token}` },
          body: blob,
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error ?? "Upload failed");
        uploaded.push(data.url);
      }

      setDraft((current) => ({ ...current, images: [...current.images, ...uploaded] }));
      setMessage({ kind: "ok", text: `${uploaded.length} image(s) uploaded.` });
    } catch (error) {
      setMessage({ kind: "error", text: error instanceof Error ? error.message : "Upload failed" });
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function handleSave(event: FormEvent) {
    event.preventDefault();
    const db = getDb();
    if (!db) return;

    if (!draft.name.trim()) return setMessage({ kind: "error", text: "Product name is required." });
    if (!draft.images.length) return setMessage({ kind: "error", text: "Add at least one image." });
    if (!draft.categories.length) return setMessage({ kind: "error", text: "Pick at least one category." });

    const clash = list.find((item) => item.slug === slug && item.id !== draft.id);
    if (clash) return setMessage({ kind: "error", text: `Another product already uses the address "${slug}".` });

    const price = draft.price ? Number(draft.price) : null;

    const typedPercent = draft.offerPercent.trim();
    const offerPercent = typedPercent ? Number(typedPercent) : null;
    if (offerPercent != null && (!Number.isFinite(offerPercent) || offerPercent <= 0 || offerPercent >= 100)) {
      return setMessage({ kind: "error", text: "Discount must be between 1 and 99 percent." });
    }
    if (offerPercent != null && price == null) {
      return setMessage({ kind: "error", text: "Set the normal price before adding a discount." });
    }

    // Only sizes priced differently are stored, so most products save nothing
    // here and behave exactly as before.
    const sizePrices: Record<string, number> = {};
    for (const size of draft.sizes) {
      const typed = draft.sizePrices[size]?.trim();
      if (!typed) continue;

      const amount = Number(typed);
      if (!Number.isFinite(amount) || amount <= 0) {
        return setMessage({ kind: "error", text: `The price for size ${size} is not a valid amount.` });
      }
      if (amount !== price) sizePrices[size] = amount;
    }

    const hasSizePrices = Object.keys(sizePrices).length > 0;
    if (hasSizePrices && price == null) {
      return setMessage({ kind: "error", text: "Set the normal price before giving a size its own price." });
    }

    // Stored so older code and the sitemap keep working; each size's own
    // reduced price is worked out from the percentage when it is displayed.
    const salePrice =
      offerPercent != null && price != null ? Math.round(price * (1 - offerPercent / 100)) : null;

    const id = draft.id || `${slug}-${Date.now().toString(36)}`;
    const existing = list.find((item) => item.id === draft.id);
    const suggestedSeo = suggestedProductSeo(draft.name, draft.description);
    const topOrder = list.reduce((max, item) => Math.max(max, item.displayOrder ?? 0), 0);

    const payload = {
      slug,
      name: draft.name.trim(),
      price,
      sizePrices: hasSizePrices ? sizePrices : null,
      offerPercent,
      salePrice,
      offerLabel: draft.offerLabel.trim() || null,
      currency: "LKR",
      color: draft.color.trim() || null,
      material: draft.material.trim() || null,
      sizes: draft.sizes,
      images: draft.images,
      categories: draft.categories,
      status: draft.status,
      isNewArrival: draft.isNewArrival,
      featuredLabel: draft.featuredLabel.trim() || null,
      description: draft.description.trim() || null,
      seoTitle: draft.seoTitle.trim() || suggestedSeo.seoTitle,
      seoDescription: draft.seoDescription.trim() || suggestedSeo.seoDescription,
      alt: draft.alt.trim() || suggestedSeo.alt,
      // New products go to the top. Use the product list ↑ ↓ controls to change order later.
      displayOrder: existing?.displayOrder ?? topOrder + 1000,
      updatedAt: serverTimestamp(),
    };

    setBusy(true);
    try {
      await setDoc(doc(db, "products", id), payload, { merge: true });
      resetProductForm();
      setMessage({
        kind: "ok",
        text: isEditing ? "Changes saved and live on the site." : "Product added and live on the site.",
      });
    } catch (error) {
      setMessage({ kind: "error", text: error instanceof Error ? error.message : "Save failed" });
    } finally {
      setBusy(false);
    }
  }

  async function persistProductOrder(ordered: Product[], successText: string) {
    const db = getDb();
    if (!db) return;

    setBusy(true);
    try {
      const base = Date.now();
      const batch = writeBatch(db);
      ordered.forEach((product, index) => {
        batch.update(doc(db, "products", product.id), {
          displayOrder: base - index * 1000,
          updatedAt: serverTimestamp(),
        });
      });
      await batch.commit();
      setMessage({ kind: "ok", text: successText });
    } catch (error) {
      setMessage({ kind: "error", text: error instanceof Error ? error.message : "Could not save order" });
    } finally {
      setBusy(false);
    }
  }

  async function handleMoveProduct(index: number, direction: -1 | 1) {
    const next = moveItem(list, index, index + direction);
    if (next === list) return;
    await persistProductOrder(next, "Product order updated on the website.");
  }

  async function handlePinProduct(index: number) {
    if (index === 0) return;
    const next = [list[index], ...list.filter((_, itemIndex) => itemIndex !== index)];
    await persistProductOrder(next, `"${list[index].name}" is now first on the website.`);
  }

  async function handleDelete(product: Product) {
    const db = getDb();
    if (!db) return;
    if (!window.confirm(`Delete "${product.name}"? This removes it from the site immediately.`)) return;

    setBusy(true);
    try {
      await deleteDoc(doc(db, "products", product.id));
      if (draft.id === product.id) resetProductForm();
      setMessage({ kind: "ok", text: `Deleted ${product.name}.` });
    } catch (error) {
      setMessage({ kind: "error", text: error instanceof Error ? error.message : "Delete failed" });
    } finally {
      setBusy(false);
    }
  }

  async function handleSavePromo() {
    const db = getDb();
    if (!db) return;
    setBusy(true);
    try {
      await setDoc(doc(db, "settings", "promo"), promo);
      setMessage({ kind: "ok", text: "Banner updated." });
    } catch (error) {
      setMessage({ kind: "error", text: error instanceof Error ? error.message : "Could not save banner" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="admin">
      <Seo title="Zela Admin" description="Product dashboard." path="/admin" noindex />

      <header className="admin-head">
        <div>
          <h1>Product dashboard</h1>
          <p>
            Signed in as {user.email}. Changes appear on the live site straight away — no commit, no redeploy.
          </p>
        </div>
        <div className="admin-head-actions">
          <a className="admin-link" href="/" target="_blank" rel="noreferrer">
            View site
          </a>
          <button type="button" className="admin-link" onClick={() => signOut(getFirebaseAuth()!)}>
            Sign out
          </button>
        </div>
      </header>

      {message ? <p className={`admin-message is-${message.kind}`}>{message.text}</p> : null}

      <section className="admin-promo">
        <h2>Announcement banner</h2>
        <div className="admin-promo-row">
          <label className="admin-chip">
            <input
              type="checkbox"
              checked={promo.enabled}
              onChange={(event) => setPromo({ ...promo, enabled: event.target.checked })}
            />
            <span>Show banner</span>
          </label>
          <input
            value={promo.text}
            onChange={(event) => setPromo({ ...promo, text: event.target.value })}
            placeholder="Free delivery on orders over Rs. 5000"
          />
          <input
            value={promo.link ?? ""}
            onChange={(event) => setPromo({ ...promo, link: event.target.value })}
            placeholder="/offers (optional link)"
          />
          <button type="button" onClick={handleSavePromo} disabled={busy}>
            Save
          </button>
        </div>
      </section>

      <section className="admin-categories">
        <h2>Categories ({categories.length})</h2>
        <p className="admin-hint">
          Add, edit or remove shop categories. Changes appear in collection filters and navigation straight away.
        </p>

        {categories.length ? (
          <ul className="admin-category-list">
            {categories.map((category, index) => (
              <li key={category.slug}>
                <img src={category.image} alt="" />
                <div>
                  <strong>{category.name}</strong>
                  <span>
                    /collections/{category.slug}
                    {list.some((product) => product.categories.includes(category.slug))
                      ? ` · ${list.filter((product) => product.categories.includes(category.slug)).length} product(s)`
                      : ""}
                  </span>
                </div>
                <div className="admin-list-actions">
                  <button
                    type="button"
                    aria-label={`Move ${category.name} earlier`}
                    disabled={index === 0 || busy}
                    onClick={() => handleMoveCategory(index, -1)}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    aria-label={`Move ${category.name} later`}
                    disabled={index === categories.length - 1 || busy}
                    onClick={() => handleMoveCategory(index, 1)}
                  >
                    ↓
                  </button>
                  <button type="button" onClick={() => setCategoryDraft(toCategoryDraft(category))}>
                    Edit
                  </button>
                  <button type="button" className="danger" onClick={() => handleDeleteCategory(category)}>
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="admin-hint">No categories yet. Add your first one below.</p>
        )}

        <form className="admin-category-form" onSubmit={handleSaveCategory}>
          <h3>{isEditingCategory ? "Edit category" : "Add a category"}</h3>

          <div className="admin-row">
            <label>
              <span>Name</span>
              <input
                value={categoryDraft.name}
                onChange={(event) => updateCategory("name", event.target.value)}
                placeholder="Office Wear"
                required
              />
            </label>
            <label>
              <span>Page address</span>
              <input
                value={categoryDraft.slug}
                onChange={(event) => updateCategory("slug", slugify(event.target.value))}
                placeholder={categorySlug || "auto-from-name"}
              />
            </label>
          </div>
          <p className="admin-hint">
            Collection page: <code>/collections/{categorySlug || "…"}</code>
            {isEditingCategory ? " — changing the address creates a new URL; update product tags if needed." : ""}
          </p>

          <label>
            <span>Short description</span>
            <input
              value={categoryDraft.description}
              onChange={(event) => updateCategory("description", event.target.value)}
              placeholder="Polished pieces for workdays."
            />
          </label>

          <div className="admin-row">
            <label>
              <span>SEO title</span>
              <input
                value={categoryDraft.seoTitle}
                onChange={(event) => updateCategory("seoTitle", event.target.value)}
                placeholder="Auto from name"
              />
            </label>
            <label>
              <span>Cover image URL</span>
              <input
                value={categoryDraft.image}
                onChange={(event) => updateCategory("image", event.target.value)}
                placeholder="/images/item4/1.webp"
              />
            </label>
          </div>

          <label>
            <span>SEO description</span>
            <textarea
              rows={2}
              value={categoryDraft.seoDescription}
              onChange={(event) => updateCategory("seoDescription", event.target.value)}
              placeholder="Shown in Google and when the page is shared."
            />
          </label>

          <div className="admin-category-image">
            <input
              ref={categoryFileRef}
              type="file"
              accept="image/*"
              onChange={(event) => handleCategoryImageUpload(event.target.files)}
            />
            {categoryDraft.image ? <img src={categoryDraft.image} alt="" /> : null}
          </div>

          <div className="admin-actions">
            <button type="submit" disabled={busy}>
              {busy ? "Working…" : isEditingCategory ? "Save category" : "Add category"}
            </button>
            {isEditingCategory ? (
              <button type="button" className="ghost" onClick={() => setCategoryDraft(emptyCategoryDraft())}>
                Cancel
              </button>
            ) : null}
          </div>
        </form>
      </section>

      <div className="admin-body">
        <form className="admin-form" onSubmit={handleSave}>
          <h2>{isEditing ? "Edit product" : "Add a product"}</h2>

          <label>
            <span>Product name</span>
            <input
              value={draft.name}
              onChange={(event) => update("name", event.target.value)}
              placeholder="Lilac Embroidered Blouse"
              required
            />
          </label>

          <p className="admin-hint">
            Page address: <code>/products/{slug || "…"}</code>
          </p>

          <div className="admin-row">
            <label>
              <span>Price (Rs.)</span>
              <input
                type="number"
                min="0"
                value={draft.price}
                onChange={(event) => update("price", event.target.value)}
                placeholder="1690"
              />
            </label>
            <label>
              <span>Availability</span>
              <select value={draft.status} onChange={(event) => update("status", event.target.value as ProductStatus)}>
                {statuses.map((status) => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <fieldset>
            <legend>Offer</legend>
            <div className="admin-row">
              <label>
                <span>Discount (% off)</span>
                <input
                  type="number"
                  min="0"
                  max="99"
                  value={draft.offerPercent}
                  onChange={(event) => update("offerPercent", event.target.value)}
                  placeholder="Leave empty for no offer"
                />
              </label>
              <label>
                <span>Badge text</span>
                <input
                  value={draft.offerLabel}
                  onChange={(event) => update("offerLabel", event.target.value)}
                  placeholder={draft.offerPercent.trim() ? `Auto: ${draft.offerPercent}% OFF` : "Auto, e.g. 20% OFF"}
                />
              </label>
            </div>
            <p className="admin-hint">
              The discount comes off every size, including any size with its own price. The product then shows the old
              price crossed out and appears in the Offers section.
            </p>
            {pricePreview?.rows.length ? (
              <ul className="admin-price-preview">
                {pricePreview.rows.map((row) => (
                  <li key={row.size}>
                    <strong>{row.size}</strong>
                    {pricePreview.ratio > 0 ? (
                      <>
                        <span>Rs. {row.now.toLocaleString("en-LK")}</span>
                        <s>Rs. {row.normal.toLocaleString("en-LK")}</s>
                      </>
                    ) : (
                      <span>Rs. {row.normal.toLocaleString("en-LK")}</span>
                    )}
                  </li>
                ))}
              </ul>
            ) : null}
          </fieldset>

          <fieldset>
            <legend>Categories</legend>
            <div className="admin-chips">
              {categories.map((entry) => (
                <label key={entry.slug} className="admin-chip">
                  <input
                    type="checkbox"
                    checked={draft.categories.includes(entry.slug)}
                    onChange={() => update("categories", toggle(draft.categories, entry.slug))}
                  />
                  <span>{entry.name}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend>Sizes</legend>
            <div className="admin-chips">
              {allSizes.map((size) => (
                <label key={size} className="admin-chip">
                  <input
                    type="checkbox"
                    checked={draft.sizes.includes(size)}
                    onChange={() => update("sizes", toggle(draft.sizes, size))}
                  />
                  <span>{size}</span>
                </label>
              ))}
            </div>

            {draft.sizes.length ? (
              <>
                <p className="admin-hint">
                  Costs more in a certain size? Type that size's price below. Leave a size blank and it costs the
                  normal price
                  {draft.price ? ` of Rs. ${draft.price}` : ""}.
                </p>
                <div className="admin-size-prices">
                  {allSizes
                    .filter((size) => draft.sizes.includes(size))
                    .map((size) => (
                      <label key={size} className="admin-size-price">
                        <span>{size}</span>
                        <input
                          type="number"
                          min="0"
                          value={draft.sizePrices[size] ?? ""}
                          onChange={(event) =>
                            update("sizePrices", { ...draft.sizePrices, [size]: event.target.value })
                          }
                          placeholder={draft.price ? `Same (${draft.price})` : "Same"}
                        />
                      </label>
                    ))}
                </div>
              </>
            ) : null}
          </fieldset>

          <label>
            <span>Short description</span>
            <textarea
              rows={3}
              value={draft.description}
              onChange={(event) => update("description", event.target.value)}
              placeholder="A lilac blouse with puff sleeves and delicate embroidery."
            />
          </label>

          <div className="admin-row">
            <label>
              <span>Colour</span>
              <input value={draft.color} onChange={(event) => update("color", event.target.value)} placeholder="Lilac" />
            </label>
            <label>
              <span>Material</span>
              <input
                value={draft.material}
                onChange={(event) => update("material", event.target.value)}
                placeholder="Polly Cotton"
              />
            </label>
          </div>

          <fieldset>
            <legend>Images</legend>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              multiple
              onChange={(event) => handleUpload(event.target.files)}
            />
            <p className="admin-hint">
              Photos are shrunk and converted to WebP on this device, then stored online. Use the arrows to change the
              order — image 1 is the main photo on product cards and the first image customers see.
            </p>
            {draft.images.length ? (
              <ul className="admin-thumbs">
                {draft.images.map((image, index) => (
                  <li key={`${image}-${index}`}>
                    <span className="admin-thumb-order">{index + 1}</span>
                    <img src={image} alt="" />
                    <div className="admin-thumb-actions">
                      <button
                        type="button"
                        aria-label={`Move image ${index + 1} earlier`}
                        disabled={index === 0}
                        onClick={() => update("images", moveImage(draft.images, index, index - 1))}
                      >
                        ←
                      </button>
                      <button
                        type="button"
                        aria-label={`Move image ${index + 1} later`}
                        disabled={index === draft.images.length - 1}
                        onClick={() => update("images", moveImage(draft.images, index, index + 1))}
                      >
                        →
                      </button>
                    </div>
                    {index !== 0 ? (
                      <button type="button" className="admin-thumb-main" onClick={() => update("images", setMainImage(draft.images, index))}>
                        Set main
                      </button>
                    ) : null}
                    <button
                      type="button"
                      className="admin-thumb-remove"
                      onClick={() => update("images", draft.images.filter((_, itemIndex) => itemIndex !== index))}
                    >
                      Remove
                    </button>
                    {index === 0 ? <em>Main</em> : null}
                  </li>
                ))}
              </ul>
            ) : null}
          </fieldset>

          <details className="admin-advanced">
            <summary>Extra options</summary>
            <p className="admin-hint">
              SEO fields below fill automatically from the product name and short description. Edit any field to
              override it, or use reset to go back to auto.
            </p>
            <label className="admin-chip">
              <input
                type="checkbox"
                checked={draft.isNewArrival}
                onChange={(event) => update("isNewArrival", event.target.checked)}
              />
              <span>Show in New Arrivals</span>
            </label>
            <label>
              <span>Highlight label (e.g. New, Best pick)</span>
              <input value={draft.featuredLabel} onChange={(event) => update("featuredLabel", event.target.value)} />
            </label>
            <label>
              <span>Image alt text (accessibility & SEO)</span>
              <input
                value={draft.alt}
                onChange={(event) => {
                  setSeoTouched((current) => ({ ...current, alt: true }));
                  update("alt", event.target.value);
                }}
              />
            </label>
            <label>
              <span>SEO title</span>
              <input
                value={draft.seoTitle}
                onChange={(event) => {
                  setSeoTouched((current) => ({ ...current, title: true }));
                  update("seoTitle", event.target.value);
                }}
              />
            </label>
            <label>
              <span>SEO description</span>
              <textarea
                rows={2}
                value={draft.seoDescription}
                onChange={(event) => {
                  setSeoTouched((current) => ({ ...current, description: true }));
                  update("seoDescription", event.target.value);
                }}
              />
            </label>
            <button type="button" className="ghost" onClick={resetSeoToAuto}>
              Reset SEO to auto
            </button>
          </details>

          <div className="admin-actions">
            <button type="submit" disabled={busy}>
              {busy ? "Working…" : isEditing ? "Save changes" : "Add product"}
            </button>
            {isEditing ? (
              <button type="button" className="ghost" onClick={resetProductForm}>
                Cancel
              </button>
            ) : null}
          </div>
        </form>

        <section className="admin-list">
          <h2>Products ({list.length})</h2>
          <p className="admin-hint">
            Products at the top of this list appear first on the website — homepage, collection and shop filters.
            Use ↑ ↓ to change order after adding images, or <strong>Top</strong> to pin one to the front.
          </p>
          <ul>
            {list.map((product, index) => (
              <li key={product.id}>
                <span className="admin-list-order">{index + 1}</span>
                <img src={product.images?.[0]} alt="" />
                <div>
                  <strong>{product.name}</strong>
                  <span>
                    {product.price ? `Rs. ${product.price}` : "No price"}
                    {product.offerPercent ? ` · ${product.offerPercent}% off` : ""}
                    {product.sizePrices && Object.keys(product.sizePrices).length
                      ? ` · ${Object.entries(product.sizePrices)
                          .map(([size, amount]) => `${size} Rs. ${amount}`)
                          .join(", ")}`
                      : ""}
                    {" · "}
                    {product.status}
                  </span>
                </div>
                <div className="admin-list-actions">
                  <button
                    type="button"
                    aria-label={`Move ${product.name} earlier on the website`}
                    disabled={index === 0 || busy}
                    onClick={() => handleMoveProduct(index, -1)}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    aria-label={`Move ${product.name} later on the website`}
                    disabled={index === list.length - 1 || busy}
                    onClick={() => handleMoveProduct(index, 1)}
                  >
                    ↓
                  </button>
                  {index !== 0 ? (
                    <button type="button" disabled={busy} onClick={() => handlePinProduct(index)}>
                      Top
                    </button>
                  ) : null}
                  <button type="button" onClick={() => beginEditProduct(product)}>
                    Edit
                  </button>
                  <button type="button" className="danger" onClick={() => handleDelete(product)}>
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
