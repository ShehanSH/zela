/**
 * Minimal read-only Firestore REST client for the Vercel functions.
 *
 * The security rules allow anyone to read products, so these unauthenticated
 * requests work without a service account key. Nothing here can write.
 */

const PROJECT_ID = process.env.VITE_FIREBASE_PROJECT_ID || process.env.FIREBASE_PROJECT_ID || "";

const BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`;

export const isConfigured = Boolean(PROJECT_ID);

function decodeValue(value) {
  if (value == null) return undefined;
  if ("stringValue" in value) return value.stringValue;
  if ("booleanValue" in value) return value.booleanValue;
  if ("integerValue" in value) return Number(value.integerValue);
  if ("doubleValue" in value) return Number(value.doubleValue);
  if ("timestampValue" in value) return value.timestampValue;
  if ("nullValue" in value) return null;
  if ("arrayValue" in value) return (value.arrayValue.values || []).map(decodeValue);
  if ("mapValue" in value) return decodeFields(value.mapValue.fields || {});
  return undefined;
}

function decodeFields(fields) {
  const out = {};
  for (const [key, value] of Object.entries(fields)) out[key] = decodeValue(value);
  return out;
}

function decodeDocument(doc) {
  if (!doc?.name) return null;
  return { id: doc.name.split("/").pop(), ...decodeFields(doc.fields || {}) };
}

async function runQuery(structuredQuery) {
  const response = await fetch(`${BASE}:runQuery`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ structuredQuery }),
  });
  if (!response.ok) throw new Error(`Firestore query failed: ${response.status}`);
  const rows = await response.json();
  return rows.map((row) => decodeDocument(row.document)).filter(Boolean);
}

export async function getProductBySlug(slug) {
  if (!isConfigured) return null;
  const results = await runQuery({
    from: [{ collectionId: "products" }],
    where: {
      fieldFilter: { field: { fieldPath: "slug" }, op: "EQUAL", value: { stringValue: slug } },
    },
    limit: 1,
  });
  return results[0] || null;
}

export async function getAllProducts() {
  if (!isConfigured) return [];
  return runQuery({
    from: [{ collectionId: "products" }],
    orderBy: [{ field: { fieldPath: "displayOrder" }, direction: "DESCENDING" }],
  });
}

export async function getCategories() {
  if (!isConfigured) return [];
  const response = await fetch(`${BASE}/settings/categories`);
  if (!response.ok) return [];
  const document = await response.json();
  const data = decodeFields(document.fields || {});
  return Array.isArray(data.items) ? data.items : [];
}
