import { Link } from "react-router-dom";
import { useCatalog } from "../data/catalog";

/**
 * Site-wide announcement, edited from the admin dashboard and stored in
 * Firestore at `settings/promo`. Hidden entirely when switched off.
 */
export function PromoBanner() {
  const { promo } = useCatalog();
  if (!promo?.enabled || !promo.text?.trim()) return null;

  const text = promo.text.trim();

  return (
    <div className="promo-banner">
      {promo.link ? (
        <Link to={promo.link}>
          {text} <span aria-hidden="true">→</span>
        </Link>
      ) : (
        <span>{text}</span>
      )}
    </div>
  );
}
