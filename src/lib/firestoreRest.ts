import { defaultCollections } from "../data/collections";
import type { Collection, Product, Promo } from "../types/product";

/**
 * Reads the catalogue over Firestore's REST API instead of the Firebase SDK.
 *
 * The SDK is around 200 KB gzipped, which is far too much to load on every
 * customer visit just to list products. Customers only ever read, and the
 * security rules make products publicly readable, so a plain fetch does the
 * job at no bundle cost. The SDK is still used in the admin dashboard, which
 * loads as a separate chunk.
 */

const PROJECT_ID = import.meta.env.VITE_FIREBASE_PROJECT_ID;
const API_KEY = import.meta.env.VITE_FIREBASE_API_KEY;

const BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`;

type FirestoreValue = Record<string, unknown>;

function decodeValue(value: FirestoreValue): unknown {
  if (value == null) return undefined;
  if ("stringValue" in value) return value.stringValue;
  if ("booleanValue" in value) return value.booleanValue;
  if ("integerValue" in value) return Number(value.integerValue);
  if ("doubleValue" in value) return Number(value.doubleValue);
  if ("timestampValue" in value) return value.timestampValue;
  if ("nullValue" in value) return null;
  if ("arrayValue" in value) {
    const values = (value.arrayValue as { values?: FirestoreValue[] }).values ?? [];
    return values.map(decodeValue);
  }
  if ("mapValue" in value) {
    return decodeFields((value.mapValue as { fields?: Record<string, FirestoreValue> }).fields ?? {});
  }
  return undefined;
}

function decodeFields(fields: Record<string, FirestoreValue>) {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(fields)) out[key] = decodeValue(value);
  return out;
}

function decodeDocument(document: { name?: string; fields?: Record<string, FirestoreValue> }) {
  if (!document?.name) return null;
  return { id: document.name.split("/").pop(), ...decodeFields(document.fields ?? {}) };
}

export async function fetchProducts(signal?: AbortSignal): Promise<Product[]> {
  const response = await fetch(`${BASE}:runQuery?key=${API_KEY}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal,
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId: "products" }],
        orderBy: [{ field: { fieldPath: "displayOrder" }, direction: "DESCENDING" }],
      },
    }),
  });

  if (!response.ok) throw new Error(`Could not load products (${response.status})`);

  const rows = (await response.json()) as { document?: { name?: string; fields?: Record<string, FirestoreValue> } }[];
  return rows
    .map((row) => (row.document ? decodeDocument(row.document) : null))
    .filter((entry): entry is Product => Boolean(entry));
}

export async function fetchPromo(signal?: AbortSignal): Promise<Promo | null> {
  const response = await fetch(`${BASE}/settings/promo?key=${API_KEY}`, { signal });
  if (!response.ok) return null;
  const document = (await response.json()) as { fields?: Record<string, FirestoreValue> };
  return decodeFields(document.fields ?? {}) as unknown as Promo;
}

export async function fetchCategories(signal?: AbortSignal): Promise<Collection[]> {
  const response = await fetch(`${BASE}/settings/categories?key=${API_KEY}`, { signal });
  if (!response.ok) return defaultCollections;
  const document = (await response.json()) as { fields?: Record<string, FirestoreValue> };
  const data = decodeFields(document.fields ?? {}) as { items?: Collection[] };
  return Array.isArray(data.items) && data.items.length ? data.items : defaultCollections;
}
