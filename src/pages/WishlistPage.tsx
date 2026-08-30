import { Link } from "react-router-dom";
import { useCatalog } from "../data/catalog";
import { findById } from "../data/queries";
import { useWishlist } from "../hooks/useWishlist";
import { formatEffectivePrice } from "../utils/format";
import { EmptyState } from "../components/SectionHeader";
import { Seo } from "../components/Seo";
import { WhatsAppIcon, WhatsAppLink } from "../components/WhatsAppLink";

export function WishlistPage() {
  const { ids, remove } = useWishlist();
  const { products } = useCatalog();
  const items = [...ids]
    .map((id) => findById(products, id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  return (
    <div className="page">
      <Seo
        title="Wishlist | Zela"
        description="Your saved Zela pieces. Wishlist is saved on this device — no account needed."
        path="/wishlist"
        noindex
      />
      <header className="section-header">
        <p className="eyebrow">Saved for later</p>
        <h1>Wishlist</h1>
      </header>

      {items.length === 0 ? (
        <EmptyState
          title="Your wishlist is waiting for something beautiful."
          text="Browse the collection and tap the heart on pieces you love."
          actionTo="/collection"
          actionLabel="Explore Collection"
        />
      ) : (
        <div className="wishlist-list">
          {items.map((product) => (
            <article key={product.id} className="wishlist-row">
              <Link to={`/products/${product.slug}`} className="wishlist-thumb">
                <img src={product.images[0]} alt={product.alt} loading="lazy" decoding="async" />
              </Link>
              <div>
                <h2>
                  <Link to={`/products/${product.slug}`}>{product.name}</Link>
                </h2>
                {product.price != null ? <p>{formatEffectivePrice(product)}</p> : null}
                <div className="wishlist-actions">
                  {product.status === "available" ? (
                    <WhatsAppLink product={product} className="btn btn-whatsapp">
                      <WhatsAppIcon size={16} />
                      Order via WhatsApp
                    </WhatsAppLink>
                  ) : null}
                  <button type="button" className="btn btn-ghost" onClick={() => remove(product.id)}>
                    Remove
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
