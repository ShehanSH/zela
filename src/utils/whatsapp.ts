import { SITE_URL, WHATSAPP_NUMBER } from "../data/site";
import { effectivePriceForSize } from "../data/queries";
import { formatAmount } from "./format";
import type { CartItem, Product } from "../types/product";

export function whatsappUrl(message: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function productOrderMessage(product: Product, size?: string) {
  const chosenSize = size ? ` in size ${size}` : "";
  return `Hi Zela, I'm interested in the ${product.name}${chosenSize}. Is it available?\n${SITE_URL}/products/${product.slug}`;
}

export function generalWhatsAppMessage() {
  return "Hi Zela, I'm interested in your collection. Could you help me with an order?";
}

export function availabilityMessage(product: Product) {
  return `Hi Zela, I'd like to check availability for the ${product.name}.`;
}

/**
 * Builds one message listing everything in the cart, so the customer sends a
 * single WhatsApp message and Zela replies with payment and delivery details.
 */
export function cartOrderMessage(entries: { item: CartItem; product: Product }[]) {
  const lines = entries.map(({ item, product }, index) => {
    const price = effectivePriceForSize(product, item.size);
    const size = item.size ? ` · Size ${item.size}` : "";
    const amount = price != null ? ` · ${formatAmount(price * item.quantity, product.currency)}` : "";
    return `${index + 1}. ${product.name}${size} · Qty ${item.quantity}${amount}`;
  });

  const total = entries.reduce((sum, { item, product }) => {
    const price = effectivePriceForSize(product, item.size);
    return price != null ? sum + price * item.quantity : sum;
  }, 0);

  return [
    "Hi Zela, I'd like to order:",
    "",
    ...lines,
    "",
    `Total: ${formatAmount(total)}`,
    "",
    "Could you confirm availability, delivery and payment details?",
  ].join("\n");
}
