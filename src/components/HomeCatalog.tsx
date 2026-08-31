import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useCatalog } from "../data/catalog";
import { collections } from "../data/collections";
import {
  available,
  byCategory,
  comingSoon,
  newArrivals,
  onOffer,
  soldOut,
} from "../data/queries";
import type { ProductCategory } from "../types/product";
import { EmptyState, SectionHeader } from "./SectionHeader";
import { ProductGrid } from "./ProductGrid";
import { ProductGridSkeleton } from "./ProductGridSkeleton";

type StatusFilter = "all" | "new" | "available" | "offers" | "coming" | "sold";
type CategoryFilter = "all" | ProductCategory;

const statusFilters: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "new", label: "New Arrivals" },
  { value: "available", label: "Available" },
  { value: "offers", label: "Offers" },
  { value: "coming", label: "Coming Soon" },
  { value: "sold", label: "Sold Out" },
];

function filterByStatus(products: ReturnType<typeof useCatalog>["products"], status: StatusFilter) {
  if (status === "new") return newArrivals(products);
  if (status === "available") return available(products);
  if (status === "offers") return onOffer(products);
  if (status === "coming") return comingSoon(products);
  if (status === "sold") return soldOut(products);
  return products;
}

export function HomeCatalog() {
  const { products, loading } = useCatalog();
  const location = useLocation();
  const [status, setStatus] = useState<StatusFilter>("all");
  const [category, setCategory] = useState<CategoryFilter>("all");

  useEffect(() => {
    if (location.hash === "#shop-new") setStatus("new");
  }, [location.hash]);

  const filtered = useMemo(() => {
    let list = filterByStatus(products, status);
    if (category !== "all") list = byCategory(list, category);
    return list;
  }, [products, status, category]);

  return (
    <section className="section home-catalog" id="shop">
      <SectionHeader
        eyebrow="Shop"
        title="Browse the collection"
        text="Pick a filter to find what you are looking for."
      />

      <div className="filters">
        <div className="filter-row" role="group" aria-label="Availability">
          {statusFilters.map((filter) => (
            <button
              key={filter.value}
              type="button"
              className={status === filter.value ? "is-active" : undefined}
              aria-pressed={status === filter.value}
              onClick={() => setStatus(filter.value)}
            >
              {filter.label}
            </button>
          ))}
        </div>
        <div className="filter-row" role="group" aria-label="Category">
          <button
            type="button"
            className={category === "all" ? "is-active" : undefined}
            aria-pressed={category === "all"}
            onClick={() => setCategory("all")}
          >
            All categories
          </button>
          {collections.map((entry) => (
            <button
              key={entry.slug}
              type="button"
              className={category === entry.slug ? "is-active" : undefined}
              aria-pressed={category === entry.slug}
              onClick={() => setCategory(entry.slug)}
            >
              {entry.name}
            </button>
          ))}
        </div>
        <p className="filters-size-guide">
          <Link to="/size-guide" className="text-link">
            Size guide
          </Link>
        </p>
      </div>

      {loading ? (
        <ProductGridSkeleton count={8} />
      ) : filtered.length ? (
        <ProductGrid products={filtered} eagerCount={4} />
      ) : (
        <EmptyState
          title="Nothing here just yet"
          text="Try another filter, or check back soon for new styles."
          actionTo="/collection"
          actionLabel="View full collection"
        />
      )}
    </section>
  );
}
