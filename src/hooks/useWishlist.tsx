import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

const STORAGE_KEY = "zelaWishlistItems";

type WishlistContextValue = {
  ids: Set<string>;
  count: number;
  has: (id: string) => boolean;
  toggle: (id: string) => boolean;
  remove: (id: string) => void;
};

const WishlistContext = createContext<WishlistContextValue | null>(null);

function readStoredIds(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    setIds(new Set(readStoredIds()));
  }, []);

  const persist = useCallback((next: Set<string>) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]));
    setIds(next);
  }, []);

  const value = useMemo<WishlistContextValue>(
    () => ({
      ids,
      count: ids.size,
      has: (id: string) => ids.has(id),
      toggle: (id: string) => {
        const next = new Set(ids);
        const added = !next.has(id);
        if (added) next.add(id);
        else next.delete(id);
        persist(next);
        return added;
      },
      remove: (id: string) => {
        const next = new Set(ids);
        next.delete(id);
        persist(next);
      },
    }),
    [ids, persist],
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error("useWishlist must be used within WishlistProvider");
  }
  return context;
}
