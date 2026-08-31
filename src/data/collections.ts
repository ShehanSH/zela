import type { Collection } from "../types/product";
import collectionsData from "./collections.json";

/**
 * Default categories used before Firestore loads and for build-time SEO.
 * Live categories are managed in the admin dashboard and stored at
 * `settings/categories` — see `catalog.tsx`.
 */
export const defaultCollections = collectionsData as Collection[];

/** @deprecated Use `useCatalog().categories` on the public site. */
export const collections = defaultCollections;
