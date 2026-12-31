import { useEffect, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { useCatalog } from "../data/catalog";
import {
  effectivePrice,
  findBySlug,
  hasMixedPrices,
  isOnOffer,
  offerBadge,
  priceRange,
  related as pickRelated,
} from "../data/queries";
import { SITE_URL } from "../data/site";
import { useCart } from "../hooks/useCart";
import { useToast } from "../hooks/useToast";
import {
  formatEffectiveSizePrice,
  formatPriceSummary,
  formatSizePrice,
  schemaAvailability,
  statusLabel,
} from "../utils/format";
import { availabilityMessage, productOrderMessage } from "../utils/whatsapp";
import { Seo } from "../components/Seo";
import { ProductGallery } from "../components/ProductGallery";
import { ProductGrid } from "../components/ProductGrid";
import { WishlistButton } from "../components/WishlistButton";
import { WhatsAppIcon, WhatsAppLink } from "../components/WhatsAppLink";
import { NotFoundPage } from "./NotFoundPage";

export function ProductPage() {
  const { slug } = useParams();
  const { products, loading } = useCatalog();
  const cart = useCart();
  const toast = useToast();
  const [size, setSize] = useState<string | undefined>();

  // A size picked on one product must not carry over to the next.
  useEffect(() => setSize(undefined), [slug]);

  if (!slug) return <Navigate to="/collection" replace />;

  const product = findBySlug(products, slug);
  if (!product) return loading ? <div className="page-fallback" aria-busy="true" /> : <NotFoundPage />;

  const relatedItems = pickRelated(products, product);
  const canOrder = product.status === "available";
  const path = `/products/${product.slug}`;
  const badge = offerBadge(product);
  const mixedPrices = hasMixedPrices(product);
  // Until a size is chosen there is no single price to show, so sizes that cost
  // different amounts are summarised as "From Rs. X".
  const showSummary = !size && mixedPrices;

  const jsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description || product.name,
    image: product.images.map((image) => `${SITE_URL}${image}`),
    brand: { "@type": "Brand", name: "Zela" },
    color: product.color,
    material: product.material,
    url: `${SITE_URL}${path}`,
  };

  if (product.status !== "coming-soon" && product.price != null) {
    const range = priceRange(product);
    const common = {
      url: `${SITE_URL}${path}`,
      priceCurrency: product.currency || "LKR",
      availability: schemaAvailability(product.status),
      itemCondition: "https://schema.org/NewCondition",
    };

    jsonLd.offers =
      hasMixedPrices(product) && range
        ? {
            ...common,
            "@type": "AggregateOffer",
            lowPrice: range.min,
            highPrice: range.max,
            offerCount: product.sizes?.length ?? 1,
          }
        : { ...common, "@type": "Offer", price: effectivePrice(product) };
  }

  return (
    <article className="product-page">
      <Seo
        title={product.seoTitle || `${product.name} | Zela Sri Lanka`}
        description={product.seoDescription || product.description || product.name}
        path={path}
        image={product.images[0]}
        type="product"
        jsonLd={jsonLd}
      />

      <div className="product-layout">
        <ProductGallery key={product.id} product={product} />
        <div className="product-details">
          <p className={`eyebrow eyebrow-${product.status}`}>{statusLabel(product.status)}</p>
          <div className="product-title-row">
            <h1>{product.name}</h1>
            <WishlistButton productId={product.id} productName={product.name} className="wishlist-btn-lg" />
          </div>
          {product.price != null ? (
            <p className="product-price" aria-live="polite">
              {showSummary ? (
                <>
                  <span className="price-now">{formatPriceSummary(product)}</span>
                  {badge ? <span className="offer-badge">{badge}</span> : null}
                </>
              ) : isOnOffer(product) ? (
                <>
                  <span className="price-now">{formatEffectiveSizePrice(product, size)}</span>
                  <s className="price-was">{formatSizePrice(product, size)}</s>
                  {badge ? <span className="offer-badge">{badge}</span> : null}
                </>
              ) : (
                formatSizePrice(product, size)
              )}
            </p>
          ) : null}
          {product.description ? <p className="product-copy">{product.description}</p> : null}

          <dl className="product-meta">
            {product.color ? (
              <>
                <dt>Colour</dt>
                <dd>{product.color}</dd>
              </>
            ) : null}
            {product.material ? (
              <>
                <dt>Material</dt>
                <dd>{product.material}</dd>
              </>
            ) : null}
            <dt>Availability</dt>
            <dd>{statusLabel(product.status)}</dd>
          </dl>

          {product.sizes?.length ? (
            <div className="size-picker">
              <div className="size-picker-head">
                <span id="size-label">Select size</span>
                <Link to="/size-guide" className="text-link">
                  Size guide
                </Link>
              </div>
              <div className="size-options" role="group" aria-labelledby="size-label">
                {product.sizes.map((option) => (
                  <button
                    key={option}
                    type="button"
                    className={`size-option${size === option ? " is-selected" : ""}`}
                    aria-pressed={size === option}
                    // Screen readers otherwise hear only the letter, and would
                    // miss that picking a size changes the price.
                    aria-label={mixedPrices ? `${option}, ${formatEffectiveSizePrice(product, option)}` : undefined}
                    onClick={() => setSize(size === option ? undefined : option)}
                  >
                    {option}
                  </button>
                ))}
              </div>
              {mixedPrices ? <p className="size-price-note">Price changes with size.</p> : null}
            </div>
          ) : null}

          {canOrder ? (
            <div className="product-actions">
              <p className="buy-bar-info">
                <strong>
                  {showSummary
                    ? formatPriceSummary(product)
                    : product.price != null
                      ? formatEffectiveSizePrice(product, size)
                      : product.name}
                </strong>
                {product.sizes?.length ? <span>{size ? `Size ${size}` : "No size selected"}</span> : null}
              </p>
              <button
                type="button"
                className="btn btn-primary btn-block"
                onClick={() => {
                  cart.add(product.id, size);
                  toast.notify(size ? `${product.name} (${size}) added to cart` : `${product.name} added to cart`);
                }}
              >
                Add to cart
              </button>
              <WhatsAppLink
                product={product}
                message={productOrderMessage(product, size)}
                className="btn btn-whatsapp btn-block"
              >
                <WhatsAppIcon />
                Order via WhatsApp
              </WhatsAppLink>
            </div>
          ) : product.status === "sold-out" ? (
            <WhatsAppLink product={product} message={availabilityMessage(product)} className="btn btn-ghost btn-block">
              Ask about this item
            </WhatsAppLink>
          ) : (
            <p className="quiet-note">This piece is coming soon and cannot be ordered yet.</p>
          )}

          <p className="quiet-note">
            Made in Sri Lanka. All island delivery available.{" "}
            <Link to={product.categories[0] ? `/collections/${product.categories[0]}` : "/collection"} className="text-link">
              Back to collection
            </Link>
          </p>
        </div>
      </div>

      {relatedItems.length ? (
        <section className="section">
          <h2>You may also like</h2>
          <ProductGrid products={relatedItems} />
        </section>
      ) : null}
    </article>
  );
}
