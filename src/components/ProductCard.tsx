import { Link } from "react-router-dom";
import type { Product } from "../types/product";
import { hasMixedPrices, isOnOffer, offerBadge } from "../data/queries";
import { formatEffectiveSizePrice, formatPrice, formatPriceSummary, statusLabel } from "../utils/format";
import { ImageWithSkeleton } from "./ImageWithSkeleton";
import { WishlistButton } from "./WishlistButton";

export function ProductCard({
  product,
  eager = false,
}: {
  product: Product;
  eager?: boolean;
}) {
  const muted = product.status !== "available";
  const badge = offerBadge(product);
  // With different prices per size there is no single figure to show, and no
  // meaningful "was" price either, so the card shows the cheapest size.
  const mixedPrices = hasMixedPrices(product);

  return (
    <article className={`product-card ${muted ? "is-muted" : ""}`}>
      <div className="product-card-media">
        <Link to={`/products/${product.slug}`} className="product-card-image">
          <ImageWithSkeleton
            src={product.images[0]}
            alt={product.alt}
            eager={eager}
            fetchPriority={eager ? "high" : "auto"}
            sizes="(max-width: 700px) 50vw, (max-width: 1100px) 33vw, 25vw"
          />
        </Link>
        <span className={`status-badge status-${product.status}`}>{statusLabel(product.status)}</span>
        {badge && !muted ? <span className="offer-badge offer-badge-corner">{badge}</span> : null}
        {product.images.length > 1 ? (
          <span className="photo-count" aria-hidden="true">
            {product.images.length} photos
          </span>
        ) : null}
        <WishlistButton productId={product.id} productName={product.name} />
      </div>
      <div className="product-card-body">
        <h3 className="product-card-name">
          <Link to={`/products/${product.slug}`}>{product.name}</Link>
        </h3>
        {product.price != null ? (
          <p className="product-card-price">
            {mixedPrices ? (
              formatPriceSummary(product)
            ) : isOnOffer(product) ? (
              <>
                <span className="price-now">{formatEffectiveSizePrice(product)}</span>
                <s className="price-was">{formatPrice(product)}</s>
              </>
            ) : (
              formatPrice(product)
            )}
          </p>
        ) : null}
        {product.sizes?.length ? (
          <p className="product-card-meta">Sizes {product.sizes.join(" · ")}</p>
        ) : null}
        <Link to={`/products/${product.slug}`} className="product-card-view" aria-label={`View details of ${product.name}`}>
          View details
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  );
}
