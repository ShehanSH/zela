import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { fetchProducts, fetchPromo } from "../lib/firestoreRest";
import { isFirebaseConfigured } from "../lib/firebaseConfig";
import type { Product, Promo } from "../types/product";
import fallbackProducts from "./products.json";

const bundled = fallbackProducts as Product[];
const CACHE_KEY = "zelaCatalogCache";

type CatalogValue = {
  products: Product[];
  promo: Promo | null;
  loading: boolean;
  /** Set when the catalogue could not be refreshed and cached data is shown. */
  error: string | null;
};

const CatalogContext = createContext<CatalogValue>({
  products: bundled,
  promo: null,
  loading: false,
  error: null,
});

function readCache(): Product[] | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : null;
    return Array.isArray(parsed) && parsed.length ? (parsed as Product[]) : null;
  } catch {
    return null;
  }
}

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(isFirebaseConfigured ? [] : bundled);
  const [promo, setPromo] = useState<Promo | null>(null);
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (signal?: AbortSignal) => {
    try {
      const [nextProducts, nextPromo] = await Promise.all([fetchProducts(signal), fetchPromo(signal)]);
      if (signal?.aborted) return;
      setProducts(nextProducts);
      setPromo(nextPromo);
      setError(null);
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify(nextProducts));
      } catch {
        // Storage can be full or blocked; the catalogue still works without it.
      }
    } catch (cause) {
      if (signal?.aborted) return;
      // Showing something is better than showing an empty shop.
      setProducts((current) => (current.length ? current : (readCache() ?? bundled)));
      setError("Showing saved products — could not reach the catalogue.");
      console.error("Catalogue load failed", cause);
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured) return;

    // Render the last known catalogue immediately, then refresh in the
    // background so returning visitors never wait on the network.
    const cached = readCache();
    if (cached) {
      setProducts(cached);
      setLoading(false);
    }

    const controller = new AbortController();
    void load(controller.signal);

    // Picks up newly added products when a tab is brought back into focus.
    const onFocus = () => void load();
    window.addEventListener("focus", onFocus);

    return () => {
      controller.abort();
      window.removeEventListener("focus", onFocus);
    };
  }, [load]);

  return (
    <CatalogContext.Provider value={{ products, promo, loading, error }}>{children}</CatalogContext.Provider>
  );
}

export function useCatalog() {
  return useContext(CatalogContext);
}
