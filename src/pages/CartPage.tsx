import { Link } from "react-router-dom";
import { useCatalog } from "../data/catalog";
import { effectivePriceForSize, findById } from "../data/queries";
import { useCart } from "../hooks/useCart";
import { formatAmount } from "../utils/format";
import { cartOrderMessage } from "../utils/whatsapp";
import { EmptyState, SectionHeader } from "../components/SectionHeader";
import { ImageWithSkeleton } from "../components/ImageWithSkeleton";
import { Seo } from "../components/Seo";
import { WhatsAppIcon, WhatsAppLink } from "../components/WhatsAppLink";

export function CartPage() {
  const { products } = useCatalog();
  const cart = useCart();

  const entries = cart.items
    .map((item) => {
      const product = findById(products, item.productId);
      return product ? { item, product } : null;
    })
    .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));

  const total = entries.reduce((sum, { item, product }) => {
    const price = effectivePriceForSize(product, item.size);
    return price != null ? sum + price * item.quantity : sum;
  }, 0);

  return (
    <div className="page">
      <Seo
        title="Your Cart | Zela Sri Lanka"
        description="Review the Zela pieces you have selected, then send your order on WhatsApp."
        path="/cart"
        noindex
      />
      <SectionHeader
        as="h1"
        eyebrow="Zela"
        title="Your cart"
        text="No account needed. Send your list on WhatsApp and we'll confirm delivery and payment."
      />

      {entries.length ? (
        <>
          <ul className="cart-list">
            {entries.map(({ item, product }) => {
              const price = effectivePriceForSize(product, item.size);
              return (
                <li key={`${item.productId}-${item.size ?? ""}`} className="cart-row">
                  <Link to={`/products/${product.slug}`} className="cart-thumb">
                    <ImageWithSkeleton src={product.images[0]} alt={product.alt} />
                  </Link>

                  <div className="cart-info">
                    <Link to={`/products/${product.slug}`} className="cart-name">
                      {product.name}
                    </Link>
                    {item.size ? <span className="cart-size">Size {item.size}</span> : null}
                    {price != null ? (
                      <span className="cart-price">{formatAmount(price, product.currency)}</span>
                    ) : null}
                  </div>

                  <div className="cart-qty">
                    <button
                      type="button"
                      aria-label={`Decrease quantity of ${product.name}`}
                      onClick={() => cart.setQuantity(item.productId, item.size, item.quantity - 1)}
                    >
                      −
                    </button>
                    <span aria-live="polite">{item.quantity}</span>
                    <button
                      type="button"
                      aria-label={`Increase quantity of ${product.name}`}
                      onClick={() => cart.setQuantity(item.productId, item.size, item.quantity + 1)}
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    className="cart-remove"
                    onClick={() => cart.remove(item.productId, item.size)}
                  >
                    Remove
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="cart-summary">
            <p className="cart-total">
              <span>Total</span>
              <strong>{formatAmount(total)}</strong>
            </p>
            <p className="quiet-note">Delivery charges are added separately and confirmed on WhatsApp.</p>
            <WhatsAppLink message={cartOrderMessage(entries)} className="btn btn-whatsapp btn-block">
              <WhatsAppIcon />
              Send order on WhatsApp
            </WhatsAppLink>
            <button type="button" className="btn btn-ghost btn-block" onClick={cart.clear}>
              Clear cart
            </button>
          </div>
        </>
      ) : (
        <EmptyState
          title="Your cart is empty"
          text="Browse the collection and add the pieces you love."
          actionTo="/collection"
          actionLabel="Explore collection"
        />
      )}
    </div>
  );
}
