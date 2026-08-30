import type { Collection } from "../types/product";
import collectionsData from "./collections.json";

/**
 * Categories are fixed and ship with the site, so navigation and the
 * prerendered category pages never depend on a network request.
 * Products themselves come from Firestore — see `catalog.tsx`.
 */
export const collections = collectionsData as Collection[];
