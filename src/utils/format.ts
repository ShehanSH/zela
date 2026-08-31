import type { Product } from "../types/product";
import { effectivePriceForSize, hasMixedPrices, isOnOffer, priceForSize, priceRange } from "../data/queries";

export function formatAmount(amount: number, currency = "LKR") {
  const value = `Rs. ${amount.toLocaleString("en-LK")}`;
  return currency === "LKR" ? `${value}/=` : value;
}

export function formatPrice(product: Pick<Product, "price" | "currency">) {
  if (product.price == null) return "";
  return formatAmount(product.price, product.currency);
}

/** The price a customer pays, taking any active offer into account. */
export function formatEffectivePrice(product: Product) {
  const amount = isOnOffer(product) ? product.salePrice! : product.price;
  if (amount == null) return "";
  return formatAmount(amount, product.currency);
}

/** The normal, pre-offer price of one size. */
export function formatSizePrice(product: Product, size?: string) {
  const amount = priceForSize(product, size);
  if (amount == null) return "";
  return formatAmount(amount, product.currency);
}

/** What a customer pays for one size, with any offer applied. */
export function formatEffectiveSizePrice(product: Product, size?: string) {
  const amount = effectivePriceForSize(product, size);
  if (amount == null) return "";
  return formatAmount(amount, product.currency);
}

/**
 * The price to show before a size is chosen. Reads "From Rs. 1,690" when the
 * sizes cost different amounts, so the figure is never higher than what the
 * customer can actually pay.
 */
export function formatPriceSummary(product: Product) {
  const range = priceRange(product);
  if (!range) return "";

  const lowest = formatAmount(range.min, product.currency);
  return hasMixedPrices(product) ? `From ${lowest}` : lowest;
}

export function statusLabel(status: Product["status"]) {
  if (status === "sold-out") return "Sold out";
  if (status === "coming-soon") return "Coming soon";
  return "Available";
}

export function schemaAvailability(status: Product["status"]) {
  if (status === "available") return "https://schema.org/InStock";
  if (status === "sold-out") return "https://schema.org/OutOfStock";
  return "https://schema.org/PreOrder";
}
