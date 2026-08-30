import type { Product, ProductCategory } from "../types/product";

export function findBySlug(products: Product[], slug: string) {
  return products.find((product) => product.slug === slug);
}

export function findById(products: Product[], id: string) {
  return products.find((product) => product.id === id);
}

export function newArrivals(products: Product[]) {
  return products.filter((product) => product.isNewArrival);
}

export function available(products: Product[]) {
  return products.filter((product) => product.status === "available");
}

export function soldOut(products: Product[]) {
  return products.filter((product) => product.status === "sold-out");
}

export function comingSoon(products: Product[]) {
  return products.filter((product) => product.status === "coming-soon");
}

export function featured(products: Product[]) {
  return products.filter((product) => product.featuredLabel && product.status === "available");
}

export function onOffer(products: Product[]) {
  return products.filter((product) => isOnOffer(product));
}

export function byCategory(products: Product[], slug: string) {
  return products.filter((product) => product.categories.includes(slug as ProductCategory));
}

export function related(products: Product[], product: Product, limit = 4) {
  return products
    .filter(
      (item) =>
        item.id !== product.id &&
        item.categories.some((category) => product.categories.includes(category)),
    )
    .slice(0, limit);
}

export function isOnOffer(product: Product) {
  return Boolean(product.salePrice && product.price && product.salePrice < product.price);
}

/** The price a customer actually pays. */
export function effectivePrice(product: Product) {
  return isOnOffer(product) ? product.salePrice! : product.price;
}

export function discountPercent(product: Product) {
  if (!isOnOffer(product)) return 0;
  return Math.round(((product.price! - product.salePrice!) / product.price!) * 100);
}

export function offerBadge(product: Product) {
  if (!isOnOffer(product)) return null;
  return product.offerLabel?.trim() || `${discountPercent(product)}% OFF`;
}
