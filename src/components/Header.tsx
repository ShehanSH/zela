import { useEffect, useMemo, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useCatalog } from "../data/catalog";
import { useCart } from "../hooks/useCart";
import { useWishlist } from "../hooks/useWishlist";
import { WhatsAppIcon, WhatsAppLink } from "./WhatsAppLink";

const links = [
  { to: "/", label: "Home", end: true },
  { to: "/collection", label: "Collection" },
  { to: "/about", label: "About Us" },
  { to: "/#contact", label: "Contact" },
];

export function Header() {
  const { count } = useWishlist();
  const { count: cartCount } = useCart();
  const { products } = useCatalog();
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
    setSearchOpen(false);
  }, [location.key]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    document.body.style.overflow = open || searchOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open, searchOpen]);

  useEffect(() => {
    if (searchOpen) {
      inputRef.current?.focus();
    } else {
      setQuery("");
    }
  }, [searchOpen]);

  const results = useMemo(() => {
    const value = query.trim().toLowerCase();
    if (!value) return [];
    return products.filter((product) => product.name.toLowerCase().includes(value)).slice(0, 6);
  }, [query, products]);

  function closeMenus() {
    setOpen(false);
    setSearchOpen(false);
  }

  return (
    <header className="site-header">
      <div className="header-inner">
        <button
          type="button"
          className={`menu-toggle ${open ? "is-open" : ""}`}
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((value) => !value)}
        >
          <span />
          <span />
        </button>

        <Link to="/" className="brand" onClick={closeMenus}>
          <img src="/newlogo.png" alt="Zela Office & Casual Wear" width="72" height="72" />
        </Link>

        <nav className="desktop-nav" aria-label="Primary">
          {links.map((link) =>
            link.to.startsWith("/#") ? (
              <Link key={link.label} to={link.to}>
                {link.label}
              </Link>
            ) : (
              <NavLink key={link.label} to={link.to} end={link.end}>
                {link.label}
              </NavLink>
            ),
          )}
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="icon-link"
            aria-label="Search products"
            onClick={() => {
              setOpen(false);
              setSearchOpen(true);
            }}
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <circle cx="11" cy="11" r="6.5" />
              <path d="M16 16.5 20.5 21" />
            </svg>
          </button>
          <WhatsAppLink className="icon-link header-extra" aria-label="Chat with Zela on WhatsApp">
            <WhatsAppIcon size={18} />
          </WhatsAppLink>
          <NavLink to="/wishlist" className="icon-link icon-bag header-extra" aria-label={`Wishlist, ${count} saved`}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M12 20.5 4.6 13a4.6 4.6 0 0 1 6.5-6.5l.9.9.9-.9A4.6 4.6 0 0 1 19.4 13Z" />
            </svg>
            <span className="count-pill">{count}</span>
          </NavLink>
          <NavLink to="/cart" className="icon-link icon-bag header-extra header-cart" aria-label={`Cart, ${cartCount} items`}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M6.5 8h11l-.7 10.2a1.5 1.5 0 0 1-1.5 1.4H8.7a1.5 1.5 0 0 1-1.5-1.4L6.5 8Z" />
              <path d="M9 8V6.6A3 3 0 0 1 12 3.5 3 3 0 0 1 15 6.6V8" />
            </svg>
            <span className="count-pill">{cartCount}</span>
          </NavLink>
        </div>
      </div>

      <div id="mobile-nav" className={`mobile-nav ${open ? "is-open" : ""}`}>
        <nav aria-label="Mobile">
          {links.map((link) =>
            link.to.startsWith("/#") ? (
              <Link key={link.label} to={link.to} onClick={closeMenus}>
                {link.label}
              </Link>
            ) : (
              <NavLink key={link.label} to={link.to} end={link.end} onClick={closeMenus}>
                {link.label}
              </NavLink>
            ),
          )}
          <NavLink to="/offers" onClick={closeMenus}>
            Offers
          </NavLink>
          <NavLink to="/wishlist" onClick={closeMenus}>
            Wishlist
          </NavLink>
          <NavLink to="/cart" onClick={closeMenus}>
            Cart
          </NavLink>
          <NavLink to="/size-guide" onClick={closeMenus}>
            Size guide
          </NavLink>
        </nav>
      </div>

      {searchOpen ? (
        <div className="search-overlay" role="dialog" aria-modal="true" aria-label="Search">
          <button type="button" className="search-backdrop" aria-label="Close search" onClick={() => setSearchOpen(false)} />
          <div className="search-panel">
            <button type="button" className="search-close" onClick={() => setSearchOpen(false)}>
              Close
            </button>
            <input
              ref={inputRef}
              type="search"
              placeholder="Search tops, blouses, dresses..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Escape") setSearchOpen(false);
                if (event.key === "Enter" && results[0]) {
                  navigate(`/products/${results[0].slug}`);
                  setSearchOpen(false);
                }
              }}
            />
            <ul>
              {results.map((product) => (
                <li key={product.id}>
                  <Link to={`/products/${product.slug}`} onClick={() => setSearchOpen(false)}>
                    <img src={product.images[0]} alt="" />
                    <span className="product-name">{product.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
            {query && results.length === 0 ? <p>No matching styles just yet.</p> : null}
          </div>
        </div>
      ) : null}
    </header>
  );
}
