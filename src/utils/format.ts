import type { Product } from "../types/product";
import { isOnOffer } from "../data/queries";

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
