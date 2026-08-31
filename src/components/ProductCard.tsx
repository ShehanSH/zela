import { Link } from "react-router-dom";
import type { Product } from "../types/product";
import { hasMixedPrices, isOnOffer, offerBadge } from "../data/queries";
import { formatEffectiveSizePrice, formatPrice, formatPriceSummary, statusLabel } from "../utils/format";
import { ImageWithSkeleton } from "./ImageWithSkeleton";
import { WhatsAppIcon, WhatsAppLink } from "./WhatsAppLink";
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
        {product.status === "available" ? (
          <WhatsAppLink product={product} className="product-card-wa">
            <WhatsAppIcon size={16} />
            Order via WhatsApp
          </WhatsAppLink>
        ) : (
          <p className="product-card-cta-static">{statusLabel(product.status)}</p>
        )}
      </div>
    </article>
  );
}
