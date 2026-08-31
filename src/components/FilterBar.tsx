import { Link, NavLink, useLocation, useSearchParams } from "react-router-dom";
import { useCatalog } from "../data/catalog";

const statusFilters = [
  { to: "/collection", label: "All", match: "all" },
  { to: "/new-arrivals", label: "New Arrivals", match: "new" },
  { to: "/collection?status=available", label: "Available", match: "available" },
  { to: "/offers", label: "Offers", match: "offers" },
  { to: "/coming-soon", label: "Coming Soon", match: "coming" },
  { to: "/collection?status=sold-out", label: "Sold Out", match: "sold" },
] as const;

export function FilterBar() {
  const { categories } = useCatalog();
  const location = useLocation();
  const [params] = useSearchParams();
  const status = params.get("status");

  function isStatusActive(match: string) {
    if (match === "new") return location.pathname === "/new-arrivals";
    if (match === "offers") return location.pathname === "/offers";
    if (match === "coming") return location.pathname === "/coming-soon";
    if (match === "available") return location.pathname === "/collection" && status === "available";
    if (match === "sold") return location.pathname === "/collection" && status === "sold-out";
    return location.pathname === "/collection" && !status;
  }

  return (
    <div className="filters">
      <div className="filter-row" aria-label="Availability">
        {statusFilters.map((filter) => (
          <NavLink
            key={filter.label}
            to={filter.to}
            className={() => (isStatusActive(filter.match) ? "is-active" : undefined)}
          >
            {filter.label}
          </NavLink>
        ))}
      </div>
      <div className="filter-row" aria-label="Category">
        {categories.map((category) => (
          <NavLink
            key={category.slug}
            to={`/collections/${category.slug}`}
            className={({ isActive }) => (isActive ? "is-active" : undefined)}
          >
            {category.name}
          </NavLink>
        ))}
      </div>
      <p className="filters-size-guide">
        <Link to="/size-guide" className="text-link">
          Size guide
        </Link>
      </p>
    </div>
  );
}
